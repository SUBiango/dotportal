# Dot Portal — Design System

**Aesthetic:** Rings and wipe — a single-screen portal, not a scrolling page
**Stack:** Vanilla HTML / CSS / JS — no frameworks, no build tools
**Theme:** Dark only. There is no light theme and no theme toggle.

> Replaces the previous "Warm Editorial" light/dark system. The terracotta
> palette, the Fraunces/Syne/DM Mono type stack, the scroll-reveal animations
> and the philosophy accordion are all gone.

---

## Table of Contents

1. [Design Principles](#design-principles)
2. [Color System](#color-system)
3. [Typography](#typography)
4. [Layout](#layout)
5. [The Rings](#the-rings)
6. [Motion & Animation](#motion--animation)
7. [Components](#components)
8. [Content Model](#content-model)
9. [Accessibility](#accessibility)
10. [File Structure](#file-structure)

---

## Design Principles

| Principle | Expression |
|-----------|-----------|
| **One screen** | Everything fits the viewport. Depth comes from layers that open over the page, never from scrolling past sections. |
| **Function first** | No decoration that does not carry information. Every dot is a real idea with a real label. |
| **Say it before they click** | A dot is never a mystery: its name sits under it, and hovering previews the idea in the centre. The same words greet them after the click. |
| **Quiet motion** | The rings drift slowly enough to read against. They stop the moment attention lands on them. |
| **Honest links** | A product with no public URL is shown as plain text, not a link that goes nowhere. |

---

## Color System

Defined as custom properties on `:root`. There is no theme override block.

```css
--ink:      #0b0a09;   /* page background (near-black) */
--paper:    #faf7f2;   /* text on dark, centre circle, menu background */
--accent:   #e8491d;   /* brand orange */
--wipe-bg:  #1c1916;   /* an opened idea: lifted charcoal, reads over the page */
--muted:    #a39a8c;   /* secondary text on dark */
--muted-2:  #d9d2c6;   /* body text on dark */
--line:     #2e2a24;   /* hairlines and ring outlines */
--dot-tex:  #34302a;   /* halftone texture dots */
--ink-soft: #6a645b;   /* secondary text on cream */
```

### Using the accent

`--accent` is for calls to action: the Next button, the current pip, the
first-visit dot, hovers, the bullets in the ideas list.

| Pairing | Ratio | Verdict |
|---|---|---|
| `--ink` on `--accent` | 5.4:1 | ✅ Use this for buttons |
| White on `--accent` | 3.9:1 | ❌ Never |
| `--accent` on `--ink` | ~4.5:1 | ✅ Buttons and large labels; not small body text |

On the cream menu sheet, "Coming soon" uses `#b83a14` rather than `--accent`,
which would fail at that size.

### Halftone texture

2px dots on a 20px grid (`--dot-tex`), radially masked so it fades out towards
the centre of the rings. Applied as `.page::before`, `pointer-events: none`.

---

## Typography

| Role | Font | Weights |
|---|---|---|
| Display — headlines, idea titles, product names | **Space Grotesk** | 500, 700 |
| Body — everything else | **Inter** | 400, 500 |

```css
--font-display: "Space Grotesk", system-ui, sans-serif;
--font-body: Inter, system-ui, sans-serif;
```

Type inside the centre circle scales with `--stage` rather than with the
viewport, so the headline never outgrows the circle that contains it:

```css
.core .intro h1 { font-size: clamp(18px, calc(var(--stage) * .043), 30px); }
.core .intro p  { font-size: clamp(12px, calc(var(--stage) * .0214), 15px); }
```

---

## Layout

- Content max width **1200px**, 24px side padding (`.wrap`).
- Full-screen layers cap their inner column at **1000px**.
- `.page` is a flex column: header, hero (`flex: 1`), footer.
- `.hero` clips its own overflow so the rotating rings can never create a
  scrollbar — while `.page` stays free to grow and scroll on short screens.

### `--stage`

One custom property drives the ring size and the type inside it:

```css
--stage: clamp(420px, min(80vw, 700px, 100svh - 340px), 700px);
```

| Term | Why |
|---|---|
| `80vw` | leaves room for the dot labels, which sit outside the outer ring |
| `700px` | the design's intended maximum |
| `100svh - 340px` | reserves header + footer + button + padding so the rings always fit on screen |
| `420px` floor | stops the rings shrinking into uselessness; the page scrolls instead |

**≤600px (phones):** `--stage` becomes `min(80vw, 420px)`, the headline moves
above the rings, the centre circle shrinks to a plain dot (`inset: 38%`), labels
drop to 12px, there is no centre preview, and the wipe title is 40px.

Test at 360, 390, 430, 768, 1280 and 1440px wide.

---

## The Rings

| | Outer | Inner |
|---|---|---|
| Radius (% of stage) | 47% | 37% |
| Rotation | clockwise, 140s | counter-clockwise, 100s |

Ideas alternate outer, inner, outer… so either ring grows as ideas are added,
and no two dots or labels collide. Dots are counter-rotated by an equal and
opposite animation on `.slot__upright`, so they stay upright.

Both rings pause on `:hover` and `:focus-within` of `.stage`.

The rotating `.ring` layers are `pointer-events: none` — they sweep past the
stage's corners, and would otherwise swallow clicks meant for the page.

---

## Motion & Animation

| Element | Motion |
|---|---|
| Rings | `spin` linear infinite, 140s / 100s |
| First-visit dot | `ripple` — four pulses, starting 1s after load |
| Wipe | `clip-path: circle()` growing from the clicked dot, 0.75s `cubic-bezier(.7,0,.2,1)` |
| Sheets | opacity + 12px translate, 0.3s |

`prefers-reduced-motion: reduce` stops the rings and the ripple and makes the
wipe and sheets appear instantly. The page stays fully usable that way.

---

## Components

| Component | Notes |
|---|---|
| `.dot` | 44px tap target, 26px visual. Real `<button>` with the idea title as `aria-label`. |
| `.tip` | The idea's short name, always visible under its dot. `aria-hidden` — the button's label already carries it. |
| `.peek` | Centre-circle preview on hover/focus (wide screens only): name, first sentence, and "Click the dot to read more". |
| `.pill` | 48px min height, 24px radius. `--primary` is orange with ink text. |
| `.wipe` | One idea full screen: pips, title, statement, Previous / Next / Back. |
| `.sheet--ideas` | All ideas as a dark full-screen grid. |
| `.sheet--menu` | Products and company links on cream. |
| `.product--soon` | A product with no public URL: muted name, grey dot, "Coming soon". Rendered as a `<div>`, never an `<a>`. |

### The logo

Rendered monochrome, both ways, from the one colour asset:

```css
.logo img             { filter: brightness(0) invert(1); }  /* cream on dark */
.sheet--menu .logo img { filter: brightness(0); }           /* ink on cream */
```

To use a true monochrome asset instead, change the `src` and delete the filter.

---

## Content Model

- **Ideas (the dots).** The `<ol class="ideas">` inside `#ideas` in `index.html`
  is the single source of truth. Each `<li>` is an `<h3>` (the short name, two or
  three words — shown under the dot and used as the heading when the idea opens)
  and a `<p>` (the statement). Add or remove an `<li>` and the dots update.
  Keep the list in the served HTML so it is indexed and read by screen readers.
- **Products.** Listed twice: in the menu sheet and in the footer nav. Add new
  products to both, and give them a link only when they have a public URL.
- **Headline.** One `<h1>` in `.intro`. Above 600px `script.js` moves it into the
  centre circle; on phones it stays above the rings.
- **Company details.** The registered name, address, registration number, phone
  and email live in the footer of `index.html`. They are there for Meta business
  verification — keep them crawlable at that URL.

---

## Accessibility

- Every dot is a real `<button>` with the idea title as its `aria-label`.
- All three full-screen layers are `role="dialog"` with `aria-modal`, lock page
  scroll, move focus to their close button, trap Tab, close on Esc, and return
  focus to whatever opened them.
- `open()` passes the triggering element explicitly, because a mouse click can
  leave `document.activeElement` on `<body>` and strand focus on close.
- `.is-open` is set synchronously after a forced reflow — never inside
  `requestAnimationFrame` — because Esc and the arrow keys test for it.
- Focus ring: 3px, paper on dark, ink on orange and cream.
- Text contrast is AA everywhere, including grey captions.

---

## File Structure

```
index.html               # Landing page + the ideas list (source of truth for the dots)
privacy-policy.html      # Uses .page-wrap styles
terms-of-service.html    # Uses .page-wrap styles
assets/
  css/style.css          # Tokens first, then layout and components
  js/script.js           # Rings, layers, focus handling. Exits early on pages with no .stage.
images/
  logo.png               # Colour asset, rendered monochrome via CSS filter
  og-image.png
  favicon/
```

---

## Cache busting (important)

Cloudflare sits in front of Netlify. A Netlify deploy purges Netlify's CDN but
**not** Cloudflare's, and `netlify.toml` tells Cloudflare to hold `/assets/*`
for 24 hours and `/images/*` for 30 days. The HTML is served `DYNAMIC` (always
fresh), so a deploy that changes an asset produces **new HTML served against an
old stylesheet or script** until the cache expires.

This broke production once: the new page shipped against the previous site's
`script.js`, so no dots were built at all.

Every reference to a file under `/assets/` or `/images/` therefore carries a
version query string:

```html
<link rel="stylesheet" href="/assets/css/style.css?v=2">
<script src="/assets/js/script.js?v=2" defer></script>
<img src="/images/logo.png?v=2" ...>
```

**Bump `v` in every reference whenever you change one of those files.** It costs
nothing when unchanged and makes the new file a new cache key, so visitors pick
it up immediately instead of waiting out the TTL. The references live in
`index.html`, `privacy-policy.html` and `terms-of-service.html`.

Favicons are deliberately left unversioned: they rarely change, and browsers
request them independently of the page.
