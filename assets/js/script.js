/**
 * Dot Portal — "Rings and wipe"
 * No dependencies, no build step.
 *
 * The #ideas list in index.html is the single source of truth for the dots:
 * add an <li> with an <h3> (short name, shown under the dot) and a <p>
 * (the statement), and a new dot appears, evenly spaced, on the next ring.
 *
 * This file is also loaded by the legal pages, which have no rings — it stops
 * after the footer year when there is no .stage on the page.
 */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // --- Runs on every page --------------------------------------------------
  // Only the year is scripted; the rest of the copyright line lives in the HTML.
  const year = $('.foot__year');
  if (year) year.textContent = new Date().getFullYear();

  const stage = $('.stage');
  if (!stage) return; // legal pages have nothing below this line

  // --- Landing page --------------------------------------------------------
  const RINGS = [{ radius: 47, cls: 'ring' }, { radius: 37, cls: 'ring ring--inner' }]; // % of stage, outer then inner
  const SEEN_KEY = 'dp-seen-dot';

  const page = $('.page'), core = $('.core'), intro = $('.intro'), hero = $('.hero');
  const wipe = $('.wipe'), ideasSheet = $('#ideas'), menu = $('#menu'), menuBtn = $('.menu-btn[aria-controls]');

  // Each idea is a short name (h3: shown on the ring, and the heading when opened)
  // and a statement (p).
  const ideas = $$('#ideas .ideas li').map((li) => ({
    name: $('h3', li).textContent.trim(),
    text: $('p', li).textContent.trim()
  }));

  // One h1: inside the core on wide screens, above the rings on phones.
  const wide = matchMedia('(min-width: 601px)');
  const placeIntro = () => (wide.matches ? core.appendChild(intro) : hero.insertBefore(intro, stage));
  placeIntro();
  wide.addEventListener('change', placeIntro);
  core.removeAttribute('aria-hidden'); // the h1 moves in here; .peek inside stays aria-hidden

  // Build the rings. Ideas alternate outer, inner, outer... so either ring can grow.
  let seen = false;
  try { seen = localStorage.getItem(SEEN_KEY) === '1'; } catch (e) { /* private mode */ }

  RINGS.forEach((r, ri) => {
    const mine = ideas.map((d, i) => ({ d, i })).filter((o) => o.i % RINGS.length === ri);
    const ring = document.createElement('div');
    ring.className = r.cls;
    mine.forEach((o) => {
      const a = (o.i / ideas.length) * Math.PI * 2 - Math.PI / 2; // evenly spaced overall, alternating rings
      const slot = document.createElement('div');
      slot.className = 'slot';
      slot.style.left = 50 + r.radius * Math.cos(a) + '%';
      slot.style.top = 50 + r.radius * Math.sin(a) + '%';
      slot.innerHTML = '<div class="slot__upright"><button type="button" class="dot"><span></span></button><span class="tip" aria-hidden="true"></span></div>';

      const btn = $('.dot', slot);
      btn.setAttribute('aria-label', o.d.name);
      btn.dataset.index = o.i;
      if (o.i === 0 && !seen) btn.classList.add('is-hint');
      $('.tip', slot).textContent = o.d.name;
      btn.addEventListener('click', () => openIdea(o.i, btn));

      // Centre preview on wide screens: show what the dot holds before it is clicked.
      const peek = () => {
        if (!wide.matches) return;
        $('.peek__title', core).textContent = o.d.name;
        $('.peek__text', core).textContent = o.d.text.split(/(?<=\.)\s/)[0];
        core.classList.add('is-peeking');
      };
      const unpeek = () => core.classList.remove('is-peeking');
      btn.addEventListener('mouseenter', peek);
      btn.addEventListener('focus', peek);
      btn.addEventListener('mouseleave', unpeek);
      btn.addEventListener('blur', unpeek);

      ring.appendChild(slot);
    });
    stage.appendChild(ring);
  });

  // --- Layers (wipe, ideas sheet, menu): focus handling and Esc ------------
  let lastFocus = null, current = 0;

  // A layer closes on a timer so its transition can play out. Keep the timer so
  // reopening the same layer in that window cannot be hidden by the late tick.
  const hideTimers = new Map();

  // trigger: the control that opened the layer. Passed explicitly because a
  // mouse click can leave document.activeElement on <body>, which would strand
  // keyboard focus when the layer closes again.
  const open = (el, trigger) => {
    clearTimeout(hideTimers.get(el));
    hideTimers.delete(el);
    const active = document.activeElement;
    lastFocus = trigger || (active && active !== document.body ? active : null);
    el.hidden = false;
    document.body.classList.add('locked');
    // The layers are siblings of .page, so this takes the whole background out of
    // the tab order and the accessibility tree while a dialog is open. aria-modal
    // alone leaves older screen readers free to browse behind the dialog.
    page.inert = true;
    // Flush the closed state (opacity 0 / clip-path circle(0)) so the browser has
    // something to animate from, then open synchronously: Esc, the arrow keys and
    // the close buttons all test for .is-open, so it must never lag behind.
    void el.offsetWidth;
    el.classList.add('is-open');
    ($('[data-close]', el) || el).focus({ preventScroll: true });
  };

  const close = (el) => {
    el.classList.remove('is-open');
    const done = () => { el.hidden = true; hideTimers.delete(el); };
    clearTimeout(hideTimers.get(el));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) done();
    else hideTimers.set(el, setTimeout(done, el === wipe ? 650 : 300));
    if (![wipe, ideasSheet, menu].some((x) => x !== el && x.classList.contains('is-open'))) {
      document.body.classList.remove('locked');
      page.inert = false; // must come before the focus restore below: lastFocus is inside .page
    }
    if (el === menu) menuBtn.setAttribute('aria-expanded', 'false');
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    else if (el.contains(document.activeElement)) document.activeElement.blur();
  };

  const openLayer = () => [menu, wipe, ideasSheet].find((x) => x.classList.contains('is-open'));

  // --- Wipe: one idea, full screen ----------------------------------------
  const pips = $('.wipe__pips', wipe);
  ideas.forEach((d, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<span></span>';
    b.setAttribute('aria-label', d.name);
    b.addEventListener('click', () => show(i));
    pips.appendChild(b);
  });

  const show = (i) => {
    current = (i + ideas.length) % ideas.length;
    $('.wipe__title', wipe).textContent = ideas[current].name;
    $('.wipe__body', wipe).textContent = ideas[current].text;
    $$('button', pips).forEach((b, j) => b.setAttribute('aria-current', j === current ? 'true' : 'false'));
  };

  function openIdea(i, fromEl) {
    const r = fromEl.getBoundingClientRect();
    wipe.style.setProperty('--ox', r.left + r.width / 2 + 'px');
    wipe.style.setProperty('--oy', r.top + r.height / 2 + 'px');
    show(i);
    markSeen();
    open(wipe, fromEl);
  }

  $('[data-prev]', wipe).addEventListener('click', () => show(current - 1));
  $('[data-next]', wipe).addEventListener('click', () => show(current + 1));

  // Swipe left/right inside the wipe on touch screens
  let x0 = null;
  wipe.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  wipe.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  });

  function markSeen() {
    $$('.dot.is-hint').forEach((b) => b.classList.remove('is-hint'));
    try { localStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* private mode */ }
  }

  // --- Ideas sheet: also reachable at /#ideas ------------------------------
  const openIdeas = (trigger) => {
    markSeen();
    if (!ideasSheet.classList.contains('is-open')) open(ideasSheet, trigger);
  };

  $$('a[href="#ideas"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    // "What we believe" lives in the menu: close it, but hand focus back to the
    // menu button rather than to a link that is about to be hidden.
    const inMenu = menu.contains(a);
    if (menu.classList.contains('is-open')) close(menu);
    history.replaceState(null, '', '#ideas');
    openIdeas(inMenu ? menuBtn : a);
  }));
  if (location.hash === '#ideas') openIdeas();

  // --- Menu ----------------------------------------------------------------
  menuBtn.addEventListener('click', () => {
    menuBtn.setAttribute('aria-expanded', 'true');
    open(menu, menuBtn);
  });

  // --- Close buttons and keyboard -----------------------------------------
  $$('[data-close]').forEach((b) => b.tagName === 'BUTTON' && b.addEventListener('click', () => {
    const layer = b.closest('.wipe, .sheet');
    if (layer === ideasSheet) history.replaceState(null, '', location.pathname + location.search);
    close(layer);
  }));

  document.addEventListener('keydown', (e) => {
    const layer = openLayer();
    if (!layer) return;

    if (e.key === 'Escape') {
      if (layer === ideasSheet) history.replaceState(null, '', location.pathname + location.search);
      close(layer);
    }
    if (layer === wipe && e.key === 'ArrowRight') show(current + 1);
    if (layer === wipe && e.key === 'ArrowLeft') show(current - 1);

    if (e.key === 'Tab') { // keep focus inside the open layer
      const f = $$('a[href], button:not([disabled])', layer);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
