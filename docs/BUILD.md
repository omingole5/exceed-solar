# Build & Deployment Guide

## Development
No build process required for development. Just open HTML files in browser or use:
```bash
netlify dev
```

## Production Build
Before deploying to production, run:
```bash
npm run build
```

This will:
1. Minify CSS files (main.css, responsive.css)
2. Minify JS files (calculator.js, main.js)
3. Generate .min.css and .min.js versions

**Savings:** ~53KB (29-57% reduction per file)

## Image Optimization
To optimize images:
```bash
npm run optimize:images          # Optimize all images
npm run optimize:images:responsive  # + generate responsive sizes
npm run optimize:image [file]    # Optimize single image
```

## Deployment Checklist
- [ ] Run `npm run build` to minify assets
- [ ] Update HTML to reference .min.css and .min.js files (optional)
- [ ] Verify forms work (test email sending)
- [ ] Test on mobile devices
- [ ] Run Lighthouse audit

## Cache Strategy
Configured in netlify.toml:
- HTML: No cache (always fresh)
- Media/CSS/JS: 1 year cache (immutable)

## Performance Targets
- Page load: <2.5 seconds (4G)
- First Contentful Paint: <1.5s
- Largest Contentful Paint: <2.5s
- Time to Interactive: <3.5s
- Lighthouse Performance: 90+
