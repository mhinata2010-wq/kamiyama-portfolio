# BUILDING MY WORLD — architectural portfolio

## Structure

- The existing SSG remains authoritative for the five published works, Skills, About, process, contact, metadata, sitemap and direct URLs. No unpublished project name, code or status is exposed.
- Three.js 0.180.0 is dynamically imported on the homepage. The city uses only original procedural geometry and existing approved media; no third-party model or texture is bundled.
- `js/architecture-data.mjs` is the public building registry. Every entry has `projectId`, `buildingId`, `buildingType`, independent `developmentStatus` and `publicationStatus`, title, desktop/mobile position, dimensions, color, entrance, camera target and detail URL. The generic `IN DEVELOPMENT` site contains no unpublished product information.
- The model is grounded on a Sand city base with a Deep Blue road network, Coral/Rose paths, central plaza, planting and a crane/scaffold construction site. Desktop uses a wide model layout. Mobile reuses the same models in a spaced vertical layout and changes to a more top-down orthographic camera.
- See [architecture research](architecture-research/README.md) for the eight structural systems, original procedural geometry, references and benchmark. The shared plan reserves an unobstructed portal for the camera. The construction site remains non-interactive.
- Intro phases are empty Teal, `MIYAJI HINATA`, road/plaza formation, structure-by-structure construction, then `BUILDING MY WORLD.` and navigation. Moving clipping planes reveal the walls and landmark components as assembled geometry rather than opacity fades.
- Seven explorable buildings retain a real entrance tunnel, chamber floor/ceiling/walls, depth-tested canvas label and distinct procedural exhibits. The orthographic overview blends into a matched perspective projection before the camera crosses the entrance plane.
- Desktop supports pointer selection and a reversible native-scroll tour. Mobile intentionally disables automatic scroll entry and exposes no gesture instruction, zoom button, page number or progress bar; tapping a building or selecting it from the index starts the automatic entrance camera.
- Keyboard links, focus return/trap, `prefers-reduced-motion`, skip, static fallback, WebGL context-loss fallback, hidden-tab pausing, capped DPR and GPU disposal are retained. The mobile header uses an accessible hamburger menu.

## Build and test

Run `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `python3 scripts/validate.py`, then the Playwright browser check. CI covers the seven galleries, construction sequence, desktop scroll and click entry, mobile tap-only mode and menu, responsive widths, keyboard operation, media, reduced motion, no-JS and failed-WebGL fallbacks.

## Known limitations

The two named mockup image files were not present in the supplied attachments, so the written composition, building motifs and brand palette are the implementation baseline. Symbolic exhibit models are not dimensionally exact replicas. Lighthouse/Core Web Vitals and sustained 60fps must be measured on the deployed preview and representative physical devices; they are not claimed from source inspection or CI alone. Free first-person navigation and automatic ingestion of GitHub/AI development activity are intentionally excluded.
