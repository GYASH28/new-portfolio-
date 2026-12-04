# ADR: layered DOM / SVG
Status: provisional, pending performance verification. Keep vanilla static site. No Three.js or CDN dependency. DOM links are keyboard-accessible, SVG stays crisp, CSS transforms drive five depth planes. New spatial code is isolated from existing app scheduler; after baseline and prototype gates pass, consolidate scheduling and split modules. No measured 60 fps claim. Local full-site clone blocked by DNS; browser CI added for branch. Revisit if measured frame budget fails.

## Projects dioramas

The Projects exhibit and its world arrivals use offline ray tracing for geometry, materials, reflections and contact shadows. The browser composes the set and foreground passes with two small translations driven by native scroll and fine-pointer input. Shared framing keeps the project capture legible throughout the movement.

Each chapter loads a static poster. Intersection observation requests its two motion layers near the viewport. Rendering settles when scroll and pointer input stop, and the route removes its listeners on exit. Reduced motion and data-saving preferences use the posters. The poster stays visible if either layer fails to decode. Labels and navigation remain ordinary HTML.
