# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

The Dot Portal company website: a single-screen "portal" where the company's
ideas orbit the headline as labelled dots on two rotating rings. Clicking a dot
wipes it open full screen. Plus two legal pages.

Vanilla HTML/CSS/JS. **No framework, no build step, no bundler, no tests.**
Dark theme only — there is no light theme and no toggle.

## Running it

There is no build. Serve the directory and open it:

```bash
python3 -m http.server 8000      # then http://localhost:8000
```

`package.json` offers `npm run dev` (live-server, port 3000) and
`npm run preview` (serve, port 8080), but **`package.json` is gitignored** and
absent from a fresh clone. Don't rely on the npm scripts; the plain HTTP server
above is the dependable path.

Open `index.html` via `file://` only for a rough look — the absolute asset paths
(`/assets/...`) won't resolve.

## Deployment, and the one rule that will bite you

Netlify (`publish = "."`) **behind Cloudflare**. This chain has already broken
production once, so read this before changing anything under `/assets/` or
`/images/`.

`netlify.toml` asks caches to hold `/assets/*` for 24h and `/images/*` for 30
days, and nothing is content-hashed. HTML is served fresh (`DYNAMIC`), assets
are served from Cloudflare's cache. **A Netlify deploy purges Netlify's CDN but
not Cloudflare's.** So changing an asset without changing its URL ships new HTML
against an old stylesheet or script — the page returns 200 everywhere and only
breaks once you look at what rendered. That exact failure shipped a redesign
against the previous site's `script.js`, so no dots were built at all.

Every reference under `/assets/` and `/images/` therefore carries a version
query string, currently `?v=3` (check `index.html` for the live value):

```html
<link rel="stylesheet" href="/assets/css/style.css?v=3">
<script src="/assets/js/script.js?v=3" defer></script>
```

**Change a file under `/assets/` or `/images/` → bump `v` in every reference**,
across `index.html`, `privacy-policy.html` and `terms-of-service.html`. Favicons
are deliberately unversioned.

## CSP constrains how you write markup

`netlify.toml` is authoritative and strict: `script-src 'self'` and `style-src`
**without** `'unsafe-inline'`. Consequences when editing HTML:

- No inline `<style>` blocks and no `style="..."` attributes. They will be blocked.
- JS may set styles through the CSSOM (`el.style.x = ...`) — `style-src` does not
  govern those, which is how `script.js` positions the dots.
- `<noscript>` loads `/assets/css/nojs.css` as a stylesheet link rather than an
  inline `<style>`, for the same reason.
- JSON-LD in `<script type="application/ld+json">` is fine — the parser returns
  early, before the CSP check.
- Cloudflare's own injected analytics beacon is blocked by this policy. That is
  expected, not a bug to fix.

## Architecture

### The ideas list is the single source of truth

Inside the hidden `#ideas` dialog in `index.html`:

```html
<ol class="ideas">
  <li><h3>Short name</h3><p>The statement.</p></li>
```

`script.js` reads these and generates the dots. **Add an `<li>` and a dot
appears**; the ring layout redistributes automatically. Each `<li>` needs both an
`<h3>` (two or three words, shown under the dot) and a `<p>` — `script.js`
dereferences both without guarding, so a missing one throws and the page silently
renders with no dots.

Ideas alternate between the outer ring (radius 47% of the stage) and inner (37%),
so either ring can grow, and are spaced evenly overall by index.

### One script and one stylesheet serve all three pages

`script.js` is a single IIFE. It sets the footer year on every page, then
early-returns when `.stage` is absent — that is what keeps the legal pages from
running landing-page code. `style.css` likewise carries the `.page-wrap` /
`.page-back` rules the legal pages depend on. **Changing either file affects all
three pages.**

### `--stage` drives the ring and the type inside it

A single custom property on `.hero` sizes the rings; the headline and body type
in the centre circle are `calc()`-ed from it. They must stay tied together — type
scaled to the viewport while the circle is height-capped overflows the circle on
short screens.

### Counter-rotation pivots on the dot, not its box

Rings rotate; `.slot__upright` counter-rotates so labels stay upright. Its
`transform-origin` is set to the **dot's centre in box coordinates**
(`80px 22px`), not the default `50% 50%`. The box also holds the label, so it is
taller than the dot; pivoting on the box centre swings dots off the ring line by
up to twice the offset. If dots drift off the rings, this is why.

### Layers

The wipe, the ideas sheet and the menu are siblings of `.page`. Opening one sets
`page.inert` and locks the body; closing restores focus to the element that
opened it (passed explicitly, because a mouse click leaves `document.activeElement`
on `<body>`). Close is deferred on a timer so the transition plays; the timers are
tracked in a `Map` and cleared on open, so reopening within the window cannot be
hidden by a late tick.

### Products appear in two places

The menu sheet and the footer nav. **Update both.** Give a product a link only
once it has a public URL; otherwise leave it as plain text (`.product--soon` /
`.foot__soon`). Currently Witap and KontriTicket are linked, Luma is not.

## Verifying changes against a deployed URL

Headless Chrome's `--dump-dom` is unreliable against remote sites and has
produced confidently wrong answers here: **without** `--virtual-time-budget` it
dumps before deferred scripts run, and **with** one it races real network
latency, so repeated runs disagree. Status-code smoke tests are likewise useless
for this — the broken deploy returned 200 for everything.

Drive the browser over the DevTools protocol and poll until the page settles
instead, asserting on real state (dot count, focus, `aria-expanded`). Checking
local behaviour is fine with any method; checking *production* needs this.

## Repo layout notes

A few things are gitignored and so absent from a fresh clone: `package.json`
(and therefore the npm scripts), `.vscode/` and **`.github/`**. The last one is a
trap if CI is ever added — workflow files under `.github/` will be silently
untracked unless that entry is removed from `.gitignore` first.

The repo tracks only the site itself: three HTML pages, `assets/`, `images/`,
`docs/`, `netlify.toml`, `robots.txt`, `sitemap.xml` and `readme.md`.

Fuller design reference, including tokens, ring geometry and the content model:
`docs/design-system.md`. `docs/og-image.html` is the `noindex` source that
renders `images/og-image.png` at 1200×630.
