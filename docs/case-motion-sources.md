# Case-study scroll system

Sources consulted:
- [Container Scroll Animation, Manu Arora on 21st.dev](https://21st.dev/%40manuarora700/components/container-scroll-animation); [author documentation](https://ui.aceternity.com/components/container-scroll-animation); [public Svelte adaptation with scroll transforms](https://aceternity.sveltekit.io/components/container-scroll-animation).
- [Sticky Scroll Reveal, 21st.dev collection](https://21st.dev/community/components/explore/sticky-scroll-reveal); [author documentation](https://ui.aceternity.com/components/sticky-scroll-reveal); [registry source](https://ui.aceternity.com/registry/sticky-scroll-reveal.json).

The native implementation adapts the perspective/scale and active narrative concepts rather than adding React, Motion, Lenis, or demo assets. It uses the existing document scroll scheduler. The original project records, evidence, anchors, lightbox, and links remain intact. The five case studies without screenshots retain their evidence placeholders. All four project groups have distinct opening poses and palettes. Desktop supports a pinned opening and sticky chapter headings; compact screens retain normal reading flow.

Browser coverage: tests/case-film.mjs. Screenshots are CI artifacts, not a manual visual approval.

The second direction adapts the media-expansion behavior of [Arunachalam's Scroll media expansion hero](https://21st.dev/%40arunachalam/components/scroll-expansion-hero) using native CSS transforms and the existing scroll score. It is a behavior adaptation from the published demonstration, not a drop-in copy of the React source. Full-width evidence scenes and chapter-specific layouts are original Field Notes treatments.
