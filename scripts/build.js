#!/usr/bin/env node
/**
 * Build Script - Minify CSS and JS files
 * Creates minified versions with .min.css and .min.js extensions
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const CSS_DIR = 'css';
const JS_DIR = 'js';

console.log('🔧 Building production assets...\n');

// Find all CSS files
const cssFiles = fs.readdirSync(CSS_DIR).filter(f => f.endsWith('.css') && !f.endsWith('.min.css'));
console.log(`📦 Minifying ${cssFiles.length} CSS files...`);

let totalCssSavings = 0;
for (const file of cssFiles) {
    const input = path.join(CSS_DIR, file);
    const output = path.join(CSS_DIR, file.replace('.css', '.min.css'));
    
    const originalSize = fs.statSync(input).size;
    
    execSync(`npx cleancss -o ${output} ${input}`, { stdio: 'pipe' });
    
    const minifiedSize = fs.statSync(output).size;
    const savings = Math.round((1 - minifiedSize / originalSize) * 100);
    totalCssSavings += (originalSize - minifiedSize);
    
    console.log(`  ✓ ${file}: ${Math.round(originalSize/1024)}KB → ${Math.round(minifiedSize/1024)}KB (${savings}% smaller)`);
}

// Find all JS files
const jsFiles = fs.readdirSync(JS_DIR).filter(f => f.endsWith('.js') && !f.endsWith('.min.js'));
console.log(`\n📦 Minifying ${jsFiles.length} JS files...`);

let totalJsSavings = 0;
for (const file of jsFiles) {
    const input = path.join(JS_DIR, file);
    const output = path.join(JS_DIR, file.replace('.js', '.min.js'));
    
    const originalSize = fs.statSync(input).size;
    
    execSync(`npx terser ${input} -o ${output} --compress --mangle`, { stdio: 'pipe' });
    
    const minifiedSize = fs.statSync(output).size;
    const savings = Math.round((1 - minifiedSize / originalSize) * 100);
    totalJsSavings += (originalSize - minifiedSize);
    
    console.log(`  ✓ ${file}: ${Math.round(originalSize/1024)}KB → ${Math.round(minifiedSize/1024)}KB (${savings}% smaller)`);
}

console.log(`\n✅ Build complete!`);
console.log(`   CSS savings: ${Math.round(totalCssSavings/1024)}KB`);
console.log(`   JS savings: ${Math.round(totalJsSavings/1024)}KB`);
console.log(`   Total savings: ${Math.round((totalCssSavings + totalJsSavings)/1024)}KB\n`);
