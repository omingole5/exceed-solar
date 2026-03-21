#!/usr/bin/env node
/**
 * Image Optimization Script
 * Compresses JPEG/PNG images and generates WebP versions
 * 
 * Usage:
 *   node scripts/optimize-images.js [image-file]
 *   node scripts/optimize-images.js --all
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG = {
    jpeg: {
        quality: 80,
        progressive: true,
        mozjpeg: true
    },
    webp: {
        quality: 85,
        effort: 6
    },
    png: {
        quality: 85,
        compressionLevel: 9
    },
    sizes: [320, 768, 1200, 1920]
};

const MEDIA_DIR = path.join(__dirname, '..', 'media');
const BACKUP_DIR = path.join(MEDIA_DIR, 'originals');

function ensureBackupDir() {
    if (!fs.existsSync(BACKUP_DIR)) {
        fs.mkdirSync(BACKUP_DIR, { recursive: true });
        console.log(`✓ Created backup directory: ${BACKUP_DIR}`);
    }
}

function backupFile(filepath) {
    const filename = path.basename(filepath);
    const backupPath = path.join(BACKUP_DIR, filename);
    
    if (!fs.existsSync(backupPath)) {
        fs.copyFileSync(filepath, backupPath);
        console.log(`  ✓ Backed up: ${filename}`);
    }
}

function getFileSizeKB(filepath) {
    const stats = fs.statSync(filepath);
    return Math.round(stats.size / 1024);
}

async function optimizeImage(filepath, options = {}) {
    const ext = path.extname(filepath).toLowerCase();
    const basename = path.basename(filepath, ext);
    const dirname = path.dirname(filepath);
    
    const originalSize = getFileSizeKB(filepath);
    if (originalSize < 100 && !options.force) {
        console.log(`⊘ Skipping ${basename}${ext} (already small: ${originalSize}KB)`);
        return;
    }
    
    console.log(`\nOptimizing: ${basename}${ext} (${originalSize}KB)`);
    backupFile(filepath);
    
    try {
        let image = sharp(filepath);
        const metadata = await image.metadata();
        
        if (ext === '.jpg' || ext === '.jpeg') {
            await image.jpeg(CONFIG.jpeg).toFile(filepath + '.tmp');
            fs.renameSync(filepath + '.tmp', filepath);
            const newSize = getFileSizeKB(filepath);
            const savings = Math.round((1 - newSize / originalSize) * 100);
            console.log(`  ✓ JPEG optimized: ${originalSize}KB → ${newSize}KB (${savings}% smaller)`);
        }
        
        if (ext === '.png') {
            await image.png(CONFIG.png).toFile(filepath + '.tmp');
            fs.renameSync(filepath + '.tmp', filepath);
            const newSize = getFileSizeKB(filepath);
            const savings = Math.round((1 - newSize / originalSize) * 100);
            console.log(`  ✓ PNG optimized: ${originalSize}KB → ${newSize}KB (${savings}% smaller)`);
        }
        
        const webpPath = path.join(dirname, basename + '.webp');
        await sharp(filepath).webp(CONFIG.webp).toFile(webpPath);
        
        const webpSize = getFileSizeKB(webpPath);
        const webpSavings = Math.round((1 - webpSize / originalSize) * 100);
        console.log(`  ✓ WebP created: ${webpSize}KB (${webpSavings}% smaller than original)`);
        
        if (metadata.width > 1200 && options.responsive) {
            console.log(`  ⚙ Generating responsive sizes...`);
            for (const width of CONFIG.sizes) {
                if (width < metadata.width) {
                    const responsivePath = path.join(dirname, `${basename}-${width}w${ext}`);
                    const responsiveWebpPath = path.join(dirname, `${basename}-${width}w.webp`);
                    
                    await sharp(filepath).resize(width, null, { withoutEnlargement: true }).jpeg(CONFIG.jpeg).toFile(responsivePath);
                    await sharp(filepath).resize(width, null, { withoutEnlargement: true }).webp(CONFIG.webp).toFile(responsiveWebpPath);
                    
                    const size = getFileSizeKB(responsivePath);
                    console.log(`    ✓ ${width}w: ${size}KB`);
                }
            }
        }
        
        console.log(`  ✅ Complete: ${basename}`);
        
    } catch (error) {
        console.error(`  ✗ Error optimizing ${basename}:`, error.message);
    }
}

async function optimizeAll(options = {}) {
    ensureBackupDir();
    
    const files = fs.readdirSync(MEDIA_DIR);
    const imageFiles = files.filter(f => /\.(jpg|jpeg|png)$/i.test(f) && !f.startsWith('.'));
    
    console.log(`\n📸 Found ${imageFiles.length} images to optimize\n`);
    
    for (const filename of imageFiles) {
        const filepath = path.join(MEDIA_DIR, filename);
        await optimizeImage(filepath, options);
    }
    
    console.log('\n✅ All images optimized!');
}

async function main() {
    const args = process.argv.slice(2);
    
    if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
        console.log('Usage: node scripts/optimize-images.js [--all] [--responsive] [--force]');
        process.exit(0);
    }
    
    ensureBackupDir();
    
    const options = {
        responsive: args.includes('--responsive'),
        force: args.includes('--force')
    };
    
    if (args.includes('--all')) {
        await optimizeAll(options);
    } else {
        const filepath = args[0];
        if (fs.existsSync(filepath)) {
            await optimizeImage(filepath, options);
        } else {
            console.error(`Error: File not found: ${filepath}`);
            process.exit(1);
        }
    }
}

if (require.main === module) {
    main().catch(error => {
        console.error('Fatal error:', error);
        process.exit(1);
    });
}

module.exports = { optimizeImage, optimizeAll };
