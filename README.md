# favicon-doctor-lite

Audit favicon and app icon tags in HTML before launching a site.

Use it to catch missing favicon, Apple touch icon, manifest, theme color, and broken public asset references.

## Quick start

```bash
npx favicon-doctor-lite dist/index.html --root dist
```

```bash
npx favicon-doctor-lite index.html --fail-on warn
npx favicon-doctor-lite index.html --format markdown > FAVICON_AUDIT.md
```

## Checks

- favicon/icon link tags exist
- SVG / PNG / ICO icon format is present
- apple-touch-icon exists
- web app manifest link exists
- theme-color meta tag exists
- PNG icons include `sizes`
- suspicious relative hrefs
- optional file existence check with `--root`

## License

MIT
