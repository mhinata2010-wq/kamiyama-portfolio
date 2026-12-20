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
Each of 16 public static URLs gets a unique title, description, canonical, OGP and truthful schema type. The prior Search Console verification meta is kept. Canonical host is the existing SEO issue #12's verified host, kamiyama-portfolio.vercel.app, not a new purchase or DNS change. The separately supplied kamiyama-portfoliomiyaji.vercel.app showed the same previous portfolio; verify its deployment linkage independently before claiming both aliases updated. All primary links are crawlable. 404 uses noindex. No claim about ranking or actual index coverage.

## Validation and gaps
Run build, JS syntax checks, static validation and CI. The validator checks unique IDs and H1s, exact canonical URLs, JSON-LD, links and fragments, sitemap, original assets and configuration. Original binaries were not modified. Browser testing, Core Web Vitals / Lighthouse, real mobile devices, Search Console and real mail delivery require separate verification. No test mail should be sent merely to test the interface.
New works, client data, detailed roles, performance numbers, professional proficiency claims, and draft spatial/3D content have not been added without approval. Actual research notes, rejected designs, user research evidence and iteration artifacts can be added when approved. P2 spatial archive, lab and journal are deferred; no empty pages. No paid services added.
