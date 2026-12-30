// The Install page: its tabs (Download, Installation guide, After
// installing) and the copy buttons on its commands.
//
// The tabs are links to #download, #guide and #after. Without this script all
// panels show, one after the other, and the links jump between them. With
// it, one panel shows at a time; the address's #fragment picks the panel
// (an anchor inside a panel, such as #step-4, picks that panel and scrolls
// to the anchor).

(function () {
  "use strict";

  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
  if (!tabs.length) return;

  function select(i, opts) {
    opts = opts || {};
    tabs.forEach(function (t, j) {
      var on = i === j;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      panels[j].hidden = !on;
    });
    if (opts.focusTab) tabs[i].focus();
    if (opts.hash) history.replaceState(null, "", "#" + panels[i].id);
  }

  // The panel holding the element the address points at, if any.
  function fromHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    var el = id && document.getElementById(id);
    if (!el) return -1;
    for (var i = 0; i < panels.length; i++) {
      if (panels[i] === el || panels[i].contains(el)) return i;
    }
    return -1;
  }

  // To the start of a panel, just below the tabs. (The tabs bar is sticky,
  // so scrolling it into view does nothing once it's stuck at the top; the
  // panel's own top is what to aim for. The page's scroll-padding-top leaves
  // room for both bars.)
  function toPanel(i, smooth) {
    panels[i].scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  }

  // Scrolled past the start of the panels, so a newly shown one would open
  // somewhere in its middle.
  var bar = document.querySelector(".tabs-bar");
  function pastPanels() {
    return bar.getBoundingClientRect().top <= parseFloat(getComputedStyle(bar).top) + 1;
  }

  function scrollToHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    var el = id && document.getElementById(id);
    if (!el) return;
    var i = panels.indexOf(el);
    if (i >= 0) toPanel(i);
    else el.scrollIntoView();
  }

  tabs.forEach(function (t, i) {
    t.addEventListener("click", function (e) {
      e.preventDefault();
      var past = pastPanels();
      select(i, { hash: true });
      if (past) toPanel(i);
    });
    t.addEventListener("keydown", function (e) {
      var n = tabs.length, k = -1;
      if (e.key === "ArrowRight") k = (i + 1) % n;
      else if (e.key === "ArrowLeft") k = (i - 1 + n) % n;
      else if (e.key === "Home") k = 0;
      else if (e.key === "End") k = n - 1;
      if (k < 0) return;
      e.preventDefault();
      select(k, { focusTab: true, hash: true });
    });
  });

  // Links elsewhere on the page that open a tab ("Next: the installation guide").
  Array.prototype.forEach.call(document.querySelectorAll("[data-tab]"), function (a) {
    a.addEventListener("click", function (e) {
      var i = panels.map(function (p) { return p.id; }).indexOf(a.getAttribute("data-tab"));
      if (i < 0) return;
      e.preventDefault();
      select(i, { hash: true });
      toPanel(i, true);
    });
  });

  // In-page links to an anchor in the other panel (such as #dl-versions).
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("role") === "tab" || a.hasAttribute("data-tab")) return;
    var el = document.getElementById(a.getAttribute("href").slice(1));
    if (!el) return;
    for (var i = 0; i < panels.length; i++) {
      if ((panels[i] === el || panels[i].contains(el)) && panels[i].hidden) {
        e.preventDefault();
        select(i);
        history.pushState(null, "", "#" + el.id);
        scrollToHash();
        return;
      }
    }
  });

  function fromAddress() {
    var i = fromHash();
    select(i < 0 ? 0 : i);
    if (i >= 0) scrollToHash();
  }
  window.addEventListener("hashchange", fromAddress);
  window.addEventListener("popstate", fromAddress);
  fromAddress();

  // Copy buttons.
  Array.prototype.forEach.call(document.querySelectorAll(".cmd"), function (box) {
    var code = box.querySelector("code");
    if (!code || !navigator.clipboard) return;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "copy";
    b.textContent = "Copy";
    b.setAttribute("aria-label", "Copy the command");
    b.addEventListener("click", function () {
      navigator.clipboard.writeText(code.textContent).then(function () {
        b.textContent = "Copied";
        b.classList.add("done");
        setTimeout(function () { b.textContent = "Copy"; b.classList.remove("done"); }, 1600);
      }, function () {
        b.textContent = "Select it";
      });
    });
    box.appendChild(b);
  });
})();
