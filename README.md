# Hinata Miyaji — Architectural Portfolio
[Portfolio City — current plans, schedules and model notes](docs/campus/README.md) · [Reconstruction: architecture, rendering, performance](docs/reconstruction/02-architecture-spec.md)

Static, search-friendly portfolio with procedural Three.js architecture, project exhibition rooms and separate case study pages.

## Develop
- Node.js 22 recommended.
- `npm ci`
- `npm run build` generates static HTML and the deployable `dist/` (including same-origin Three.js modules).
- `python3 -m http.server 8000 --directory dist`
- `python3 scripts/textures.py` regenerates the procedural textures (numpy and Pillow); needed only after changing them.
- `npm run lint`, `npm run typecheck`, `npm test`, `python3 scripts/validate.py`.

## Add a project
Add confirmed, approved content in `scripts/content.mjs`, corresponding actual media, associated skills and a building data entry in `js/architecture-data.mjs`. The color allocator uses projected adjacency and OKLab face separation. Review the resulting scene and run tests; no unpublished works or fabricated evidence. See `docs/ARCHITECTURE.md`.
