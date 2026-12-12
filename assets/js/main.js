/* Mostafa Yasser · portfolio interactions
   Small, dependency-free, and it all switches off for prefers-reduced-motion. */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- entrance ---------- */
  function loaded() { document.body.classList.add("is-loaded"); }
  if (document.readyState === "complete") { loaded(); }
  else { window.addEventListener("load", loaded, { once: true }); }
  // Never let a slow image hold the page hostage.
  window.setTimeout(loaded, 1200);

  /* ---------- reveal on scroll ---------- */
  var revealables = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  function showAll() {
    revealables.forEach(function (el) { el.classList.add("in"); });
  }

  if (!("IntersectionObserver" in window) || reduce) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    revealables.forEach(function (el) { io.observe(el); });
  }

  /* ---------- counters ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));

  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (!isFinite(target)) { return; }
    if (reduce) { el.textContent = String(target); return; }

    var start = null;
    var duration = 1500;
    function step(now) {
      if (start === null) { start = now; }
      var p = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) { window.requestAnimationFrame(step); }
    }
    el.textContent = "0";
    window.requestAnimationFrame(step);
  }

  if (!("IntersectionObserver" in window) || reduce) {
    counters.forEach(function (el) { el.textContent = el.getAttribute("data-count"); });
  } else {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { runCounter(entry.target); cio.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- contact headline ---------- */
  var contactTitle = document.querySelector(".contact__title");
  if (contactTitle) {
    if (!("IntersectionObserver" in window) || reduce) { contactTitle.classList.add("in"); }
    else {
      var tio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("in"); tio.unobserve(e.target); }
        });
      }, { threshold: 0.35 });
      tio.observe(contactTitle);
    }
  }

  /* ---------- masthead + progress + parallax ---------- */
  var masthead = document.getElementById("masthead");
  var bar = document.getElementById("progressBar");
  var portrait = document.getElementById("portrait");
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var docH = document.documentElement.scrollHeight - window.innerHeight;

    if (masthead) { masthead.classList.toggle("is-scrolled", y > 24); }
    if (bar) {
      var p = docH > 0 ? Math.min(y / docH, 1) : 0;
      bar.style.transform = "scaleX(" + p + ")";
    }
    if (portrait && !reduce && window.innerWidth > 720) {
      var shift = Math.min(y, 900) * 0.055;
      portrait.style.transform = "translate3d(0," + shift.toFixed(2) + "px,0)";
    }
    ticking = false;
  }

  function requestScroll() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }
  window.addEventListener("scroll", requestScroll, { passive: true });
  window.addEventListener("resize", requestScroll);
  onScroll();

  /* ---------- active nav link ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));

  if (sections.length && navLinks.length && "IntersectionObserver" in window) {
    var nio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        var id = entry.target.getAttribute("id");
        navLinks.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    sections.forEach(function (s) { nio.observe(s); });
  }

  /* ---------- pointer glow in the hero ---------- */
  var glow = document.getElementById("heroGlow");
  var hero = document.querySelector(".hero");
  if (glow && hero && fine && !reduce) {
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      var x = ((e.clientX - r.left) / r.width) * 100;
      var y = ((e.clientY - r.top) / r.height) * 100;
      glow.style.setProperty("--mx", x + "%");
      glow.style.setProperty("--my", y + "%");
      glow.style.opacity = "1";
    }, { passive: true });
    hero.addEventListener("pointerleave", function () { glow.style.opacity = "0"; });
  }

  /* ---------- copy buttons ---------- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        resolve();
      } catch (err) { reject(err); }
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (btn) {
    var label = btn.textContent;
    btn.addEventListener("click", function () {
      copyText(btn.getAttribute("data-copy")).then(function () {
        btn.textContent = "Copied";
        btn.classList.add("is-done");
      }).catch(function () {
        btn.textContent = "Select it";
      });
      window.setTimeout(function () {
        btn.textContent = label;
        btn.classList.remove("is-done");
      }, 1800);
    });
  });

  /* ---------- year in the footer ---------- */
  var yearEl = document.querySelector("[data-year]");
  if (yearEl) { yearEl.textContent = String(new Date().getFullYear()); }
})();
