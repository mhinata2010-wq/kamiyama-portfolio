# Portfolio renewal: implementation notes

## Architecture
```
scripts/content.mjs (approved project and skill data)
  -> scripts/build.mjs (dependency-free static templates)
  -> index.html, works/[slug]/, skills/[slug]/, approach/, about/, contact/
  -> sitemap.xml and robots.txt
  -> css/renewal.css + js/renewal.js
```
Header, footer, cards, case-study media, capability cards, process lists and contact CTA use shared templates. Source rendering is static HTML, with no client framework dependency and no CMS migration. Keep original asset paths.

## Information design
Home communicates capability and evidence first; profile follows work and skills. Works contains Grid/Index and category filtering. Five case studies carry the existing seven individual graphic/craft/motion assets plus the FIELDNOTE schematic; the graphic series contains all five illustrations. Five skill pages link back to their work. Legacy hash targets retain their anchors. Contact submission continues to use the existing FormSubmit endpoint, not a new service.

## Design system
Light neutral background (#f7f9fb), paper (#fff), ink (#111827), secondary text (#536174), blue accent (#1d4ed8), divider (#d9e1ea); default system typography; 18px radius; max content width 1240px. Layout adapts at 900 and 600px. Native links/buttons, 44px target controls, keyboard focus, and reduced motion. Real project media is reused rather than invented.

## Motion
- Identity: a deterministic 72-point system interpolates distributed particles, a rectangular grid, semicircular structured form, and expanded delivery form. Smoothstep interpolation and a distance-based edge graph give a coherent continuous visual. Uses Canvas 2D instead of WebGL to avoid additional dependencies and GPU-only fallback. Caps DPR at 2; pauses offscreen/in hidden tabs and supports manual pause and reduced motion. The text is HTML and never gated by animation.
- Cards: same-name cross-document CSS View Transitions in supporting browsers, normal navigation elsewhere. No scroll hijacking or blocking opening overlay.
- Filter and Grid/Index: FLIP using measured old/new geometry and Web Animations API; instant state changes when reduced motion applies.
- Case studies: FIELDNOTE and ZONE have labeled concept diagrams, clearly marked as schematic rather than screenshots; single limited-duration motion as they enter view. All steps remain readable without animation.
- ZONE continues to use native controls, keyboard seek, and error recovery.

## SEO
Each of 16 public static URLs gets a unique title, description, canonical, OGP and truthful schema type. The prior Search Console verification meta is kept. Post-deployment browser verification showed that the requested hostname kamiyama-portfoliomiyaji.vercel.app directly serves the renewed portfolio; the previously selected kamiyama-portfolio.vercel.app navigates to another Vercel hostname. Canonical, OGP, JSON-LD, robots and sitemap therefore use the requested directly serving hostname. No DNS changes. Search Console ownership and sitemap submission for this hostname still need verification. All primary links are crawlable. 404 uses noindex. No claim about ranking or actual index coverage.

## Validation and gaps
Run build, JS syntax checks, static validation and CI. The renewal PR's Chromium CI passed six routes at seven widths, navigation, filters, motion and no-JS fallbacks. The production user-specified URL was visually checked for the home, archive and case study. The initial HTML/CSS/JS raw size fell from 65,332 to 38,092 bytes (~41.7%), excluding images, compression and actual runtime metrics. The validator checks unique IDs and H1s, exact canonical URLs, JSON-LD, links and fragments, sitemap, original assets and configuration. Original binaries were not modified. Browser testing, Core Web Vitals / Lighthouse, real mobile devices, Search Console and real mail delivery require separate verification. No test mail should be sent merely to test the interface.
New works, client data, detailed roles, performance numbers, professional proficiency claims, and draft spatial/3D content have not been added without approval. Actual research notes, rejected designs, user research evidence and iteration artifacts can be added when approved. P2 spatial archive, lab and journal are deferred; no empty pages. No paid services added.

## Art direction v2 (#18)
First-entry split curtain opens in approximately 1.38 seconds. It is decorative, uses no loading gate or audio, never takes pointer/focus, and runs only once per tab with a no-JS/reduced-motion fallback. A fail-safe clears it even if the animation is interrupted. Hero typography directly communicates Web/UI/UX/Motion and the existing value proposition; three real work links and imagery appear above the fold on desktop. The canvas is now a subtle layer behind the visual evidence rather than the primary subject. Dark-to-light editorial composition, capability proof strip, two flagship works and three smaller projects prioritize recognition and depth. The work-image entrance, shared transition, reading progress and timed process details use motion with intent. The homepage uses only published work and media; FIELDNOTE remains clearly labeled as a schematic. No new claims of proficiency or unpublished work. Canonical, metadata, open work URLs, existing contact and asset files stay intact.
