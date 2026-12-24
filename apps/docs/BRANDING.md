# Documentation Branding

This document defines the brand direction for `@santi020k/eslint-config-basic` and its documentation site `eslint.santi020k.com`.

## Brand Relationship

This project is a flagship product under the `Santi020k` umbrella:

- Parent brand: `Santi020k`
- Product: `@santi020k/eslint-config-basic`
- Site: `eslint.santi020k.com`
- Tone: senior, clear, calm, developer-first, useful without hype

The site feels like part of the Santi020k family through its color system, while establishing its own unique identity through a product-specific logo and interface elements.

## Logo And Assets

This library uses a dedicated product logo that merges the classic ESLint hexagon with config toggles, retaining the Santi020k styling:

- **Square mark**: `src/assets/logo-square.svg`, used in the header next to the site title
- **Favicons**: `public/favicon-light.svg` and `public/favicon-dark.svg`, chosen by the active theme
- **Install icons**: `public/icon-192.png`, `public/icon-512.png`, `public/icon-maskable-512.png` and
  `public/apple-touch-icon.png`, rendered from the light favicon

### Recommended Usage:

- **Header / Navbar**: Use the square mark with the site title.
- **Favicon / App Icon**: Use the square hexagon-toggle mark (`favicon.svg`, `favicon.png`).
- **Hero / Product Visual**: Emphasize the config sliders and the purple hexagon.

## Color System

The canonical light and dark palettes come from `@santi020k/theme/tokens.css`. The documentation
stylesheet imports those tokens after Lumen's foundation, maps them into Lumen and Starlight, and keeps the
`--s2k-*` names only as compatibility aliases for existing product styles.

The one adaptation is dark `--on-brand`, which stays white because filled actions keep the violet
brand instead of Lumen's light graphite.

Update the shared package when changing the canonical palette. Keep site-only overrides narrow,
documented, and backed by the light and dark accessibility suite.

## Typography

- **Font family**: Inter variable, the family's current typeface, self-hosted through
  `@fontsource-variable/inter`.
- **Headings**: Sentence case, strong contrast. No negative letter-spacing in standard body text.

## Shape, Surface, And Layout

The UI uses a quiet, polished aesthetic:

- **Borders**: Subtle, using `--s2k-line`.
- **Corners**: Rounded corners around `0.5rem` to `0.75rem` for standard cards. The logo uses a geometric hexagon with rounded inner toggles.
- **Washes**: Soft brand washes and glow accents (no blue/teal theme).

## Implementation Notes

- Social images come from `scripts/generate-og-images.mjs` and use the dark mark, so shared links match the site.
- After changing the mark, render the install icons again. The maskable and Apple icons need an opaque background, and the maskable mark must stay inside the central 80% circle.
