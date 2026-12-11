/* Nandhan S S — Portfolio interactions. No dependencies. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

  /* year */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* header + progress */
  var header = $(".site-header"), bar = $(".progress");
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.pageYOffset || root.scrollTop;
      if (header) header.classList.toggle("scrolled", y > 24);
      if (bar) {
        var h = root.scrollHeight - window.innerHeight;
        bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* menu overlay */
  var menuBtn = $(".menu-btn"), menu = $(".menu-overlay");
  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.querySelector(".label").textContent = open ? "Close" : "Menu";
    doc.body.style.overflow = open ? "hidden" : "";
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    if (open) { var first = $("a", menu); if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 60); }
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); menuBtn.focus(); } });
  }

  /* reveal on scroll */
  var revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else { revealEls.forEach(function (el) { el.classList.add("in"); }); }

  /* counters */
  var counters = $$("[data-count]");
  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10), suffix = el.getAttribute("data-suffix") || "";
    if (isNaN(target) || reduce) { el.textContent = target + suffix; return; }
    var start = null, dur = 1400;
    function step(t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * e) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { runCounter(en.target); cio.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* scroll spy (home nav + case-study sidebar) */
  function spy(links, getTarget) {
    if (!links.length || !("IntersectionObserver" in window)) return;
    var map = {};
    links.forEach(function (a) { var t = getTarget(a); if (t) map[t.id] = a; });
    var spyIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (l) { l.classList.remove("active"); });
          map[en.target.id].classList.add("active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { spyIo.observe(doc.getElementById(id)); });
  }
  spy($$(".nav-inline a"), function (a) { var h = a.getAttribute("href") || ""; return h.charAt(0) === "#" ? $(h) : (h.indexOf("#") > -1 ? $(h.slice(h.indexOf("#"))) : null); });
  spy($$(".cs-body aside a"), function (a) { return $(a.getAttribute("href")); });

  /* hero parallax */
  var hero = $(".hero");
  if (hero && finePointer && !reduce) {
    var ghost = $(".hero-ghost", hero), port = $(".hero-portrait", hero), tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    hero.addEventListener("pointerleave", function () { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
    var loop = function () {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      if (ghost) ghost.style.transform = "translate(calc(-50% + " + (cx * -34).toFixed(2) + "px)," + (cy * -18).toFixed(2) + "px)";
      if (port) port.style.transform = "translateX(-50%) translate3d(" + (cx * 12).toFixed(2) + "px," + (cy * 6).toFixed(2) + "px,0)";
      raf = (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) ? requestAnimationFrame(loop) : 0;
    };
  }

  /* project hover preview (desktop) */
  var preview = $(".proj-preview");
  if (preview && finePointer) {
    var arts = $$("svg[data-for]", preview), px = 0, py = 0, tpx = -999, tpy = -999, rot = 0, active = false, praf = 0;
    var ploop = function () {
      px += (tpx - px) * 0.14; py += (tpy - py) * 0.14;
      rot += (((tpx - px) * 0.06) - rot) * 0.2;
      rot = Math.max(-9, Math.min(9, rot));
      preview.style.transform = "translate3d(" + (px + 28).toFixed(1) + "px," + (py - 120).toFixed(1) + "px,0) rotate(" + (rot - 4).toFixed(2) + "deg)";
      praf = active || Math.abs(tpx - px) > 0.5 ? requestAnimationFrame(ploop) : 0;
    };
    $$(".proj").forEach(function (row) {
      row.addEventListener("pointerenter", function (e) {
        var id = row.getAttribute("data-art");
        arts.forEach(function (s) { s.style.display = s.getAttribute("data-for") === id ? "block" : "none"; });
        if (!active) { px = tpx = e.clientX; py = tpy = e.clientY; }
        active = true; preview.classList.add("show"); if (!praf) praf = requestAnimationFrame(ploop);
      });
      row.addEventListener("pointermove", function (e) { tpx = e.clientX; tpy = e.clientY; });
      row.addEventListener("pointerleave", function () { active = false; preview.classList.remove("show"); });
    });
  }

  /* certification filters */
  var filters = $$(".filter");
  if (filters.length) {
    filters.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-filter");
        filters.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
        $$(".cert").forEach(function (c) {
          var show = f === "all" || c.getAttribute("data-cat") === f;
          c.hidden = !show;
          if (show) { c.style.animation = "fadeUp .6s var(--ease) both"; setTimeout(function () { c.style.animation = ""; }, 700); }
        });
      });
    });
  }

  /* certificate lightbox */
  var lb = $(".lb");
  if (lb) {
    var img = $(".lb-stage img", lb), spin = $(".lb-spin", lb), tTitle = $(".lb-title b", lb), tSub = $(".lb-title span", lb),
        openA = $(".lb-open", lb), dlA = $(".lb-dl", lb), count = $(".lb-count", lb), closeB = $(".lb-close", lb),
        prevB = $(".lb-prev", lb), nextB = $(".lb-next", lb), err = $(".lb-err", lb);
    var items = [], idx = 0, lastFocus = null;
    function collect() { items = $$("[data-cert]").filter(function (el) { return !el.closest("[hidden]"); }); }
    function show(i) {
      if (!items.length) return;
      idx = (i + items.length) % items.length;
      var el = items[idx], src = el.getAttribute("data-cert");
      tTitle.textContent = el.getAttribute("data-title") || "Certificate";
      tSub.textContent = [el.getAttribute("data-issuer"), el.getAttribute("data-date")].filter(Boolean).join(" · ");
      openA.href = src; dlA.href = src; dlA.setAttribute("download", src.split("/").pop());
      count.textContent = (idx + 1) + " / " + items.length;
      var multi = items.length > 1; prevB.hidden = nextB.hidden = !multi;
      img.classList.remove("ready"); err.hidden = true; spin.hidden = false;
      var loader = new Image();
      loader.onload = function () { img.src = src; img.alt = (tTitle.textContent || "Certificate") + " — certificate"; spin.hidden = true; requestAnimationFrame(function () { img.classList.add("ready"); }); };
      loader.onerror = function () { spin.hidden = true; err.hidden = false; };
      loader.src = src;
    }
    function open(el) {
      collect(); var i = items.indexOf(el); if (i < 0) i = 0;
      lastFocus = doc.activeElement; lb.classList.add("open"); lb.setAttribute("aria-hidden", "false");
      doc.body.style.overflow = "hidden"; show(i); setTimeout(function () { closeB.focus({ preventScroll: true }); }, 50);
    }
    function close() {
      lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); doc.body.style.overflow = "";
      img.classList.remove("ready"); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    doc.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target.closest("[data-cert]") : null;
      if (t && !lb.contains(t)) { e.preventDefault(); open(t); }
    });
    closeB.addEventListener("click", close);
    prevB.addEventListener("click", function () { show(idx - 1); });
    nextB.addEventListener("click", function () { show(idx + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-stage")) close(); });
    doc.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(idx - 1);
      else if (e.key === "ArrowRight") show(idx + 1);
      else if (e.key === "Tab") {
        var f = $$("button:not([hidden]),a[href]", lb).filter(function (n) { return n.offsetParent !== null; });
        if (!f.length) return; var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    /* touch swipe */
    var sx = 0;
    lb.addEventListener("touchstart", function (e) { sx = e.changedTouches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 60 && items.length > 1) show(idx + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }
})();
