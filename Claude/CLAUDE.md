# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Exceed Solar is a static website for Exceed Engineering Pvt. Ltd., a solar EPC company in Pune, India. It's a pure HTML5/CSS3/JavaScript site with no build tools, frameworks, or package dependencies.

## Running Locally

```bash
# No build step required - just serve the static files
python3 -m http.server 8000
# Visit http://localhost:8000

# Alternative: Node.js
npx http-server -p 8000

# Alternative: Open index.html directly in browser
```

## Architecture

### Technology Stack
- **HTML5** - 11 pages with semantic markup and Schema.org LocalBusiness structured data
- **CSS3** - CSS custom properties for design system, no preprocessor
- **Vanilla JavaScript (ES6+)** - No frameworks, modular function organization

### File Structure
```
css/
  main.css         # Design system variables, all component styles (2,591 lines)
  responsive.css   # Media queries for tablet (768px) and mobile (320px)
js/
  main.js          # UI features: navigation, forms, animations, FAQ accordion
  calculator.js    # Solar calculator with Indian subsidy calculations
```

### Design System (css/main.css :root)
- Colors: `--color-primary` (#0056A3), `--color-secondary` (#00C853), `--color-accent` (#FFB300)
- Fonts: Poppins (headings), Open Sans (body) via Google Fonts
- Spacing scale: `--spacing-xs` (8px) through `--spacing-xxl` (64px)
- Breakpoints: Mobile (320-767px), Tablet (768-1024px), Desktop (1025px+)

### JavaScript Organization (js/main.js)
- **Navigation**: `initMobileMenu()`, `initStickyHeader()`, `initSmoothScroll()`
- **Forms**: `initFormValidation()`, `handleFormSubmission()` - currently simulates submission
- **Content**: `initFaqAccordion()`, `initFaqFilter()`, `initProjectFilter()`
- **Animations**: `initScrollAnimations()`, `animateCounter()`

### Calculator Constants (js/calculator.js)
Key values for solar calculations:
- Pricing: ₹60,000/kW (residential), ₹180,000/kW (commercial)
- Subsidies based on PM Surya Ghar Yojana: ₹30,000/kW (1-2kW), ₹18,000/kW (2-3kW)
- Performance: 5 sun hours/day, 85% efficiency, 0.82 kg CO2/kWh

## Key Patterns

1. **Progressive Enhancement**: HTML-first, CSS for styling, JavaScript enhances but isn't required
2. **Mobile-First CSS**: Base styles for mobile, media queries add tablet/desktop overrides
3. **Modular Functions**: Each feature is its own init function, all called on DOMContentLoaded
4. **No Build Step**: Edit files directly, changes are immediate

## Company Information (for content updates)
- Phone: 9881079027 (Rohan), 7058401563 (Sagar)
- Email: info@exceedsolar.co.in
- Location: Pimpri Chinchwad, Pune, Maharashtra

## Notes

- The `/Solar/` directory contains an earlier version of the project
- Images are SVG placeholders in `/Solar/css/images/`
- Forms currently simulate submission - `handleFormSubmission()` in main.js needs backend integration
