/**
 * Opening animation, first page of a visit only (about 3 s; a tap skips it).
 *
 *   1. On TEKRIO navy, the "T" tile pops in, and a light sweeps across it.
 *   2. "TEKRIO" rises in letter by letter, then "Connect. Compare. Close."
 *   3. The whole lockup glides to the top left and lands exactly on the
 *      header's logo and name, while the page fades in behind it.
 *
 * Loaded without defer in <head>: the navy screen (a CSS pseudo-element of
 * <html>, see style.css "Opening animation") is there before the first
 * paint, so the page never flashes. The lockup is a copy of the header's
 * own .brand block, enlarged with a transform, so it lands as an exact
 * match. CSS clears the screen after 6 s even if this script stops.
 *
 * Skipped: later pages in the same visit, "reduce motion", the offer page
 * (sellers open it from a message to act quickly) and the admin pages.
 */
(function () {
  var root = document.documentElement;
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (/^\/(offer|admin)/.test(window.location.pathname)) return;
    if (window.sessionStorage.getItem("tekrio-intro")) return;
    window.sessionStorage.setItem("tekrio-intro", "1");
  } catch (e) {
    return; // storage blocked (private mode etc.): just show the page
  }
  root.classList.add("intro");

  var FLY_AT = 2000; // ms after the lockup appears
  var FLY_FOR = 1000;
  var stage, lockup, timers = [];

  var finish = function () {
    timers.forEach(window.clearTimeout);
    if (stage && stage.parentNode) stage.parentNode.removeChild(stage);
    root.classList.remove("intro", "intro-fly");
    // a ring of light ripples out from the logo as it lands
    var landed = document.querySelector(".site-header .brand");
    if (landed) {
      landed.classList.add("intro-landed");
      window.setTimeout(function () { landed.classList.remove("intro-landed"); }, 1200);
    }
  };

  var fly = function () {
    root.classList.add("intro-fly");
    lockup.style.transition = "transform " + FLY_FOR + "ms cubic-bezier(.65,0,.25,1)";
    lockup.style.transform = "none";
    timers.push(window.setTimeout(finish, FLY_FOR + 80));
  };

  var start = function () {
    var brand = document.querySelector(".site-header .brand");
    var box = brand && brand.getBoundingClientRect();
    if (!box || !box.width) { finish(); return; }

    // a copy of the header's logo + name, placed exactly over the original
    lockup = brand.cloneNode(true);
    lockup.removeAttribute("href");
    lockup.setAttribute("aria-hidden", "true");
    lockup.className = "brand intro-lockup";
    lockup.style.left = box.left + "px";
    lockup.style.top = box.top + "px";
    lockup.style.width = box.width + "px";
    lockup.style.height = box.height + "px";

    // logo tile with a light sweep
    var logo = lockup.querySelector(".brand-logo");
    if (logo) {
      var tile = document.createElement("span");
      tile.className = "intro-tile";
      logo.parentNode.insertBefore(tile, logo);
      tile.appendChild(logo);
      var shine = document.createElement("span");
      shine.className = "intro-shine";
      tile.appendChild(shine);
    }
    // "TEKRIO" letter by letter
    var mark = lockup.querySelector(".brand-mark");
    if (mark) {
      var word = mark.textContent;
      mark.textContent = "";
      for (var i = 0; i < word.length; i += 1) {
        var letter = document.createElement("span");
        letter.className = "intro-letter";
        letter.style.setProperty("--i", i);
        letter.textContent = word.charAt(i);
        mark.appendChild(letter);
      }
    }

    // start big in the middle of the screen; fly() removes the transform
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var scale = Math.max(1.2, Math.min(3, (vw * 0.8) / box.width));
    var dx = vw / 2 - (box.left + box.width / 2);
    var dy = vh / 2 - (box.top + box.height / 2);
    lockup.style.transform = "translate(" + dx + "px," + dy + "px) scale(" + scale + ")";

    stage = document.createElement("div");
    stage.className = "intro-stage";
    stage.appendChild(lockup);
    stage.addEventListener("click", function () { // tap to skip
      timers.forEach(window.clearTimeout);
      if (!root.classList.contains("intro-fly")) fly();
    });
    document.body.appendChild(stage);
    timers.push(window.setTimeout(fly, FLY_AT));
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
