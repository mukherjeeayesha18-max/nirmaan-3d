# MES 2027 Nirmaan site

This is the existing standalone HTML/Three.js site, extended in place. The editable source is `../nirmaan-2027.html`; `index.html` is its Vercel Drop copy. There is no framework build step or `package.json` in this workspace.

## Files

- `index.html` — Vercel Drop entry point (same page as `outputs/nirmaan-2027.html`).
- `public/images/*.webp` — locally stored, optimized MES 2026 speaker archive portraits.

GSAP, ScrollTrigger, Lenis, Three.js and Google Fonts load from their CDNs, so the browser needs network access for the immersive scene and typefaces. Main page copy and section links remain in the HTML.

## Editing the journey

In `index.html`, find `const chapters` in the module script. Each record has `slug`, `name`, `title`, `line`, `href`, and normalized `start` / `end` progress values from 0 to 1. These nine ranges currently divide the flight evenly. Keep them adjacent, non-overlapping, and spanning 0 through 1 when changing ranges. The `href` should point to the matching page section (`#home`, `#roots`, `#decade`, `#vision`, `#speakers`, `#events`, `#timeline`, `#pass`, or `#faqs`). The trunk counter reads the third chapter's range and divides it into ten Roman-numeral steps.

The fly-through pin duration is set in the ScrollTrigger `end` callback: eight viewport heights on desktop and 5.5 on mobile. Change those multipliers to alter the total scroll distance. The four SVG depth layers have `data-depth`, `data-x`, `data-start`, and `data-end` attributes. `updateDepthLayers()` maps these to camera depth, scale, horizontal drift and fade. Tune the layer attributes together with its `cameraZ` and `focal` values.

## Editing colours

The final `:root` rule in the style block defines the Nirmaan palette:

- `--night`, `--surface`, `--moss`
- `--soil`, `--bark`
- `--canopy`, `--canopy-light`, `--leaf`
- `--sun`, `--fruit`
- `--cream`, `--cream-bg`, `--ink`, `--muted`

Most section backgrounds and controls use these variables. Keep `--fruit` for small accents. The `<768px` media rules simplify depth layers, tree leaf count, pixel tiles, blur and lighting. The reduced-motion media rule disables the pinned flight and presents the content as a normal page.

## Speaker image rights

The portraits were copied from the MES 2026 archive at `mes26.ecellmit.in` and converted to WebP for local delivery. The source site's availability does not establish reuse rights. Confirm permission with the image owners or event organizers before public production use.

## Verification checklist

- [x] Required anchors exist and in-page links resolve: `#home`, `#roots`, `#decade`, `#vision`, `#speakers`, `#events`, `#timeline`, `#pass`, `#faqs`.
- [x] Inline JavaScript passes `node --check`.
- [x] Speaker image paths resolve locally; images have alt text.
- [x] Mobile-specific implementation is present: shorter pin distance, fewer SVG/leaf layers, reduced pixel count and no heavy backdrop blur.
- [x] Reduced-motion implementation is present: no Lenis/ScrollTrigger flight, static tree and normal page flow.
- [ ] Mobile appearance and touch behavior still need a live browser check.
- [ ] Reduced-motion behavior still needs an OS/browser preference check.
- [ ] Browser console has not been checked in a live page.
- [ ] Lighthouse mobile score of 85+ has not been measured; it is a target, not a verified result.

The last four checks require a browser run against the deployed build. Structural checks alone cannot confirm them.
