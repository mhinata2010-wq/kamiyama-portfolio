# Hinata Miyaji Portfolio

Static HTML portfolio, with native browser motion, case studies and linked capabilities. Existing images and video are retained in their original paths.

## Development
- Node.js 18+; no external dependencies.
- `node scripts/build.mjs`: generate static HTML, sitemap and robots from the content module.
- `python3 -m http.server 8000`: serve locally at http://localhost:8000/.
- `node --check js/renewal.js` and `python3 scripts/validate.py`: validate source and generated pages.

## Adding a project
Update `scripts/content.mjs` using only verified and approved content, add any real media under images/ or media/, and register related skills. Run the build and validator. Each project receives its own index page, canonical URL and links from the archive and associated skill pages. See docs/RENEWAL.md.
