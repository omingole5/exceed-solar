# Exceed Engineering Solar EPC Website

This repository contains a production-ready, multi-page website for Exceed Engineering Pvt. Ltd., a solar EPC company based in Pune.

## Project Structure

```
exceed-solar/
├── index.html
├── about.html
├── services.html
├── residential.html
├── commercial.html
├── solar-parks.html
├── products.html
├── projects.html
├── resources.html
├── contact.html
├── quote.html
├── css/
│   ├── main.css
│   └── responsive.css
├── js/
│   ├── main.js
│   └── calculator.js
└── images/
    ├── hero-solar.svg
    ├── page-hero.svg
    ├── project-solar.svg
    ├── team-rohan.svg
    └── team-sagar.svg
```

## Setup Instructions

Because this is a static HTML/CSS/JS site, no build step is required.

1. Open any HTML file directly in your browser, **or**
2. Start a local server from the repository root:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000/index.html`.

## Customization Guide

- **Brand colors and typography** are managed in `css/main.css` under `:root` and base typography rules.
- **Navigation and footer content** are repeated across pages. Update one page and copy across if needed.
- **Solar calculator logic** is located in `js/calculator.js`.
- **FAQ accordion and form validation** are in `js/main.js`.
- Replace SVGs in `images/` with real project photography and partner logos as available.

## Deployment

- Upload the entire folder to any static hosting provider (Hostinger, Netlify, AWS S3, or DigitalOcean).
- Ensure the `images/` directory is available at the same level as the HTML files.

## Notes

- All pages include semantic HTML, meta tags, and accessibility-friendly labels.
- Forms use HTML5 validation with lightweight JavaScript feedback.