/* Hero "Awards & Recognition" patch + trophy (see css/hero-awards.css) */
(function () {
  'use strict';

  var TARGET = 'index-option-7.html';   // fallback; the link's href wins
  var POP_DELAY = 1200;            // patch pops in after the hero has started
  var FALLBACK_MS = 45000;         // in case autoplay is paused (hover / reduced motion)

  var pin = document.querySelector('.hero-pin');
  var hero = document.getElementById('hero');
  var el = document.getElementById('heroAwards');
  if (!pin || !hero || !el) return;

  var bottom = hero.querySelector('.hero__bottom');
  var controls = hero.querySelector('.hero__controls');
  var hint = hero.querySelector('.hero__scroll-hint');
  var patch = el.querySelector('.hawards__patch');
  var dots = Array.prototype.slice.call(hero.querySelectorAll('.hero__dot'));

  var side = false;
  var leaving = false;

  function rel(node) {
    var p = pin.getBoundingClientRect();
    var r = node.getBoundingClientRect();
    return { left: r.left - p.left, top: r.top - p.top, right: r.right - p.left,
             bottom: r.bottom - p.top, width: r.width, height: r.height };
  }

  function place(x, y) {
    el.style.left = Math.round(x) + 'px';
    el.style.top = Math.round(y) + 'px';
  }

  /* 1) under the slider lines — pops in right at the centre */
  var centred = true;
  function placeBelow() {
    var c = rel(controls);
    var x = centred ? c.left + (c.width - patch.offsetWidth) / 2 : c.left;
    var h = patch.offsetHeight;
    var room = pin.clientHeight - c.bottom;              // space left under the lines
    var y = c.bottom + Math.max(4, (room - h) / 2 - 2);
    y = Math.min(y, pin.clientHeight - h - 3);           // never clipped by the bottom edge
    place(x, y);
  }

  /* 2) to the right of "Scroll down" (or above the lines on the right when it is hidden) */
  function placeSide(animate) {
    var w = patch.offsetWidth;
    var h = patch.offsetHeight;
    var hintVisible = hint && hint.offsetWidth > 0;

    // measure the bar at its natural padding (no running transition)
    bottom.style.transition = 'none';
    bottom.style.paddingRight = '';
    void bottom.offsetWidth;
    if (animate) bottom.style.transition = 'padding-right 900ms cubic-bezier(.65,0,.35,1)';

    if (!hintVisible) {                                    // tablet / mobile
      var c = rel(controls);
      place(c.right - w, c.top - h - 14);
      return;
    }

    var gap = 18;
    var edge = 16;
    var hr = rel(hint);
    var overflow = hr.right + gap + w + edge - pin.clientWidth;
    if (overflow > 0) {                                    // make room inside the bar
      var base = parseFloat(getComputedStyle(bottom).paddingRight) || 0;
      var pad = (base + overflow) + 'px';
      bottom.style.transition = 'none';
      bottom.style.paddingRight = pad;                     // measure the final spot…
      hr = rel(hint);
      if (animate) {                                       // …then animate to it
        bottom.style.paddingRight = '';
        void bottom.offsetWidth;
        bottom.style.transition = 'padding-right 900ms cubic-bezier(.65,0,.35,1)';
        bottom.style.paddingRight = pad;
      }
    }
    place(hr.right + gap, hr.top + (hr.height - h) / 2);
  }

  function layout() { if (side) placeSide(); else placeBelow(); }

  function goSide() {
    if (side) return;
    side = true;
    placeSide(true);
    el.classList.add('is-side');
  }

  /* pop in */
  el.classList.add('no-move');
  placeBelow();
  setTimeout(function () {
    el.classList.add('is-in');
    setTimeout(function () { el.classList.remove('no-move'); }, 700);
  }, POP_DELAY);

  /* all lines loaded = the slider wrapped from the last slide back to the first */
  var last = dots.findIndex(function (d) { return d.getAttribute('aria-current') === 'true'; });
  var mo = new MutationObserver(function () {
    var now = dots.findIndex(function (d) { return d.getAttribute('aria-current') === 'true'; });
    if (now === last) return;
    if (last === dots.length - 1 && now === 0) { goSide(); mo.disconnect(); }
    last = now;
  });
  dots.forEach(function (d) { mo.observe(d, { attributes: true, attributeFilter: ['aria-current'] }); });
  setTimeout(goSide, FALLBACK_MS);

  /* scrolling (wheel / touch swipe / keys / "Scroll down" click) also sends the
     patch to the right, then the trophy rises — works even though the page itself
     doesn't scroll */
  function onScrollIntent() {
    if (!el.classList.contains('is-in')) {               // patch not popped yet → pop first
      el.classList.add('is-in');
      setTimeout(function () { el.classList.remove('no-move'); goSide(); }, 450);
    } else {
      goSide();
    }
    stopScrollIntent();
  }
  var touchY = null;
  function onWheel(e) { if (Math.abs(e.deltaY) > 4) onScrollIntent(); }
  function onTouchStart(e) { touchY = e.touches[0].clientY; }
  function onTouchMove(e) { if (touchY !== null && Math.abs(e.touches[0].clientY - touchY) > 30) onScrollIntent(); }
  function onKey(e) {
    if (['ArrowDown', 'PageDown', 'End', ' ', 'Spacebar'].indexOf(e.key) !== -1 &&
        !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) onScrollIntent();
  }
  function onHint(e) { e.preventDefault(); onScrollIntent(); }
  function onPageScroll() { if (window.scrollY > 10) onScrollIntent(); }
  function stopScrollIntent() {
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('scroll', onPageScroll);
    if (hint) hint.removeEventListener('click', onHint);
  }
  window.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('keydown', onKey);
  window.addEventListener('scroll', onPageScroll, { passive: true });
  if (hint) hint.addEventListener('click', onHint);

  var raf = 0;
  window.addEventListener('resize', function () {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () {
      el.classList.add('no-move');
      layout();
      requestAnimationFrame(function () { el.classList.remove('no-move'); });
    });
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
    // re-centre once Raleway has loaded (patch width changes) — jump, don't glide
    el.classList.add('no-move');
    layout();
    void el.offsetWidth;
    if (el.classList.contains('is-in')) el.classList.remove('no-move');
  });

  /* 3) click → veil wipes up, title flies to where option 6 shows it, then open option 6 */
  el.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;   // new tab: let the browser handle it
    e.preventDefault();
    if (leaving) return;
    leaving = true;

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var label = el.querySelector('.hawards__label');
    var from = label.getBoundingClientRect();

    var veil = document.createElement('div');
    veil.className = 'hawards-veil';
    if (side) {
      // open from the patch (bottom-right) out to the far top-left corner
      var pr = patch.getBoundingClientRect();
      var ox = pr.left + pr.width / 2;
      var oy = pr.top + pr.height / 2;
      veil.className += ' hawards-veil--corner';
      veil.style.setProperty('--ox', ox + 'px');
      veil.style.setProperty('--oy', oy + 'px');
      veil.style.setProperty('--r', Math.ceil(Math.hypot(Math.max(ox, window.innerWidth - ox), Math.max(oy, window.innerHeight - oy))) + 'px');
    }
    var fly = document.createElement('div');
    fly.className = 'hawards-fly';
    fly.innerHTML = 'Awards &amp; <em>Recognition</em>';
    document.body.appendChild(veil);
    document.body.appendChild(fly);

    // final spot = .awards3__title on option 7. Desktop: the 662px section sits in the
    // middle of the window; inside it the title is ~65px down at ≥1280px wide, and a bit
    // lower on 1100–1279px screens (narrower cards are shorter, so the centred block is
    // shorter): measured 73px at 1200, 83px at 1110. Smaller screens: the section's
    // clamp(80px, 10vw, 140px) top padding.
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var inSection = vw >= 1280 ? 65 : 65 + (1280 - vw) * 0.107;
    var toTop = vw >= 1100
      ? Math.max(0, (vh - 662) / 2) + inSection
      : Math.min(140, Math.max(80, vw * 0.10));
    var fr = fly.getBoundingClientRect();
    var toLeft = (vw - fr.width) / 2;

    // start exactly on top of the patch label (FLIP)
    var s = parseFloat(getComputedStyle(label).fontSize) / parseFloat(getComputedStyle(fly).fontSize);
    var sx = from.left - toLeft;
    var sy = (from.top + from.height / 2) - (toTop + fr.height * s / 2);
    fly.style.left = toLeft + 'px';
    fly.style.top = toTop + 'px';
    fly.style.transform = 'translate(' + sx + 'px,' + sy + 'px) scale(' + s + ')';

    el.classList.add('is-leaving');
    void veil.offsetHeight;                               // commit start state
    fly.getBoundingClientRect();

    veil.classList.add('is-up');
    fly.classList.add('is-flying');
    fly.style.transform = 'translate(0,0) scale(1)';

    setTimeout(function () { window.location.href = el.getAttribute('href') || TARGET; }, reduce ? 50 : 1150);
  });

  // coming back with the browser Back button: clear the transition
  window.addEventListener('pageshow', function (ev) {
    if (!ev.persisted) return;
    leaving = false;
    el.classList.remove('is-leaving');
    document.querySelectorAll('.hawards-veil, .hawards-fly').forEach(function (n) { n.remove(); });
  });
})();
