// The home page's scroll-driven eclipse.
//
// The stage is a tall block whose view stays pinned while it scrolls past.
// Scroll progress through it (0 to 1) moves the moon across the sun, darkens
// the sky, brings out the stars and the corona, and fades each beat (a
// scene's text) in and out over its window, given by data-from and data-to.
//
// Without this script, or with reduced motion requested, the page stays a
// plain column with the eclipse at totality; see home.css.

(function () {
  "use strict";

  setupVideo();

  var stage = document.querySelector(".stage");
  if (!stage) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.documentElement.classList.add("scrolly");

  var R = 150;                       // sun radius, in sky units
  var SUN_X = 800, SUN_Y = 400;
  var MOON_FROM = 0.04, MOON_TO = 0.72;
  // The moon comes in from the upper left; on portrait screens, where the
  // sky's sides are cropped, more from above and from closer, so it is in
  // view during the "two bodies" beat.
  var START, DIR_X, DIR_Y;           // starting distance from the sun, direction
  function setDirection() {
    var portrait = window.innerWidth < window.innerHeight;
    START = portrait ? 560 : 700;
    DIR_X = portrait ? -0.42 : -0.86;
    DIR_Y = portrait ? -0.91 : -0.51;
  }
  setDirection();

  var $ = function (id) { return document.getElementById(id); };
  var dusk = $("sky-dusk"), glow = $("sky-glow"), sun = $("sky-sun"), moon = $("sky-moon");
  var corona = $("sky-corona"), aurora = $("sky-aurora"), stars = $("sky-stars");
  var labelSun = $("label-sun"), labelMoon = $("label-moon");
  var beats = Array.prototype.slice.call(document.querySelectorAll(".beat"));
  var bootBeat = document.querySelector(".beat-boot");
  var bootNodes = bootBeat ? Array.prototype.slice.call(bootBeat.querySelectorAll(".boot li")) : [];

  makeStars(stars, 170);

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }

  // Fraction of the sun's disc the moon covers, for two discs of radius R
  // whose centres are d apart.
  function covered(d) {
    if (d >= 2 * R) return 0;
    if (d <= 0) return 1;
    var a = 2 * R * R * Math.acos(d / (2 * R)) - (d / 2) * Math.sqrt(4 * R * R - d * d);
    return a / (Math.PI * R * R);
  }

  // A beat's visibility at progress p: 0 before its window, 1 inside it,
  // with short fades at each end. Its offset slides it up as it comes and goes.
  function window_(el, p) {
    var from = parseFloat(el.getAttribute("data-from"));
    var to = parseFloat(el.getAttribute("data-to"));
    var fade = 0.025;
    var enter = from < 0 ? 1 : clamp((p - from) / fade);
    var exit = to >= 1 ? 1 : clamp((to - p) / fade);
    return { v: Math.min(enter, exit), y: (1 - enter) * 28 - (1 - exit) * 28 };
  }

  function update() {
    ticking = false;
    var rect = stage.getBoundingClientRect();
    var total = stage.offsetHeight - window.innerHeight;
    var p = total > 0 ? clamp(-rect.top / total) : 0;

    // The moon's approach: fast at first, easing to a stop at totality.
    var s = clamp((p - MOON_FROM) / (MOON_TO - MOON_FROM));
    var d = START * Math.pow(1 - s, 1.6);
    var mx = SUN_X + DIR_X * d, my = SUN_Y + DIR_Y * d;
    moon.setAttribute("cx", mx.toFixed(1));
    moon.setAttribute("cy", my.toFixed(1));

    var light = 1 - covered(d);
    var total_ = smooth(0.70, 0.76, p);   // totality: the corona and logo take over

    dusk.setAttribute("opacity", Math.pow(light, 1.5).toFixed(3));
    glow.setAttribute("opacity", (Math.pow(light, 0.6) * (1 - total_)).toFixed(3));
    sun.setAttribute("opacity", (1 - total_).toFixed(3));
    stars.setAttribute("opacity", (Math.pow(clamp((0.4 - light) / 0.4), 1.5) * 0.9).toFixed(3));
    aurora.setAttribute("opacity", total_.toFixed(3));

    var scale = 0.94 + 0.06 * total_;
    corona.setAttribute("opacity", total_.toFixed(3));
    corona.setAttribute("transform",
      "translate(" + SUN_X + " " + SUN_Y + ") scale(" + scale.toFixed(4) + ") translate(" + -SUN_X + " " + -SUN_Y + ")");

    // Labels for the two bodies, during the "two bodies" beat.
    var lab = Math.min(smooth(0.06, 0.10, p), 1 - smooth(0.25, 0.29, p));
    labelSun.style.opacity = lab.toFixed(3);
    labelMoon.style.opacity = lab.toFixed(3);
    // In the moon's lower half, which is on screen first (the top bar covers the sky's top edge).
    labelMoon.setAttribute("x", mx.toFixed(1));
    labelMoon.setAttribute("y", (my + R * 0.45).toFixed(1));

    for (var i = 0; i < beats.length; i++) {
      var b = beats[i], w = window_(b, p);
      b.style.opacity = w.v.toFixed(3);
      b.style.transform = "translateY(" + w.y.toFixed(1) + "px)";
      b.style.visibility = w.v > 0.001 ? "visible" : "hidden";
    }

    // The boot path lights up stage by stage across its beat.
    if (bootBeat) {
      var from = parseFloat(bootBeat.getAttribute("data-from"));
      var to = parseFloat(bootBeat.getAttribute("data-to"));
      var q = clamp((p - from - 0.01) / ((to - from) * 0.7));
      for (var j = 0; j < bootNodes.length; j++) {
        bootNodes[j].classList.toggle("lit", q >= j / (bootNodes.length - 1) - 0.001);
      }
    }
  }

  var ticking = false;
  function request() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", function () { setDirection(); request(); });
  update();

  // A fixed scatter of stars (seeded, so every visit sees the same sky).
  function makeStars(group, n) {
    var seed = 20261117;
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    var ns = "http://www.w3.org/2000/svg";
    for (var k = 0; k < n; k++) {
      var c = document.createElementNS(ns, "circle");
      var x = rnd() * 1600, y = rnd() * 1000;
      var dx = x - SUN_X, dy = y - SUN_Y;
      if (dx * dx + dy * dy < 360 * 360) continue;   // none inside the corona
      c.setAttribute("cx", x.toFixed(1));
      c.setAttribute("cy", y.toFixed(1));
      c.setAttribute("r", (0.6 + rnd() * rnd() * 1.6).toFixed(2));
      c.setAttribute("fill", rnd() < 0.12 ? "#F4DDAE" : "#FFF6E4");
      c.setAttribute("opacity", (0.25 + rnd() * 0.75).toFixed(2));
      group.appendChild(c);
    }
    group.setAttribute("opacity", "0");
  }

  // The teaser video: a poster until clicked, then YouTube's player
  // (youtube-nocookie, so visitors who never press play get no cookies).
  function setupVideo() {
    var boxes = document.querySelectorAll(".video[data-youtube]");
    Array.prototype.forEach.call(boxes, function (box) {
      var id = (box.getAttribute("data-youtube") || "").trim();
      if (!id) return;
      box.classList.add("ready");
      var button = box.querySelector(".video-play");
      button.hidden = false;
      button.addEventListener("click", function () {
        var f = document.createElement("iframe");
        f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) +
          "?autoplay=1&rel=0&playsinline=1";
        f.title = "Eclipse FreeBSD teaser";
        f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        f.allowFullscreen = true;
        f.referrerPolicy = "strict-origin-when-cross-origin";
        box.replaceChildren(f);
      });
    });
  }
})();
