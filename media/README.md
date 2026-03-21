# Media Directory

## Optimized Images
All images have been optimized using Sharp:
- JPEG: 80% quality, progressive encoding
- WebP: 85% quality, effort level 6
- Responsive sizes: 320w, 768w, 1200w, 1920w (where applicable)

## Backup
Original unoptimized images are stored in `originals/` directory.

## Usage
- Homepage hero: IMG_1748.JPG.jpeg (1.3MB, was 5.6MB)
- About page: IMG_1741.JPG.jpeg (1.2MB, was 5.2MB)
- Partner logos: Already optimized (<100KB each)

## Unused Images
The following images are optimized but not currently used in HTML:
- IMG_1728-1736, IMG_1742, IMG_1747, IMG_1751-1752
- Can be deleted if not needed, or kept for future use

## Video Files (270MB total)
The following video files are NOT currently used in the website:
- IMG_1727.MP4 (52M)
- IMG_1733.MP4 (46M)
- IMG_1735.MP4 (17M)
- IMG_1737.MP4 (19M)
- IMG_1739.MP4 (20M)
- IMG_1740.MP4 (46M)
- IMG_1743.MP4 (25M)
- IMG_1744.MP4 (34M)

**Recommendation:** 
If videos are needed in the future:
1. Move to YouTube/Vimeo for free CDN hosting
2. Or compress with ffmpeg: `ffmpeg -i input.MP4 -vcodec h264 -acodec aac -b:v 2M output.mp4`
3. Or use lazy loading with poster images

**Current Status:** Videos can be safely deleted if not needed (saves 270MB).
