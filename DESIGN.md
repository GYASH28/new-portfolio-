# Design
## Source of truth
Active, 12 December 2026. Field Notes, based on GitHub main 597cee0. Reviewed README, index.html, app.js, data.js, src/hero-photo.css, src/source-showcase.js, src/worlds.js, tests/runtime-regression.mjs and desktop and phone renders of the generated site.
## Brand
An engineer's illustrated field journal. Let Yash's portrait, the CWIT building and real project screens carry the identity.
## Product goals
Show what Yash builds and make a specific project, its evidence and a way to write to him easy to find.
## Personas and jobs
Assume visitors include collaborators browsing by discipline and people looking for one named project on a phone.
## Information architecture
Home opens the exhibition. Work offers direct access to the index as well as the long gallery. Four worlds lead into individual files. About and Contact remain independent routes. Search spans them all.
## Design principles
| Direction | Originality | Fit | Impact | Usability |
|---|---|---|---|---|
| Illustrated journal with engraved sun and postal stationery | Custom astronomical drawing | Extends existing paper and orbits | Strong paired covers | Printed wayfinding and direct index |
| Dark projection room | Familiar film language | Suits the sky only | Immersive | Slow for return visits |
| Swiss type specimen | Expressive type experiments | Loses the handmade paper | Bold | Easy to scan |
| Interactive circuit board | Unusual spatial navigation | Strong IoT focus | Detailed | Small targets on phones |
| Photographic contact sheets | Familiar archive | Strong project evidence | Capture dependent | Quick but repetitive |

Use the illustrated journal. Keep motion tied to position and interaction.
## Visual language
Retain ink, ochre, rust and natural paper, local Display and News faces and Mono marginalia. Repeat the solar engraving on the two portrait covers. Use perforation and cancellation marks for correspondence.
## Components
Keep the dock, palette, suspended exhibits, About controls, proof viewer and guide. Use a visual preview for search and a ruled postcard for the draft form. Scope the edition in src/press.css.
## Accessibility
Target WCAG AA. Preserve focus indicators, native links, labels, keyboard search, pause and reduced motion. Illustrations add no required information.
## Responsive behavior
Reserve space for phone navigation. Stack correspondence, compact the index shortcut and hide the secondary search preview on narrow screens.
## Interaction states
Keep the existing loading fallback, empty results, form validation, copy feedback and mail handoff. The static build must retain route content without scripting.
## Content voice
Use short, personal copy. Use registry data for names, descriptions and counts. Avoid implied client outcomes.
## Implementation constraints
Static build, existing frame scheduler, no new libraries or remote requests. Check built routes, phone and desktop layouts, keyboard and motion settings.
## Open questions
- [ ] Owner to approve production release separately.

## Pip, the field guide
The guide uses a two-column field desk on desktop and a compact character strip on phones. Compared with a floating talking head (distinctive but obscures the work), a full-screen game (strong impact but high navigation cost), a command line (efficient but impersonal), and a comic reader (expressive but awkward for long replies), the desk keeps the journal identity and gives the conversation room. Pip’s gestures acknowledge typing, questions and replies. Use static art with reduced motion. Project facts come from data.js. Keep bookmarks and chat in session storage. Free-form answers depend on an already available browser language model.

## Airmail edition
The film reel had impact but little connection to the notebook. A circuit schematic reflected the engineering work but left out design. A photo contact sheet was easy to scan but repeated the project wall. A pop-up book suited the paper theme but needed too many moving layers. The courier flight connects Pip, the engraved sun and the original sky with an immediate skip and a replay in the home footer.

The flight log uses native radio controls. Each collection reveals a postcard with direct links from the project registry. Pip has independent ears, brows, lids, muzzle, paws and tail. Each conversational reaction uses the same drawing, including a still expression under reduced motion.

## Project rooms
The web, education, engineering and AI routes share a modeled desktop with a different environment for each collection. Project images come from data.js. Files without captures show a labeled title card. The Three.js module loads on demand and shares the existing world frame scheduler. Static props are merged by material, the shadow map is rendered once, and the room releases WebGL resources on unmount or pause. The project links and navigation remain HTML controls.

The editable scene is in scripts/art/rooms.js. Run `npm ci --prefix scripts/art` then `npm run build --prefix scripts/art` after changing the scene. Commit the generated src/three-worlds.js alongside the source. The static site build still runs with `bash build.sh` without installing npm dependencies. The four room previews in src/prints are WebP exports of the initial Three.js frames at 960 × 540.
