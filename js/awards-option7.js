/* Awards & Recognition — OPTION 7 (white cards)
   - Hover / focus a card → it lifts and its button turns orange
   - Click a card (or its button), Enter / Space → opens the award popup */
(function () {
  "use strict";

  var grid = document.querySelector(".awards7__grid");
  if (!grid) return;
  var cards = Array.prototype.slice.call(grid.querySelectorAll(".awards7__card"));
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function activate(card) {
    cards.forEach(function (c) { c.classList.toggle("is-active", c === card); });
  }

  cards.forEach(function (card, i) {
    card.style.setProperty("--i", i);
    // highlight follows the mouse / keyboard focus, like the site's cards
    if (canHover) {
      card.addEventListener("mouseenter", function () { activate(card); });
      card.addEventListener("mouseleave", function () { card.classList.remove("is-active"); });
    }
    card.addEventListener("focus", function () { activate(card); });
    card.addEventListener("blur", function () { card.classList.remove("is-active"); });
    card.addEventListener("click", function () { activate(card); openBox(card); });
    card.addEventListener("keydown", function (e) {
      if (e.target !== card) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openBox(card); }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        var step = e.key === "ArrowRight" ? 1 : -1;
        cards[(cards.indexOf(card) + step + cards.length) % cards.length].focus();
      }
    });
  });

  /* ---------- close → back to the hero banner ---------- */
  var closeLink = document.getElementById("awardsClose");
  if (closeLink) {
    closeLink.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      document.body.classList.add("is-closing");
      // came here from the hero on this site → go back (hero keeps its state);
      // otherwise open the hero page from the link
      var fromHere = false;
      try { fromHere = document.referrer && new URL(document.referrer).origin === location.origin; } catch (_) {}
      setTimeout(function () {
        if (fromHere && history.length > 1) history.back();
        else location.href = closeLink.getAttribute("href");
      }, 380);
    });
  }
  // back/forward cache: clear the fade if the page is shown again
  window.addEventListener("pageshow", function (ev) {
    if (ev.persisted) document.body.classList.remove("is-closing");
  });

  /* ---------- lightbox ---------- */
  var box = document.getElementById("awardsLightbox");
  var boxImg = box.querySelector("img");
  var boxCap = box.querySelector("figcaption");
  var closeBtn = box.querySelector(".awards-lightbox__close");
  var lastFocus = null;

  function openBox(card) {
    lastFocus = document.activeElement;
    boxImg.src = card.getAttribute("data-full");
    boxImg.alt = card.querySelector("img").alt;
    boxCap.textContent = card.getAttribute("data-title");
    box.hidden = false;
    requestAnimationFrame(function () { box.classList.add("is-open"); });
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function closeBox() {
    box.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(function () { box.hidden = true; boxImg.src = ""; }, 300);
    if (lastFocus) lastFocus.focus();
  }

  closeBtn.addEventListener("click", function (e) { e.stopPropagation(); closeBox(); });
  box.addEventListener("click", function (e) { if (e.target === box) closeBox(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !box.hidden) closeBox();
  });
})();
