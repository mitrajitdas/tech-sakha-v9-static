/* Tech Sakha V9 — static copy. Vanilla JS, no framework.
   Behaviour ported from the V9 rebuild source (components/*.tsx). */
(function () {
  "use strict";
  var WA = "918457999887";
  function waLink(text) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function inr(n) { return n.toLocaleString("en-IN"); }
  function compactK(n) { return n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "K" : String(n); }
  var SLOTS = ["11:00 AM", "1:00 PM", "4:00 PM", "6:00 PM", "8:00 PM"];

  /* ---------- header: shadow + scroll progress + mobile menu ---------- */
  var header = $("#site-header");
  var progressBar = $("#scroll-progress");
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 24);
    if (progressBar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = (max > 0 ? Math.min(1, window.scrollY / max) * 100 : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();
  var menuBtn = $("#menu-btn"), mobileNav = $("#mobile-nav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      var open = mobileNav.classList.toggle("open");
      menuBtn.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    $$("a", mobileNav).forEach(function (a) {
      a.addEventListener("click", function () {
        mobileNav.classList.remove("open");
        menuBtn.classList.remove("open");
      });
    });
  }

  /* ---------- cursor glow (fine pointers only) ---------- */
  var glow = $("#cursor-glow");
  if (glow && window.matchMedia("(pointer: fine)").matches) {
    var raf = 0, gx = -600, gy = -600;
    window.addEventListener("pointermove", function (e) {
      gx = e.clientX; gy = e.clientY;
      if (!raf) raf = requestAnimationFrame(function () {
        raf = 0;
        glow.style.transform = "translate(" + (gx - 260) + "px," + (gy - 260) + "px)";
      });
    }, { passive: true });
  }

  /* ---------- hero pointer glow vars ---------- */
  var hero = $("#hero");
  if (hero && window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
      hero.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
    }, { passive: true });
  }

  /* ---------- jelly hero interactions (squash-and-stretch) ----------
     Driven with element.animate() on the individual `scale` / `rotate`
     properties, so the jelly composes with the existing CSS animations
     (wordRise entrance, chip bob, hover translateY) instead of fighting
     them. pointerdown covers taps (mobile) and clicks; mouseenter adds the
     hover wobble on desktop only. Never preventDefault: links still work. */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var JELLY_SQUISH = [
    { scale: "1 1" },
    { scale: "1.12 0.88", offset: 0.3 },
    { scale: "0.95 1.08", offset: 0.55 },
    { scale: "1.03 0.97", offset: 0.75 },
    { scale: "1 1" }
  ];
  var JELLY_WOBBLE = [
    { scale: "1 1", rotate: "0deg" },
    { scale: "1.15 0.85", rotate: "-2.5deg", offset: 0.35 },
    { scale: "0.93 1.08", rotate: "2deg", offset: 0.6 },
    { scale: "1.04 0.96", rotate: "-0.8deg", offset: 0.8 },
    { scale: "1 1", rotate: "0deg" }
  ];
  function jellyPlay(el, frames, duration) {
    if (!el || reduceMotion || !el.animate) return;
    var anims = el.getAnimations ? el.getAnimations() : [];
    for (var i = 0; i < anims.length; i++) {
      if (anims[i].id === "jelly") anims[i].cancel();
    }
    var a = el.animate(frames, { duration: duration, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" });
    a.id = "jelly";
  }
  function bindJelly(el, frames, duration) {
    if (!el) return;
    el.addEventListener("pointerdown", function () { jellyPlay(el, frames, duration); });
    /* hover wobble on desktop only — on touch, pointerdown already covers the tap */
    if (finePointer) el.addEventListener("mouseenter", function () { jellyPlay(el, frames, duration); });
  }
  /* 1. hero CTA buttons + floating WhatsApp button: full jelly squish, ~600ms */
  $$(".hero-ctas a").forEach(function (a) { bindJelly(a, JELLY_SQUISH, 600); });
  bindJelly($(".wa-float"), JELLY_SQUISH, 600);
  /* 3. headline words: quick jelly wobble on the hovered/tapped word only */
  $$(".hero h1 .word-rise").forEach(function (w) { bindJelly(w, JELLY_WOBBLE, 550); });
  /* 2. floating badges: gentle jelly wobble on hover/tap ... */
  var heroChips = $$(".hero-chip");
  heroChips.forEach(function (c) { bindJelly(c, JELLY_WOBBLE, 600); });
  /* ... plus a subtle magnetic drift toward the cursor (desktop only) */
  if (hero && finePointer && !reduceMotion) {
    hero.addEventListener("pointermove", function (e) {
      heroChips.forEach(function (c) {
        if (!c.offsetParent) return; /* chips are hidden below 1151px */
        var r = c.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var dx = e.clientX - cx, dy = e.clientY - cy;
        var d = Math.sqrt(dx * dx + dy * dy) || 1;
        var pull = Math.min(7, Math.max(0, 180 - d) / 180 * 7);
        if (pull <= 0.3) { c.style.translate = ""; return; }
        c.style.translate = ((dx / d) * pull).toFixed(1) + "px " + ((dy / d) * pull).toFixed(1) + "px";
      });
    }, { passive: true });
    hero.addEventListener("pointerleave", function () {
      heroChips.forEach(function (c) { c.style.translate = ""; });
    });
  }

  /* ---------- interactive dot field (V9 values) ---------- */
  var canvas = $("#dotfield");
  if (canvas) {
    (function () {
      var ctx = canvas.getContext("2d");
      if (!ctx) return;
      var parent = canvas.parentElement;
      var SPACING = 26, BASE_R = 1.3, RADIUS = 135;
      var DOT_RGB = "96, 58, 160", SWELL_RGB = "124, 58, 237";
      var LERP = 0.22, IDLE_MS = 2600;
      var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var w = 0, h = 0, cols = 0, rows = 0;
      function drawBase() {
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "rgba(" + DOT_RGB + ", 0.2)";
        for (var j = 0; j < rows; j++) {
          var y = j * SPACING;
          for (var i = 0; i < cols; i++) {
            ctx.beginPath(); ctx.arc(i * SPACING, y, BASE_R, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      function draw(p) {
        drawBase();
        if (!p) return;
        var R2 = RADIUS * RADIUS;
        for (var j = 0; j < rows; j++) {
          var y = j * SPACING, dy = y - p.y;
          if (dy > RADIUS || dy < -RADIUS) continue;
          for (var i = 0; i < cols; i++) {
            var x = i * SPACING, dx = x - p.x, d2 = dx * dx + dy * dy;
            if (d2 >= R2) continue;
            var f = 1 - Math.sqrt(d2) / RADIUS;
            var s = f * f * (3 - 2 * f);
            ctx.fillStyle = "rgba(" + SWELL_RGB + ", " + (0.2 + 0.3 * s).toFixed(3) + ")";
            ctx.beginPath(); ctx.arc(x, y, 1.25 + 1.7 * s, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      function resize() {
        var rect = parent.getBoundingClientRect();
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        w = Math.max(1, Math.round(rect.width));
        h = Math.max(1, Math.round(rect.height));
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        cols = Math.ceil(w / SPACING) + 1;
        rows = Math.ceil(h / SPACING) + 1;
        drawBase();
      }
      resize();
      if (reduced) return;
      var raf2 = 0, running = false, inView = true;
      var target = null, smooth = null, lastPointerAt = 0;
      var t0 = performance.now();
      function ambient(now) {
        return {
          x: w * (0.5 + 0.36 * Math.sin((now - t0) * 0.00023)),
          y: h * (0.5 + 0.34 * Math.sin((now - t0) * 0.00041 + 1.7))
        };
      }
      function step(now) {
        raf2 = 0;
        var goal = target;
        if (!goal && now - lastPointerAt > IDLE_MS) goal = ambient(now);
        if (goal) {
          if (!smooth) smooth = { x: goal.x, y: goal.y };
          else { smooth.x += (goal.x - smooth.x) * LERP; smooth.y += (goal.y - smooth.y) * LERP; }
        } else smooth = null;
        draw(smooth);
        if (inView) { raf2 = requestAnimationFrame(step); running = true; }
        else running = false;
      }
      function kick() { if (!running && inView) { running = true; raf2 = requestAnimationFrame(step); } }
      function onMove(e) {
        var r = canvas.getBoundingClientRect();
        target = { x: e.clientX - r.left, y: e.clientY - r.top };
        lastPointerAt = performance.now();
        kick();
      }
      parent.addEventListener("pointermove", onMove, { passive: true });
      parent.addEventListener("pointerdown", onMove, { passive: true });
      parent.addEventListener("pointerleave", function () { target = null; kick(); });
      new ResizeObserver(function () { resize(); kick(); }).observe(parent);
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; if (inView) kick(); }, { threshold: 0 }).observe(parent);
      kick();
    })();
  }

  /* ---------- count-up on scroll into view ---------- */
  $$("[data-countup]").forEach(function (el) {
    var to = parseFloat(el.getAttribute("data-countup")) || 0;
    var fmt = el.getAttribute("data-format") || "inr";
    var dur = parseInt(el.getAttribute("data-duration") || "1600", 10);
    var started = false;
    function render(v) {
      el.textContent = fmt === "k" ? compactK(v) : inr(v);
    }
    render(0);
    var obs = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting && !started) {
        started = true;
        var t0 = performance.now();
        (function tick(t) {
          var p = Math.min(1, (t - t0) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          render(Math.round(to * eased));
          if (p < 1) requestAnimationFrame(tick);
        })(t0);
        obs.disconnect();
      }
    }, { threshold: 0.4 });
    obs.observe(el);
  });

  /* ---------- scroll reveal ---------- */
  var revealEls = $$(".reveal");
  if (revealEls.length) {
    var robs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); robs.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { robs.observe(el); });
  }

  /* ---------- card deck (V9 exact: sticky 82 + i*11, scale 0.945, dim 0.9) ---------- */
  var decks = $$(".deck");
  if (decks.length) {
    var BASE_TOP = 82, PEEK = 11;
    function updateDecks() {
      decks.forEach(function (root) {
        var items = $$(".deck-item", root);
        var mobile = window.innerWidth <= 639;
        items.forEach(function (el, i) {
          var inner = el.firstElementChild;
          if (!inner) return;
          if (!mobile) { inner.style.transform = ""; inner.style.filter = ""; return; }
          var next = items[i + 1];
          if (!next) { inner.style.transform = ""; inner.style.filter = ""; return; }
          var stickyTop = BASE_TOP + i * PEEK;
          var p = Math.min(1, Math.max(0, 1 - (next.getBoundingClientRect().top - stickyTop) / el.offsetHeight));
          if (p > 0) {
            inner.style.transform = "scale(" + (1 - 0.055 * p).toFixed(3) + ")";
            inner.style.filter = "brightness(" + (1 - 0.1 * p).toFixed(3) + ")";
          } else { inner.style.transform = ""; inner.style.filter = ""; }
        });
      });
    }
    var deckRaf = 0;
    function onDeckScroll() { if (!deckRaf) deckRaf = requestAnimationFrame(function () { deckRaf = 0; updateDecks(); }); }
    updateDecks();
    window.addEventListener("scroll", onDeckScroll, { passive: true });
    window.addEventListener("resize", onDeckScroll);
  }

  /* ---------- differentiators: active card cycles every 1150ms ---------- */
  var diffCards = $$("#diff-deck .deck-item > *");
  if (diffCards.length) {
    var diffActive = 0;
    setInterval(function () {
      diffActive = (diffActive + 1) % diffCards.length;
      diffCards.forEach(function (c, i) { c.classList.toggle("active", i === diffActive); });
    }, 1150);
  }

  /* ---------- learn tabs: 18s auto-advance, rAF progress bar ---------- */
  var tabBar = $("#tab-bar");
  if (tabBar) {
    var CYCLE_MS = 18000;
    var tabs = $$(".tab-btn", tabBar);
    var thumb = $("#tab-thumb");
    var prog = $("#tab-progress-fill");
    var panels = $$("[data-tab-panel]");
    var active = 0, activeRef = 0, startT = performance.now();
    function showTab(i) {
      active = i; activeRef = i;
      tabs.forEach(function (t, j) { t.classList.toggle("active", j === i); });
      if (thumb) {
        thumb.style.left = "calc(" + (i * 100 / tabs.length) + "% + 6px)";
        thumb.style.width = "calc(" + (100 / tabs.length) + "% - 12px)";
      }
      panels.forEach(function (p, j) { p.hidden = j !== i; });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () {
        showTab(i);
        startT = performance.now();
      });
    });
    showTab(0);
    (function tick(now) {
      var elapsed = now - startT;
      var p = Math.min(1, elapsed / CYCLE_MS);
      if (prog) prog.style.width = (p * 100) + "%";
      if (elapsed >= CYCLE_MS) {
        showTab((activeRef + 1) % tabs.length);
        startT = now;
      }
      requestAnimationFrame(tick);
    })(performance.now());
  }

  /* ---------- how it works: scroll fill ---------- */
  var howTrack = $("#how-track");
  if (howTrack) {
    var howFill = $("#how-fill");
    var howItems = $$("[data-step]", howTrack);
    var howRaf = 0;
    function updateHow() {
      howRaf = 0;
      var rect = howTrack.getBoundingClientRect();
      var vh = window.innerHeight, triggerY = vh * 0.72;
      var crossed = Math.min(1, Math.max(0, (triggerY - rect.top) / rect.height));
      var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (howFill) howFill.style.height = "calc((100% - 32px) * " + (reduced ? 1 : crossed) + ")";
      var activeIdx = -1;
      howItems.forEach(function (el, i) {
        if (el.getBoundingClientRect().top <= triggerY) activeIdx = i;
      });
      if (reduced) activeIdx = howItems.length - 1;
      howItems.forEach(function (el, i) { el.classList.toggle("on", i <= activeIdx); });
    }
    function onHowScroll() { if (!howRaf) howRaf = requestAnimationFrame(updateHow); }
    updateHow();
    window.addEventListener("scroll", onHowScroll, { passive: true });
    window.addEventListener("resize", onHowScroll);
  }

  /* ---------- live demo: 6 steps, 3s auto-advance while visible ---------- */
  var demo = $("#demo");
  if (demo) {
    var DEMO_STEPS = 6, STEP_MS = 3000;
    var SCRIPT_LINES = [
      "Hook: Socho! Tumhare phone me wahi Claude Code…",
      "…jo laptop me chalta hai — aur wo bhi bilkul free!",
      "Step 1: Termux kholo, ye command daalo…"
    ];
    var demoActive = 0, demoPlaying = true, demoVisible = false, demoTimer = null;
    var demoBtns = $$(".demo-step", demo);
    var demoScreens = $$("[data-demo-screen]", demo);
    var demoPlayBtn = $("#demo-play-btn");
    var demoStepLbl = $("#demo-step-lbl");
    var demoSegs = $$("#demo-segs span");
    var demoCap = $("#demo-caption");
    var demoCapNum = $("#demo-cap-num");
    var demoTyped = $("#demo-typed");
    function renderDemo() {
      demoBtns.forEach(function (b, i) { b.classList.toggle("active", i === demoActive); });
      demoScreens.forEach(function (s, i) { s.hidden = i !== demoActive; });
      if (demoStepLbl) demoStepLbl.textContent = "STEP " + (demoActive + 1) + " / 6";
      demoSegs.forEach(function (s, i) { s.classList.toggle("on", i <= demoActive); });
      if (demoCap) demoCap.textContent = demoBtns[demoActive] ? demoBtns[demoActive].getAttribute("data-title") : "";
      if (demoCapNum) demoCapNum.textContent = (demoActive + 1) + " / 6";
      if (demoPlayBtn) {
        if (demoActive >= DEMO_STEPS - 1) demoPlayBtn.textContent = "Demo Dobara Chalao";
        else demoPlayBtn.textContent = demoPlaying ? "Demo Pause Karo" : "Demo Chalao";
      }
    }
    function scheduleDemo() {
      if (demoTimer) clearTimeout(demoTimer);
      if (!demoPlaying || !demoVisible || demoActive >= DEMO_STEPS - 1) return;
      demoTimer = setTimeout(function () { demoActive++; renderDemo(); typeScript(); scheduleDemo(); }, STEP_MS);
    }
    var typeIv = null;
    function typeScript() {
      if (typeIv) clearInterval(typeIv);
      if (demoActive !== 0 || !demoTyped) return;
      demoTyped.textContent = "";
      var line = 0, ch = 0;
      typeIv = setInterval(function () {
        var cur = SCRIPT_LINES[line] || "";
        if (ch < cur.length) {
          ch++;
          demoTyped.textContent = SCRIPT_LINES.slice(0, line).join("\n") + (line > 0 ? "\n" : "") + cur.slice(0, ch);
        } else if (line < SCRIPT_LINES.length - 1) { line++; ch = 0; }
      }, 36);
    }
    new IntersectionObserver(function (en) {
      demoVisible = en[0].isIntersecting;
      scheduleDemo();
    }, { threshold: 0.2 }).observe(demo);
    demoBtns.forEach(function (b, i) {
      b.addEventListener("click", function () { demoActive = i; demoPlaying = true; renderDemo(); typeScript(); scheduleDemo(); });
    });
    if (demoPlayBtn) demoPlayBtn.addEventListener("click", function () {
      if (demoActive >= DEMO_STEPS - 1) { demoActive = 0; demoPlaying = true; }
      else demoPlaying = !demoPlaying;
      renderDemo(); typeScript(); scheduleDemo();
    });
    renderDemo(); typeScript();
  }

  /* ---------- testimonials coverflow ---------- */
  var testi = $("#testi-viewport");
  if (testi) {
    var cards = $$(".coverflow-card", testi);
    var n = cards.length;
    var idx = 0, dragX = 0, dragging = false, dragStart = 0, lastInteract = Date.now();
    var isPhone = window.innerWidth <= 760;
    window.addEventListener("resize", function () { isPhone = window.innerWidth <= 760; renderTesti(); });
    var dotsWrap = $("#testi-dots");
    var dots = [];
    if (dotsWrap) {
      for (var di = 0; di < n; di++) {
        (function (i) {
          var d = document.createElement("button");
          d.type = "button";
          d.setAttribute("aria-label", "Testimonial " + (i + 1));
          d.addEventListener("click", function () { lastInteract = Date.now(); idx = i; renderTesti(); });
          dotsWrap.appendChild(d);
          dots.push(d);
        })(di);
      }
    }
    function offsetOf(i) {
      var d = i - idx;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      return d;
    }
    function renderTesti() {
      cards.forEach(function (card, i) {
        var off = offsetOf(i), abs = Math.abs(off);
        if (abs > 2) { card.style.display = "none"; return; }
        card.style.display = "";
        var sideTx = off * (isPhone ? 44 : 58);
        var transform = off === 0
          ? "translateX(" + (dragging ? dragX : 0) + "px) scale(1)"
          : "translateX(" + sideTx + "%) scale(" + (abs === 1 ? 0.84 : 0.7) + ") rotateY(" + (off > 0 ? -14 : 14) + "deg)";
        card.style.transform = transform;
        card.style.filter = "blur(" + (off === 0 ? 0 : abs === 1 ? 2.5 : 5) + "px)";
        card.style.opacity = off === 0 ? "1" : abs === 1 ? "0.85" : "0.45";
        card.style.zIndex = 10 - abs;
        card.style.transition = dragging ? "none" : "";
        card.setAttribute("aria-hidden", off !== 0 ? "true" : "false");
      });
      dots.forEach(function (d, i) { d.classList.toggle("on", i === idx); });
    }
    function go(dir) { lastInteract = Date.now(); idx = (idx + dir + n) % n; renderTesti(); }
    var prevBtn = $("#testi-prev"), nextBtn = $("#testi-next");
    if (prevBtn) prevBtn.addEventListener("click", function () { go(-1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { go(1); });
    setInterval(function () {
      if (Date.now() - lastInteract >= 9000) { idx = (idx + 1) % n; renderTesti(); }
    }, 5200);
    testi.addEventListener("pointerdown", function (e) {
      if (e.target.closest("button, a")) return;
      dragStart = e.clientX; dragging = true;
      try { testi.setPointerCapture(e.pointerId); } catch (err) {}
    });
    testi.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      dragX = e.clientX - dragStart;
      renderTesti();
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      if (dragX > 48) go(-1);
      else if (dragX < -48) go(1);
      dragX = 0; renderTesti();
    }
    testi.addEventListener("pointerup", endDrag);
    testi.addEventListener("pointercancel", endDrag);
    renderTesti();
  }

  /* ---------- FAQ: hover-open (desktop) + click pin ---------- */
  $$(".faq-item").forEach(function (item) {
    var btn = $(".faq-q", item);
    var ans = $(".faq-a", item);
    if (!btn || !ans) return;
    function setOpen(open) {
      item.classList.toggle("open", open);
      ans.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
      ans.style.maxHeight = open ? (ans.scrollHeight + 8) + "px" : "0px";
    }
    item.addEventListener("mouseenter", function () { setOpen(true); });
    item.addEventListener("mouseleave", function () {
      if (item.getAttribute("data-pinned") !== "1") setOpen(false);
    });
    btn.addEventListener("click", function () {
      var pinned = item.getAttribute("data-pinned") === "1";
      if (pinned) { item.setAttribute("data-pinned", "0"); setOpen(false); }
      else { item.setAttribute("data-pinned", "1"); setOpen(true); }
    });
  });

  /* ---------- toast ---------- */
  var toastTimer = null;
  function showToast(msg) {
    var t = $("#toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status");
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = "block";
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.style.display = "none"; }, 2200);
  }
  window.__tsToast = showToast;

  /* ---------- date helpers ---------- */
  function nextDates(count, fromOffset) {
    var out = [], now = new Date();
    for (var i = 0; i < count; i++) {
      var d = new Date(now);
      d.setDate(now.getDate() + fromOffset + i);
      var iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      var idx = fromOffset + i;
      var label = idx === 0 ? "Aaj" : idx === 1 ? "Kal" : d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
      out.push({
        iso: iso, label: label,
        weekday: d.toLocaleDateString("en-IN", { weekday: "short" }),
        dayNum: String(d.getDate()),
        month: d.toLocaleDateString("en-IN", { month: "short" })
      });
    }
    return out;
  }
  function prettyDate(iso) {
    var d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  }

  /* ---------- booking form (static: opens WhatsApp, no server) ---------- */
  var bookForm = $("#booking-form");
  if (bookForm) {
    var SESSION_PRICE = 1999;
    var dates = nextDates(14, 1);
    var dateGrid = $("#book-dates");
    var slotRow = $("#book-slots");
    var nameInput = $("#book-name"), phoneInput = $("#book-phone"), noteInput = $("#book-note");
    var errEl = $("#book-error"), summaryEl = $("#book-summary");
    var selDate = null, selSlot = null;
    var stepChips = $$(".step-chip", bookForm);
    function renderBook() {
      var digits = (phoneInput.value || "").replace(/\D/g, "");
      var detailsDone = nameInput.value.trim().length >= 2 && digits.length >= 10 && digits.length <= 15;
      stepChips[0].classList.toggle("done", !!selDate);
      stepChips[1].classList.toggle("done", !!selSlot);
      stepChips[2].classList.toggle("done", detailsDone);
      if (selDate || selSlot) {
        summaryEl.hidden = false;
        summaryEl.textContent = "📅 " + (selDate ? prettyDate(selDate) : "date chuno") + " · 🕐 " + (selSlot || "slot chuno") + " · 30–45 min Live Session · ₹" + inr(SESSION_PRICE);
      } else summaryEl.hidden = true;
    }
    dates.forEach(function (d) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "date-btn";
      b.innerHTML = '<span class="wd">' + d.weekday + '</span><span class="dn">' + d.dayNum + '</span><span class="mo">' + d.month + "</span>";
      b.addEventListener("click", function () {
        selDate = d.iso;
        $$(".date-btn", dateGrid).forEach(function (x) { x.classList.remove("sel"); });
        b.classList.add("sel");
        renderBook();
      });
      dateGrid.appendChild(b);
    });
    SLOTS.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "slot-btn"; b.textContent = s;
      b.addEventListener("click", function () {
        selSlot = s;
        $$(".slot-btn", slotRow).forEach(function (x) { x.classList.remove("sel"); });
        b.classList.add("sel");
        renderBook();
      });
      slotRow.appendChild(b);
    });
    [nameInput, phoneInput].forEach(function (el) { el.addEventListener("input", renderBook); });
    var quickBtn = $("#book-quick");
    if (quickBtn) quickBtn.addEventListener("click", function () {
      if (dates.length) {
        selDate = dates[0].iso;
        var first = $(".date-btn", dateGrid);
        if (first) first.classList.add("sel");
      }
      selSlot = SLOTS[0];
      var firstSlot = $(".slot-btn", slotRow);
      if (firstSlot) firstSlot.classList.add("sel");
      errEl.hidden = true;
      renderBook();
      if (nameInput) setTimeout(function () { nameInput.focus(); }, 80);
      bookForm.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    var submitBtn = $("#book-submit");
    if (submitBtn) submitBtn.addEventListener("click", function () {
      errEl.hidden = true;
      var name = nameInput.value.trim();
      var digits = (phoneInput.value || "").replace(/\D/g, "");
      if (!selDate) { errEl.textContent = "Pehle ek date chuno."; errEl.hidden = false; return; }
      if (!selSlot) { errEl.textContent = "Pehle ek time slot chuno."; errEl.hidden = false; return; }
      if (name.length < 2) { errEl.textContent = "Apna naam likho."; errEl.hidden = false; return; }
      if (digits.length < 10 || digits.length > 15) { errEl.textContent = "Sahi WhatsApp number likho (10 digit)."; errEl.hidden = false; return; }
      var firstName = name.split(/\s+/)[0] || "Dost";
      var waText = "Hi Tech Sakha! Maine 1-on-1 Session book ki hai.\nName: " + name + "\nDate: " + prettyDate(selDate) + "\nSlot: " + selSlot + "\nPhone: " + phoneInput.value + (noteInput.value.trim() ? "\nNote: " + noteInput.value.trim() : "");
      showBookingSuccess(firstName, selDate, selSlot, waText);
    });
    function showBookingSuccess(firstName, date, slot, waText) {
      var ov = document.createElement("div");
      ov.className = "overlay-dim";
      ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
      var colors = ["#7c3aed", "#a855f7", "#d946ef", "#1faa55", "#fbbf24"];
      var confetti = "";
      for (var i = 0; i < 42; i++) {
        confetti += '<span class="confetti-piece" style="left:' + ((i * 29) % 100) + "%;width:" + (6 + ((i * 5) % 7)) + "px;height:" + ((6 + ((i * 5) % 7)) * (i % 3 === 0 ? 1 : 0.5)) + "px;background:" + colors[i % colors.length] + ";border-radius:" + (i % 3 === 0 ? "50%" : "2px") + ";animation-delay:" + (((i * 7) % 10) / 20) + 's"></span>';
      }
      ov.innerHTML =
        '<div class="modal anim-pop"><div class="confetti-wrap">' + confetti + '</div>' +
        '<div class="success-check ring-pulse"><svg class="check-draw" width="48" height="48" viewBox="0 0 52 52" aria-hidden="true"><path fill="none" stroke="#1faa55" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M14 27l8 8 16-18"/></svg></div>' +
        "<h3>Booking Successful! 🎉</h3>" +
        "<p>" + firstName + ", tumhara slot lock ho gaya hai.</p>" +
        '<div class="detail-box"><p>📅 ' + prettyDate(date) + "</p><p>🕐 " + slot + " · 1-on-1 Live Session (₹1,999)</p></div>" +
        "<p>Ab ek tap me apni booking details WhatsApp pe bhej do — payment aur session ki details wahi confirm hongi.</p>" +
        '<a class="wa-send" href="' + waLink(waText) + '" target="_blank" rel="noopener noreferrer">WhatsApp Pe Details Bhejo →</a>' +
        '<button class="done-btn" type="button">Done</button></div>';
      document.body.appendChild(ov);
      document.body.style.overflow = "hidden";
      function close() { document.body.style.overflow = ""; ov.remove(); }
      $(".done-btn", ov).addEventListener("click", close);
      ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    }
    renderBook();
  }

  /* ---------- free call modal (static: opens WhatsApp, no server) ---------- */
  var FC_TOPICS_BASE = [
    "1-on-1 AI Video Editing Session",
    "Apna Package (Live Price Builder)",
    "Kuch Aur — General Baat"
  ];
  var fcOverlay = null;
  function openFreeCall(topic) {
    closeFreeCall();
    var topics = window.__tsServiceTopics ? window.__tsServiceTopics.concat(FC_TOPICS_BASE) : FC_TOPICS_BASE;
    var dates = nextDates(7, 0);
    var ov = document.createElement("div");
    ov.className = "overlay-dim";
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-label", "Free Call book karo");
    var opts = topics.map(function (t) {
      return '<option value="' + t.replace(/"/g, "&quot;") + '"' + (topic === t ? " selected" : "") + ">" + t + "</option>";
    }).join("");
    var dateBtns = dates.map(function (d, i) {
      return '<button type="button" class="fc-date" data-iso="' + d.iso + '"><span class="d1">' + d.label + '</span><span class="d2">' + d.weekday + "</span></button>";
    }).join("");
    var slotBtns = SLOTS.map(function (s) {
      return '<button type="button" class="slot-btn" data-slot="' + s + '">' + s + "</button>";
    }).join("");
    ov.innerHTML =
      '<div class="modal wide fc-modal anim-modal">' +
      '<div class="fc-head"><div><h3>📞 Free Call Book Karo</h3>' +
      '<p class="fc-sub">15-minute ki free call — koi charge nahi. Apni details bharo, main tumhare chune hue time pe khud call karunga.</p></div>' +
      '<button type="button" class="popup-close" aria-label="Band karo" data-fc-close>✕</button></div>' +
      '<label class="field">Tumhara Naam<input type="text" placeholder="Jaise — Rahul Sharma" data-fc-name></label>' +
      '<label class="field">Phone Number (call isi pe aayega)<input type="tel" inputmode="tel" placeholder="10-digit mobile number" data-fc-phone></label>' +
      '<label class="field">Kis Cheez Ke Liye Call Chahiye?<select data-fc-topic>' + opts + "</select></label>" +
      '<p class="field" style="margin-bottom:0">Kab Free Ho? — Din Chuno</p><div class="fc-dates">' + dateBtns + "</div>" +
      '<p class="field" style="margin-bottom:0">Time Slot Chuno</p><div class="slot-row">' + slotBtns + "</div>" +
      '<label class="field">Kuch Aur Batana Hai? (optional)<textarea rows="2" placeholder="Jaise: Main faceless channel ke liye seekhna chahta hoon" data-fc-msg></textarea></label>' +
      '<p class="form-error" data-fc-error hidden></p>' +
      '<button type="button" class="grad-btn" style="margin-top:24px;width:100%;border-radius:999px;padding:14px 20px;font-size:14px;font-weight:700" data-fc-submit>Free Call Confirm Karo →</button>' +
      '<p class="book-note">Details sirf call ke liye use hongi — koi spam nahi.</p>' +
      "</div>";
    document.body.appendChild(ov);
    document.body.style.overflow = "hidden";
    fcOverlay = ov;
    var selDate = null, selSlot = null;
    function close() { closeFreeCall(); }
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    $("[data-fc-close]", ov).addEventListener("click", close);
    document.addEventListener("keydown", fcKey);
    function fcKey(e) { if (e.key === "Escape") close(); }
    ov._fcKey = fcKey;
    $$(".fc-date", ov).forEach(function (b) {
      b.addEventListener("click", function () {
        selDate = b.getAttribute("data-iso");
        $$(".fc-date", ov).forEach(function (x) { x.classList.remove("sel"); });
        b.classList.add("sel");
      });
    });
    $$(".slot-btn", ov).forEach(function (b) {
      b.addEventListener("click", function () {
        selSlot = b.getAttribute("data-slot");
        $$(".slot-btn", ov).forEach(function (x) { x.classList.remove("sel"); });
        b.classList.add("sel");
      });
    });
    $("[data-fc-submit]", ov).addEventListener("click", function () {
      var err = $("[data-fc-error]", ov);
      var name = $("[data-fc-name]", ov).value.trim();
      var phone = $("[data-fc-phone]", ov).value;
      var digits = phone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
      var topicVal = $("[data-fc-topic]", ov).value;
      var msg = $("[data-fc-msg]", ov).value.trim();
      err.hidden = true;
      if (name.length < 2) { err.textContent = "Apna naam likho."; err.hidden = false; return; }
      if (digits.length !== 10) { err.textContent = "Sahi phone number likho (10 digit)."; err.hidden = false; return; }
      if (!selDate) { err.textContent = "Ek din chuno — kab free ho?"; err.hidden = false; return; }
      if (!selSlot) { err.textContent = "Ek time slot chuno."; err.hidden = false; return; }
      var firstName = name.split(/\s+/)[0] || "Dost";
      var waText = "Hi Tech Sakha! Free Call book karni hai.\nName: " + name + "\nTopic: " + topicVal + "\nDate: " + prettyDate(selDate) + "\nTime: " + selSlot + "\nPhone: " + phone + (msg ? "\nNote: " + msg : "");
      var box = $(".fc-modal", ov);
      box.innerHTML =
        '<div class="fc-done"><div class="ok ring-pulse">✓</div>' +
        "<h3>✅ Free Call Book Ho Gaya!</h3>" +
        "<p>" + firstName + ", tumhari details mil gayi hain. Main tumhe " + prettyDate(selDate) + " · " + selSlot + " pe call karunga — " + topicVal + " ke baare me.</p>" +
        "<p>Jaldi hai? Ek tap me apni details WhatsApp pe bhi bhej do — wahan se turant baat shuru ho jayegi.</p>" +
        '<a class="wa-send" href="' + waLink(waText) + '" target="_blank" rel="noopener noreferrer">WhatsApp Pe Bhi Bhej Do →</a>' +
        '<button class="done-btn" type="button">Done</button></div>';
      $(".done-btn", box).addEventListener("click", close);
    });
  }
  function closeFreeCall() {
    if (fcOverlay) {
      if (fcOverlay._fcKey) document.removeEventListener("keydown", fcOverlay._fcKey);
      fcOverlay.remove();
      fcOverlay = null;
      document.body.style.overflow = "";
    }
  }
  window.openFreeCall = openFreeCall;
  $$("[data-free-call]").forEach(function (el) {
    el.addEventListener("click", function () { openFreeCall(el.getAttribute("data-free-call") || undefined); });
  });

  /* ---------- exit popup: once, at 45s or 65% scroll, only after >=12s ---------- */
  var exitShown = false, exitStart = Date.now();
  function maybeExit() {
    if (exitShown) return;
    if (Date.now() - exitStart < 12000) return;
    exitShown = true;
    var ov = document.createElement("div");
    ov.className = "overlay-dim"; ov.style.zIndex = "95";
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML =
      '<div class="modal exit-modal anim-pop" style="animation-duration:0.6s">' +
      '<p class="hand">Abhi bhi soch rahe ho?</p>' +
      "<p>Slots limited hain — apni date aaj hi lock karo, ya WhatsApp pe seedha baat karo.</p>" +
      '<a class="grad-btn" href="index.html#book">Slot Book Karo</a>' +
      '<a class="ghost-btn" href="https://wa.me/918457999887" target="_blank" rel="noopener noreferrer">WhatsApp Karo</a>' +
      '<button class="later" type="button">Abhi nahi</button></div>';
    document.body.appendChild(ov);
    function close() { ov.remove(); }
    $(".later", ov).addEventListener("click", close);
    $('a[href="index.html#book"]', ov).addEventListener("click", close);
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
  }
  setTimeout(maybeExit, 45000);
  window.addEventListener("scroll", function () {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (max > 0 && window.scrollY / max >= 0.65) maybeExit();
  }, { passive: true });

  /* ---------- prompts page ---------- */
  var promptGrid = $("#prompt-grid");
  if (promptGrid && window.__tsPrompts) {
    var PROMPT_CATS = ["Sab", "Script", "Visuals", "Voiceover", "Captions", "Growth"];
    var pTier = "free", pCat = "Sab", pQuery = "";
    var tierBtns = $$("#tier-toggle button");
    var searchInput = $("#prompt-search");
    var catRow = $("#prompt-cats");
    var emptyEl = $("#prompt-empty");
    PROMPT_CATS.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "cat-pill" + (c === "Sab" ? " active" : ""); b.textContent = c;
      b.addEventListener("click", function () {
        pCat = c;
        $$(".cat-pill", catRow).forEach(function (x) { x.classList.toggle("active", x === b); });
        renderPrompts();
      });
      catRow.appendChild(b);
    });
    tierBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        pTier = b.getAttribute("data-tier");
        tierBtns.forEach(function (x) { x.classList.toggle("active", x === b); });
        renderPrompts();
      });
    });
    if (searchInput) searchInput.addEventListener("input", function () { pQuery = searchInput.value; renderPrompts(); });
    function copyText(text, done) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
      } else { fallbackCopy(text); done(); }
      function fallbackCopy(t) {
        var ta = document.createElement("textarea");
        ta.value = t; document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta);
      }
    }
    function downloadTxt(p) {
      var slug = p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      var blob = new Blob(["TECH SAKHA — " + p.title + " (Free Prompt)\n\n" + p.body + "\n\n— Tech Sakha · Prompts"], { type: "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = "tech-sakha-prompt-" + slug + ".txt"; a.click();
      setTimeout(function () { URL.revokeObjectURL(url); }, 500);
    }
    function renderPrompts() {
      var q = pQuery.trim().toLowerCase();
      var list = window.__tsPrompts.filter(function (p) {
        return p.tier === pTier && (pCat === "Sab" || p.cat === pCat) &&
          (q === "" || p.title.toLowerCase().indexOf(q) >= 0 || p.forWhat.toLowerCase().indexOf(q) >= 0 || p.cat.toLowerCase().indexOf(q) >= 0);
      });
      promptGrid.innerHTML = "";
      emptyEl.hidden = list.length !== 0;
      list.forEach(function (p) {
        var card = document.createElement("article");
        card.className = "card card-warm prompt-hover prompt-card";
        var tierTag = p.tier === "free"
          ? '<span class="prompt-tier free">FREE</span>'
          : '<span class="prompt-tier paid">PREMIUM</span>';
        var body = "";
        if (p.tier === "free") {
          body = '<div class="prompt-body"><p></p></div>' +
            '<div class="prompt-actions"><button type="button" class="grad-bg" data-copy>Prompt Copy Karo</button>' +
            '<button type="button" class="dl-btn" data-dl>TXT File Lo</button></div>';
        } else {
          body = '<div class="prompt-lock"><p>🔒 ' + p.forWhat + "</p></div>" +
            '<div class="prompt-actions"><a class="grad-bg" target="_blank" rel="noopener noreferrer" href="' + waLink('Hi Tech Sakha! Mujhe Skill Pack (₹999 wala) lena hai — "' + p.title + '" prompt ke liye.') + '">Skill Pack — ₹999</a>' +
            '<a class="sess-btn" href="index.html#book">Session</a></div>';
        }
        card.innerHTML =
          '<div class="prompt-top"><span class="prompt-cat">' + p.cat + "</span>" + tierTag + "</div>" +
          "<h3>" + p.title + "</h3>" +
          '<p class="for">' + p.forWhat + "</p>" + body;
        if (p.tier === "free") {
          $(".prompt-body p", card).textContent = p.body;
          var copyBtn = $("[data-copy]", card);
          copyBtn.addEventListener("click", function () {
            copyText(p.body, function () {
              copyBtn.textContent = "Copy Ho Gaya ✓";
              showToast("Prompt copy ho gaya ✓");
              setTimeout(function () { copyBtn.textContent = "Prompt Copy Karo"; }, 2000);
            });
          });
          $("[data-dl]", card).addEventListener("click", function () { downloadTxt(p); });
        }
        promptGrid.appendChild(card);
      });
    }
    renderPrompts();
  }

  /* ---------- resources page ---------- */
  var resGrid = $("#res-grid");
  if (resGrid && window.__tsResources) {
    function ytId(url) {
      var m = url.match(/[?&]v=([^&]+)/) || url.match(/youtu\.be\/([^?&]+)/);
      return m ? m[1] : "";
    }
    function ytThumb(url) {
      var id = ytId(url);
      return id ? "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg" : "images/tech-sakha-logo.jpg";
    }
    function deviceLabel(d) {
      if (d === "phone") return "📱 Phone Tutorial";
      if (d === "laptop") return "💻 Laptop Tutorial";
      return null;
    }
    window.__tsResources.forEach(function (v) {
      var card = document.createElement("article");
      card.className = "card card-warm res-hover res-card";
      card.setAttribute("role", "button"); card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label", v.title + " — details dekho");
      var chip = deviceLabel(v.device);
      card.innerHTML =
        '<div class="res-thumb"><img src="' + ytThumb(v.watchUrl) + '" alt="' + v.title.replace(/"/g, "&quot;") + '" loading="lazy" onerror="this.onerror=null;this.src=\'images/tech-sakha-logo.jpg\'"><span class="res-play">▶</span></div>' +
        '<div class="res-body"><h3>' + v.title + "</h3>" +
        '<div class="res-chips">' +
        (v.badge ? '<span class="chip-views">' + v.badge + "</span>" : "") +
        (chip ? '<span class="chip-device">' + chip + "</span>" : "") +
        (v.items.length > 0 ? '<span class="chip-files">' + v.items.length + " FREE file" + (v.items.length > 1 ? "s" : "") + "</span>" : "") +
        '</div><span class="res-more">Details Aur Downloads →</span></div>';
      card.addEventListener("click", function () { openResource(v); });
      card.addEventListener("keydown", function (e) { if (e.key === "Enter") openResource(v); });
      resGrid.appendChild(card);
    });
    function openResource(v) {
      var ov = document.createElement("div");
      ov.className = "popup-backdrop";
      ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
      var chip = deviceLabel(v.device);
      var filesHtml;
      if (v.items.length === 0) {
        filesHtml = '<p class="res-nofiles">Is video ke saath abhi koi alag download file nahi hai — jo chahiye wo sab video me step-by-step dikhaya gaya hai.</p>';
      } else {
        filesHtml = '<ul class="res-files">' + v.items.map(function (it) {
          return '<li><div class="min-w-0"><b>' + it.name + "</b><small>" + it.desc + '</small><span class="free-tag">FREE</span></div>' +
            '<a class="grad-bg dl" href="#" data-file="' + it.file + '">Download</a></li>';
        }).join("") + "</ul>";
      }
      ov.innerHTML =
        '<div class="popup-panel anim-modal">' +
        '<div class="res-popup-top"><p>Video Details · Tech Sakha</p><button type="button" class="popup-close" aria-label="Band karo" data-close>✕</button></div>' +
        '<div class="res-popup-grid"><div class="res-popup-left">' +
        '<a class="thumb-link" href="' + v.watchUrl + '" target="_blank" rel="noopener noreferrer"><img src="' + ytThumb(v.watchUrl) + '" alt="' + v.title.replace(/"/g, "&quot;") + '" onerror="this.onerror=null;this.src=\'images/tech-sakha-logo.jpg\'"><span class="big-play">▶</span></a>' +
        '<div class="res-chips">' +
        (v.badge ? '<span class="chip-views">' + v.badge + "</span>" : "") +
        (chip ? '<span class="chip-device">' + chip + "</span>" : "") +
        '<span class="chip-device">YouTube · Tech Sakha</span></div>' +
        "<h3>" + v.title + "</h3>" +
        '<p class="desc">' + v.desc + "</p>" +
        '</div><div class="res-popup-right">' +
        '<div class="head"><h4>Is Video Ke Saath Kya Milega</h4><span>' + v.items.length + " file" + (v.items.length === 1 ? "" : "s") + "</span></div>" +
        "<p>Saari files bilkul free — koi payment nahi, seedha download.</p>" +
        filesHtml +
        '<div class="res-total"><span>Total</span><b>Bilkul FREE</b></div>' +
        '<a class="res-watch" href="' + v.watchUrl + '" target="_blank" rel="noopener noreferrer">▶ YouTube Pe Poori Video Dekho</a>' +
        '<button type="button" class="ghost-btn res-close-btn" data-close>Band Karo</button>' +
        "</div></div></div>";
      document.body.appendChild(ov);
      document.body.style.overflow = "hidden";
      function close() { document.body.style.overflow = ""; ov.remove(); document.removeEventListener("keydown", onKey); }
      function onKey(e) { if (e.key === "Escape") close(); }
      document.addEventListener("keydown", onKey);
      ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
      $$("[data-close]", ov).forEach(function (b) { b.addEventListener("click", close); });
      $$("[data-file]", ov).forEach(function (a) {
        a.addEventListener("click", function (e) {
          e.preventDefault();
          var file = a.getAttribute("data-file");
          var item = v.items.find(function (it) { return it.file === file; });
          if (!item) return;
          var blob = new Blob([item.content], { type: "text/plain;charset=utf-8" });
          var url = URL.createObjectURL(blob);
          var dl = document.createElement("a");
          dl.href = url; dl.download = file; dl.click();
          setTimeout(function () { URL.revokeObjectURL(url); }, 500);
          showToast("Download ho gaya ✓ — " + file);
        });
      });
    }
  }

  /* ---------- services category filter ---------- */
  var svcGrid = $("#svc-grid");
  var svcFilters = $("#svc-filters");
  if (svcGrid && svcFilters) {
    var svcCards = $$(".svc-card", svcGrid);
    $$("[data-filter]", svcFilters).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cat = btn.getAttribute("data-filter");
        $$("[data-filter]", svcFilters).forEach(function (x) {
          x.classList.toggle("active", x === btn);
          x.setAttribute("aria-selected", String(x === btn));
        });
        svcCards.forEach(function (card) {
          card.style.display = (cat === "all" || card.getAttribute("data-cat") === cat) ? "" : "none";
        });
      });
    });
  }

  /* ---------- price builder (services page) ---------- */
  var builder = $("#builder");
  if (builder) {
    var SITES = [
      { key: "landing", label: "Landing Page", price: 10000 },
      { key: "business", label: "Business Website", price: 19999 },
      { key: "premium", label: "Premium Website", price: 29999 }
    ];
    var STORES = [
      { key: "starter", label: "Starter Store", price: 24999 },
      { key: "growth", label: "Growth Store", price: 29999 }
    ];
    function fmt(n) { return "₹" + inr(n) + "+"; }
    var EMPTY = { site: "none", store: "none", reels: 0, yt: 0, monthlyVideo: false, posts: 0, thumbs: 0, logo: false, pack: false, campaign: false, adWeeks: 0 };
    var PRESETS = [
      { name: "Creator Pack", label: "₹7,697+", price: 7697, state: { site: "none", store: "none", reels: 4, yt: 1, monthlyVideo: false, posts: 4, thumbs: 1, logo: false, pack: false, campaign: false, adWeeks: 0 } },
      { name: "Business Pack", label: "₹25,498+", price: 25498, state: { site: "business", store: "none", reels: 0, yt: 0, monthlyVideo: false, posts: 8, thumbs: 0, logo: true, pack: false, campaign: true, adWeeks: 0 } },
      { name: "Store Pack", label: "₹32,899+", price: 32899, state: { site: "none", store: "growth", reels: 0, yt: 0, monthlyVideo: false, posts: 0, thumbs: 0, logo: false, pack: false, campaign: true, adWeeks: 2 } }
    ];
    var state = Object.assign({}, EMPTY);
    var preset = null;
    function calcTotal(s) {
      var site = SITES.find(function (x) { return x.key === s.site; });
      var store = STORES.find(function (x) { return x.key === s.store; });
      return (site ? site.price : 0) + (store ? store.price : 0) +
        s.reels * 800 + s.yt * 2999 + s.posts * 499 + s.thumbs * 499 +
        (s.logo ? 2999 : 0) + (s.pack ? 4999 : 0) + (s.campaign ? 500 : 0) + s.adWeeks * 1200;
    }
    var shownTotal = 0, prevPayable = 0;
    var totalAmt = $("#builder-total-amt"), totalAmtM = $("#builder-total-amt-m");
    var flyEl = $("#builder-fly");
    function animateTotal(to) {
      var from = shownTotal;
      var t0 = performance.now();
      if (from === to) { renderTotal(to); return; }
      (function tick(t) {
        var p = Math.min(1, (t - t0) / 450);
        var eased = 1 - Math.pow(1 - p, 3);
        renderTotal(Math.round(from + (to - from) * eased));
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }
    function renderTotal(v) {
      shownTotal = v;
      if (totalAmt) totalAmt.textContent = "₹" + inr(v) + "+";
      if (totalAmtM) totalAmtM.textContent = "₹" + inr(v) + "+";
    }
    function buildLines() {
      var lines = [];
      var site = SITES.find(function (x) { return x.key === state.site; });
      if (site) lines.push({ label: site.label, price: fmt(site.price) });
      var store = STORES.find(function (x) { return x.key === state.store; });
      if (store) lines.push({ label: store.label, price: fmt(store.price) });
      if (state.reels) lines.push({ label: state.reels + " Reel / Short Editing", price: fmt(state.reels * 800) });
      if (state.yt) lines.push({ label: state.yt + " YouTube Video Editing", price: fmt(state.yt * 2999) });
      if (state.monthlyVideo) lines.push({ label: "Monthly Video Pack", price: "Discuss Karke" });
      if (state.posts) lines.push({ label: state.posts + " Social Media Posts", price: fmt(state.posts * 499) });
      if (state.thumbs) lines.push({ label: state.thumbs + " YouTube Thumbnails", price: fmt(state.thumbs * 499) });
      if (state.logo) lines.push({ label: "Logo Design", price: fmt(2999) });
      if (state.pack) lines.push({ label: "Monthly Design Pack", price: fmt(4999) });
      if (state.campaign) lines.push({ label: "Only Campaign Setup", price: fmt(500) });
      if (state.adWeeks) lines.push({ label: "Ad Management — " + state.adWeeks + " week", price: fmt(state.adWeeks * 1200) });
      return lines;
    }
    var linesEl = $("#builder-lines"), emptyEl = $("#builder-empty");
    var progEl = $("#builder-prog"), statusEl = $("#builder-status");
    var waBtn = $("#builder-wa"), waBtnM = $("#builder-wa-m");
    function renderBuilder() {
      var total = calcTotal(state);
      var presetObj = preset ? PRESETS.find(function (x) { return x.name === preset; }) : null;
      var payable = presetObj ? presetObj.price : total;
      var diff = payable - prevPayable;
      prevPayable = payable;
      if (diff > 0 && flyEl) {
        flyEl.textContent = "+₹" + inr(diff);
        flyEl.hidden = false;
        flyEl.classList.remove("fly-up"); void flyEl.offsetWidth; flyEl.classList.add("fly-up");
        setTimeout(function () { flyEl.hidden = true; }, 1000);
      }
      animateTotal(payable);
      var lines = buildLines();
      var groupsTouched = [
        state.site !== "none", state.store !== "none",
        state.reels + state.yt > 0 || state.monthlyVideo,
        state.posts + state.thumbs > 0 || state.logo || state.pack,
        state.campaign || state.adWeeks > 0
      ];
      var progress = Math.round(groupsTouched.filter(Boolean).length / 5 * 100);
      var itemCount = (state.site !== "none" ? 1 : 0) + (state.store !== "none" ? 1 : 0) +
        state.reels + state.yt + (state.monthlyVideo ? 1 : 0) + state.posts + state.thumbs +
        (state.logo ? 1 : 0) + (state.pack ? 1 : 0) + (state.campaign ? 1 : 0) + state.adWeeks;
      if (progEl) progEl.style.width = progress + "%";
      if (statusEl) {
        statusEl.textContent = progress === 0
          ? "Package 0% ready hai — kuch add karo!"
          : progress < 100
            ? "Package " + progress + "% ready hai — " + itemCount + " items add ho gaye"
            : "Package 100% ready hai — bas WhatsApp pe bhej do!";
      }
      if (lines.length === 0) {
        emptyEl.hidden = false;
        linesEl.innerHTML = "";
      } else {
        emptyEl.hidden = true;
        var html = lines.map(function (l) {
          return '<li><span class="ln"><span class="tick">✓</span> ' + l.label + '</span><span class="pr">' + l.price + "</span></li>";
        }).join("");
        linesEl.innerHTML = html;
      }
      var waText = lines.length > 0
        ? "Hi Tech Sakha! Maine apna package banaya hai:\n\n" + lines.map(function (l) { return "• " + l.label + " — " + l.price; }).join("\n") +
          "\n\nEstimated Total: " + fmt(payable) + " (starting estimate)\n\nMujhe ye package chahiye, details batao."
        : "Hi Tech Sakha! Mujhe apna package banana hai, madad chahiye.";
      var href = waLink(waText);
      if (waBtn) waBtn.href = href;
      if (waBtnM) waBtnM.href = href;
      if (waBtn) waBtn.textContent = lines.length === 0 ? "WhatsApp Pe Package Ki Baat Karo" : "WhatsApp Pe Ye Package Bhejo";
      syncBuilderControls();
    }
    function set(k, v) { preset = null; state[k] = v; renderBuilder(); }
    function syncBuilderControls() {
      $$("[data-builder-site]").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-builder-site") === state.site); });
      $$("[data-builder-store]").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-builder-store") === state.store); });
      $$("[data-builder-stepper]").forEach(function (el) {
        var key = el.getAttribute("data-builder-stepper");
        $(".val", el).textContent = state[key];
        var minus = $(".minus", el), plus = $(".plus", el);
        var max = parseInt(el.getAttribute("data-max") || "12", 10);
        if (minus) minus.disabled = state[key] === 0;
        if (plus) plus.disabled = state[key] >= max;
      });
      $$("[data-builder-toggle]").forEach(function (b) {
        b.classList.toggle("on", !!state[b.getAttribute("data-builder-toggle")]);
        b.setAttribute("aria-checked", String(!!state[b.getAttribute("data-builder-toggle")]));
      });
      $$("[data-preset]").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-preset") === preset); });
    }
    $$("[data-builder-site]").forEach(function (b) {
      b.addEventListener("click", function () { set("site", b.getAttribute("data-builder-site")); });
    });
    $$("[data-builder-store]").forEach(function (b) {
      b.addEventListener("click", function () { set("store", b.getAttribute("data-builder-store")); });
    });
    $$("[data-builder-stepper]").forEach(function (el) {
      var key = el.getAttribute("data-builder-stepper");
      $(".minus", el).addEventListener("click", function () { set(key, Math.max(0, state[key] - 1)); });
      $(".plus", el).addEventListener("click", function () {
        var max = parseInt(el.getAttribute("data-max") || "12", 10);
        set(key, Math.min(max, state[key] + 1));
      });
    });
    $$("[data-builder-toggle]").forEach(function (b) {
      b.addEventListener("click", function () {
        var key = b.getAttribute("data-builder-toggle");
        set(key, !state[key]);
      });
    });
    $$("[data-preset]").forEach(function (b) {
      b.addEventListener("click", function () {
        var p = PRESETS.find(function (x) { return x.name === b.getAttribute("data-preset"); });
        if (!p) return;
        preset = p.name;
        state = Object.assign({}, EMPTY, p.state);
        renderBuilder();
      });
    });
    var clearBtn = $("#builder-clear");
    if (clearBtn) clearBtn.addEventListener("click", function () {
      preset = null; state = Object.assign({}, EMPTY); renderBuilder();
    });
    var callBtn = $("#builder-call");
    if (callBtn) callBtn.addEventListener("click", function () { openFreeCall("Apna Package (Live Price Builder)"); });
    renderBuilder();
  }
})();
