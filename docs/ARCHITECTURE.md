# BUILDING MY WORLD — architectural portfolio

## Structure

- The existing SSG remains authoritative for the five published works, Skills, About, process, contact, metadata, sitemap and direct URLs. No unpublished project name, code or status is exposed.
- Three.js 0.180.0 is dynamically imported on the homepage. Geometry and textures are original and generated in this repository (`js/arch/`, `scripts/textures.py`); no third-party model or texture is bundled.
- `js/architecture-data.mjs` is the public building registry. Every entry has `projectId`, `buildingId`, `buildingType`, independent `developmentStatus` and `publicationStatus`, title, desktop/mobile position, dimensions, color, entrance, camera target and detail URL. The generic `IN DEVELOPMENT` site contains no unpublished product information.
- One scene unit is one metre. Five buildings and a construction site stand in a landscaped campus with a central plaza and wooded hills. Desktop and mobile share the same model; only the framing changes.
- Current design documents: [audit](reconstruction/01-current-audit.md), [architecture](reconstruction/02-architecture-spec.md), [rendering](reconstruction/03-rendering-spec.md), [visual review](reconstruction/04-visual-review.md), [performance and tests](reconstruction/05-performance-and-tests.md). [Architecture research](architecture-research/README.md) records the earlier low-detail version. The construction site remains non-interactive.
- The opening shows the title, then assembles each building in construction order by extending the draw range of its merged meshes, then hands over to the overview. It can be skipped.
- Five explorable buildings have real interiors with full-size exhibits. One perspective camera moves along checked paths from the overview through the sliding entrance to the room and the work.
- Desktop supports name pins, pointer selection, look-around inside rooms and a reversible native-scroll tour. Mobile disables scroll-driven movement; tapping a building or its pin starts the entrance camera.
- Keyboard links, focus return/trap, `prefers-reduced-motion`, skip, static fallback, WebGL context-loss fallback, hidden-tab pausing, three quality tiers with adaptive resolution and GPU disposal are retained. The mobile header uses an accessible hamburger menu.

## Build and test

Run `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `python3 scripts/validate.py`, then the Playwright browser check. CI covers the five galleries, construction sequence, desktop scroll and click entry, mobile tap-only mode and menu, responsive widths, keyboard operation, media, reduced motion, no-JS and failed-WebGL fallbacks.

## Known limitations

Member sizes and finishes are design assumptions, not engineered structure. Symbolic exhibit models are not dimensionally exact replicas. Frame rate on real GPUs and phones has not been measured; only software-rendered figures exist. Automatic ingestion of GitHub/AI development activity is intentionally excluded.
