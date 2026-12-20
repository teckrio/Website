/* Home page: the hero request card and the steps rail. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- hero card: buyers join one by one, then ONE best offer appears ----
  var card = document.querySelector("[data-v2-offer]");
  if (card) {
    var making = card.querySelector("[data-v2-making]");
    var ready = card.querySelector("[data-v2-ready]");
    var buyers = card.querySelectorAll(".v2-buyers i");
    var best = card.querySelector("[data-v2-best]");
    var amount = card.querySelector("[data-v2-amount]");
    var btn = card.querySelector(".dc-btn");
    var TARGET = 28400;
    var timers = [];
    var later = function (ms, fn) { timers.push(window.setTimeout(fn, ms)); };
    var rupees = function (n) { return "₹" + n.toLocaleString("en-IN"); };

    var finished = function () {
      making.classList.remove("is-active"); making.classList.add("is-done");
      ready.classList.add("is-done");
      buyers.forEach(function (b) { b.classList.add("is-in"); });
      best.classList.add("is-ready"); btn.classList.add("is-ready");
      amount.textContent = rupees(TARGET);
    };
    var reset = function () {
      making.classList.remove("is-done"); ready.classList.remove("is-done", "is-active");
      buyers.forEach(function (b) { b.classList.remove("is-in"); });
      best.classList.remove("is-ready"); btn.classList.remove("is-ready");
      amount.textContent = "\u20B9 \u2014"; // a dash until the offer counts up
    };
    var countUp = function () {
      var start = null;
      var step = function (t) {
        if (!start) start = t;
        var p = Math.min(1, (t - start) / 900);
        var eased = 1 - Math.pow(1 - p, 3);
        amount.textContent = rupees(Math.round((TARGET * eased) / 100) * 100);
        if (p < 1) window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    };
    var play = function () {
      reset();
      making.classList.add("is-active");
      buyers.forEach(function (b, i) { later(500 + i * 450, function () { b.classList.add("is-in"); }); });
      later(2500, function () {
        making.classList.remove("is-active"); making.classList.add("is-done");
        ready.classList.add("is-active");
      });
      later(3100, function () {
        ready.classList.remove("is-active"); ready.classList.add("is-done");
        best.classList.add("is-ready"); countUp();
      });
      later(4100, function () { btn.classList.add("is-ready"); });
      later(8500, play); // loop while the page is open
    };

    if (reduce) finished();
    else {
      // start when the opening logo animation (if any) has finished
      var begin = function () {
        if (document.documentElement.classList.contains("intro")) { window.setTimeout(begin, 200); return; }
        play();
      };
      begin();
    }
  }

  // ---- how it works: the rail fills and each step lights up as you scroll ----
  var steps = document.querySelector("[data-v2-steps]");
  if (steps) {
    var items = steps.querySelectorAll(".v2-step");
    if (reduce) {
      steps.style.setProperty("--progress", 1);
      items.forEach(function (s) { s.classList.add("is-reached"); });
    } else {
      var update = function () {
        var box = steps.getBoundingClientRect();
        var vh = window.innerHeight;
        // 0 when the steps enter the lower part of the screen, 1 when they reach the middle
        var p = Math.max(0, Math.min(1, (vh * 0.85 - box.top) / (box.height + vh * 0.25)));
        steps.style.setProperty("--progress", p.toFixed(3));
        items.forEach(function (s, i) {
          s.classList.toggle("is-reached", p >= i / (items.length - 1) - 0.001);
        });
      };
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      update();
    }
  }
})();
