/* =========================================================
   Devi Ayu Rahma Syifa — Portfolio interactions
   ========================================================= */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const WA = "6289657402393";

  /* ---------------- Language (EN default, ID optional) ---------------- */
  const DICT = window.I18N_ID || {};
  const UI = window.I18N_UI;
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const urlLang = new URLSearchParams(location.search).get("lang");
  let lang = (urlLang === "id" || urlLang === "en") ? urlLang : (store.get("devi-lang") === "id" ? "id" : "en");
  const t = () => UI[lang];

  // Collect every visible text node once, remember its English original
  const textNodes = [];
  (function collect() {
    const skip = el => el.closest("script, style, svg, #heroTitle, .rotator, [data-no-i18n]");
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (!n.nodeValue.trim() || skip(n.parentElement)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    let n;
    while ((n = walker.nextNode())) {
      const raw = n.nodeValue;
      const key = raw.replace(/\s+/g, " ").trim();
      if (DICT[key] !== undefined) {
        textNodes.push({ n, en: raw, id: raw.replace(raw.trim(), DICT[key]) });
      }
    }
  })();
  const placeholders = $$("[placeholder]").map(el => ({ el, en: el.placeholder, id: DICT[el.placeholder] || el.placeholder }));

  function applyLang(l, animate) {
    lang = l;
    document.documentElement.lang = l;
    textNodes.forEach(o => { o.n.nodeValue = o[l]; });
    placeholders.forEach(o => { o.el.placeholder = o[l]; });
    document.title = t().title;
    const md = $('meta[name="description"]'); if (md) md.content = t().desc;
    buildHeroTitle();
    restartRotator();
    renderFinder(finderState.step, true);
    $$(".filter").forEach(b => b.classList.contains("is-active") && movePill(b));
    store.set("devi-lang", l);
    $$(".dock__code").forEach(c => (c.textContent = l === "en" ? "ID" : "EN"));
    if (typeof journeyLang === "function") journeyLang();
    if (animate && !reduce) {
      document.body.classList.remove("lang-switching");
      void document.body.offsetWidth;
      document.body.classList.add("lang-switching");
    }
  }
  $$(".js-lang").forEach(btn => btn.addEventListener("click", e => {
    const next = lang === "en" ? "id" : "en";
    applyLang(next, true);
    burst(e.clientX, e.clientY, 14);
    const u = new URL(location.href);
    if (next === "id") u.searchParams.set("lang", "id"); else u.searchParams.delete("lang");
    try { history.replaceState(null, "", u); } catch (_) {}
  }));

  /* ---------------- Hero title: letter-by-letter ---------------- */
  const heroTitle = $("#heroTitle");
  function buildHeroTitle() {
    const lines = t().heroLines;
    let i = 0;
    const split = txt => txt.split(" ").map(word =>
      `<span class="word" style="transition-delay:${(i++ * 0.09).toFixed(2)}s">${word}</span>`).join(" ");
    heroTitle.innerHTML = lines.map(l => `<span class="line">${split(l)}</span>`).join("");
  }

  /* ---------------- Typing rotator ---------------- */
  let rotTimer;
  function restartRotator() {
    clearTimeout(rotTimer);
    const el = $("#rotator");
    const words = t().rotator;
    if (reduce) { el.textContent = words[0]; return; }
    let w = 0, c = 0, del = false;
    (function tick() {
      const word = words[w];
      c += del ? -1 : 1;
      el.textContent = word.slice(0, c);
      let delay = del ? 35 : 75;
      if (!del && c === word.length) { del = true; delay = 1800; }
      else if (del && c === 0) { del = false; w = (w + 1) % words.length; delay = 350; }
      rotTimer = setTimeout(tick, delay);
    })();
  }

  /* ---------------- Loader ---------------- */
  function finishLoading() {
    const loader = $("#loader");
    if (!loader || loader.classList.contains("is-done")) return;
    loader.classList.add("is-done");
    setTimeout(() => document.body.classList.add("is-loaded"), 250);
    setTimeout(() => loader.remove(), 1400);
  }
  window.addEventListener("load", () => setTimeout(finishLoading, 900));
  setTimeout(finishLoading, 3500); // safety net

  /* ---------------- Custom cursor + sparkle trail ---------------- */
  if (finePointer && !reduce) {
    document.documentElement.classList.add("has-cursor");
    const cur = $("#cursor"), dot = $("#cursorDot");
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, lastSpark = 0;
    addEventListener("mousemove", e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
      const now = performance.now();
      if (now - lastSpark > 55) { lastSpark = now; spark(mx, my); }
    });
    (function loop() {
      cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18;
      cur.style.transform = `translate(${cx}px, ${cy}px)`;
      requestAnimationFrame(loop);
    })();
    const setState = (sel, cls) => {
      document.addEventListener("mouseover", e => { if (e.target.closest(sel)) cur.classList.add(cls); });
      document.addEventListener("mouseout", e => { if (e.target.closest(sel) && !e.relatedTarget?.closest?.(sel)) cur.classList.remove(cls); });
    };
    setState("a, button, .pick button, input, textarea", "is-hover");
    setState(".shot", "is-view");
    setState(".ba", "is-drag");
    addEventListener("click", e => burst(e.clientX, e.clientY, 7));
  }
  const SPARKS = ["✦", "✧", "✶", "★", "✿"];
  const SPARK_COLORS = ["#e6490f", "#f5a524", "#6b1d2d", "#e0607e", "#ffc65c"];
  function spark(x, y, tx, ty) {
    const s = document.createElement("span");
    s.className = "spark";
    s.textContent = SPARKS[(Math.random() * SPARKS.length) | 0];
    s.style.left = x + "px"; s.style.top = y + "px";
    s.style.color = SPARK_COLORS[(Math.random() * SPARK_COLORS.length) | 0];
    s.style.fontSize = 8 + Math.random() * 8 + "px";
    s.style.setProperty("--tx", (tx ?? (Math.random() * 30 - 15)) + "px");
    s.style.setProperty("--ty", (ty ?? (15 + Math.random() * 25)) + "px");
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 900);
  }
  function burst(x, y, n) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n, r = 30 + Math.random() * 30;
      spark(x, y, Math.cos(a) * r, Math.sin(a) * r);
    }
  }

  /* ---------------- Magnetic buttons + glow ---------------- */
  if (finePointer && !reduce) {
    $$(".magnetic").forEach(b => {
      b.addEventListener("mousemove", e => {
        const r = b.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        b.style.setProperty("--mx", x + "px"); b.style.setProperty("--my", y + "px");
        b.style.transform = `translate(${(x - r.width / 2) * 0.18}px, ${(y - r.height / 2) * 0.3}px)`;
      });
      b.addEventListener("mouseleave", () => { b.style.transform = ""; });
    });
  }

  /* ---------------- Nav: scroll state, hide/show, active link, progress ---------------- */
  const nav = $("#nav"), progress = $("#progress"), totop = $("#totop");
  let lastY = scrollY, ticking = false;
  function onScroll() {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    nav.classList.toggle("is-scrolled", y > 30);
    nav.classList.toggle("is-hidden", y > lastY && y > 500 && !nav.classList.contains("is-open"));
    totop.classList.toggle("is-visible", y > 900);
    const vel = Math.max(-12, Math.min(12, (y - lastY) * 0.25));
    document.documentElement.style.setProperty("--skew", (reduce ? 0 : -vel) + "deg");
    clearTimeout(onScroll.t); onScroll.t = setTimeout(() => document.documentElement.style.setProperty("--skew", "0deg"), 140);
    if (window.__journey) window.__journey(y, h, y - lastY);
    lastY = y;
    // process line
    const steps = $(".steps"), fill = $("#stepsFill");
    if (steps && fill) {
      const r = steps.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3)));
      fill.style.width = p * 100 + "%";
    }
    ticking = false;
  }
  addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();
  totop.addEventListener("click", () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));

  const links = $$(".nav__links a[href^='#']");
  const sectionObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) links.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach(s => sectionObs.observe(s));

  // mobile menu
  const toggle = $("#navToggle");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open);
    document.body.classList.toggle("no-scroll", open);
  });
  $$("#navLinks a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); document.body.classList.remove("no-scroll");
  }));

  /* ---------------- Reveal on scroll (with stagger) ---------------- */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add("is-in");
      revealObs.unobserve(en.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  // stagger siblings inside grids
  $$(".svc-grid, .add-grid, .tool-cats, .steps, .contact__cards, .about__pillars").forEach(g => {
    $$(".reveal", g).forEach((el, i) => el.style.setProperty("--d", i * 0.09 + "s"));
  });
  $$(".reveal").forEach(el => revealObs.observe(el));

  /* ---------------- Counters ---------------- */
  const countObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, end = +el.dataset.count;
      countObs.unobserve(el);
      if (reduce) { el.textContent = end; return; }
      const dur = 1600, t0 = performance.now();
      (function step(now) {
        const p = Math.min(1, (now - t0) / dur);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach(el => countObs.observe(el));

  /* ---------------- Hero portrait parallax ---------------- */
  const portrait = $("#portrait");
  if (portrait && finePointer && !reduce) {
    const hero = $(".hero");
    hero.addEventListener("mousemove", e => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      portrait.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
      $$("[data-depth]", portrait).forEach(c => {
        const d = +c.dataset.depth;
        c.style.transform = `translate(${x * d}px, ${y * d}px)`;
      });
    });
    hero.addEventListener("mouseleave", () => {
      portrait.style.transform = "";
      $$("[data-depth]", portrait).forEach(c => (c.style.transform = ""));
    });
    portrait.style.transition = "transform .4s cubic-bezier(.2,.8,.2,1)";
  }

  /* ---------------- 3D tilt service cards ---------------- */
  if (finePointer && !reduce) {
    $$(".tilt").forEach(card => {
      card.addEventListener("mousemove", e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--ry", (x - 0.5) * 14 + "deg");
        card.style.setProperty("--rx", (0.5 - y) * 14 + "deg");
        card.style.setProperty("--gx", x * 100 + "%");
        card.style.setProperty("--gy", y * 100 + "%");
      });
      card.addEventListener("mouseleave", () => { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });
    });
  }

  /* ---------------- Work filters ---------------- */
  const pill = $(".filter__pill");
  function movePill(btn) {
    pill.style.width = btn.offsetWidth + "px";
    pill.style.height = btn.offsetHeight + "px";
    pill.style.transform = `translate(${btn.offsetLeft}px, ${btn.offsetTop}px)`;
  }
  $$(".filter").forEach(btn => btn.addEventListener("click", () => {
    $$(".filter").forEach(b => b.classList.toggle("is-active", b === btn));
    movePill(btn);
    const f = btn.dataset.filter;
    $$(".case").forEach(c => {
      const show = f === "all" || c.dataset.cat.split(" ").includes(f);
      c.classList.toggle("is-hidden", !show);
      c.classList.remove("is-entering");
      if (show) { void c.offsetWidth; c.classList.add("is-entering"); c.classList.add("is-in"); }
    });
  }));
  addEventListener("resize", () => { const a = $(".filter.is-active"); if (a) movePill(a); });
  // make sure a case is visible when jumped to via a link
  $$('a[href^="#case-"]').forEach(a => a.addEventListener("click", () => {
    const target = $(a.getAttribute("href"));
    if (target && target.classList.contains("is-hidden")) $('.filter[data-filter="all"]').click();
  }));

  /* ---------------- Before / after slider ---------------- */
  const ba = $("#beforeAfter");
  if (ba) {
    const range = $(".ba__range", ba);
    const set = v => ba.style.setProperty("--pos", v + "%");
    range.addEventListener("input", () => set(range.value));
    // gentle hint animation the first time it's seen
    const baObs = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting || reduce) return;
      baObs.disconnect();
      let t0 = null;
      (function anim(ts) {
        t0 ??= ts;
        const p = (ts - t0) / 1600;
        if (p > 1 || range.dataset.touched) { set(range.value); return; }
        set(50 + Math.sin(p * Math.PI * 2) * 22);
        requestAnimationFrame(anim);
      })(performance.now());
    }, { threshold: 0.6 });
    baObs.observe(ba);
    range.addEventListener("pointerdown", () => (range.dataset.touched = 1));
  }

  /* ---------------- Lightbox ---------------- */
  const lb = $("#lightbox"), lbImg = $("img", lb), lbCap = $("figcaption", lb);
  let group = [], idx = 0;
  const LB_SAY = { en: ["Ta-da! Here it is", "Look at this one!", "I made this!", "Take a closer look"], id: ["Ta-da! Ini dia", "Lihat yang ini!", "Ini buatanku!", "Lihat lebih dekat"] };
  function presentLb(first) {
    if (!lb.querySelector(".lb-devi")) {
      const d = document.createElement("div");
      d.className = "lb-devi"; d.innerHTML = `<div class="lb-devi__say"></div>${chibi("pull", "happy")}`;
      lb.appendChild(d);
    }
    const d = $(".lb-devi", lb), fig = $("figure", lb);
    $("#tip")?.classList.remove("is-show");
    $(".lb-devi__say", d).textContent = LB_SAY[lang][(Math.random() * 4) | 0];
    if (reduce) return;
    fig.classList.remove("is-reveal"); d.classList.remove("is-pull"); void fig.offsetWidth;
    fig.classList.add("is-reveal"); d.classList.add("is-pull");
    setFace(d, "wow"); setTimeout(() => setFace(d, "happy"), 650);
  }
  function showLb(i) {
    idx = (i + group.length) % group.length;
    const fig = group[idx], img = $("img", fig);
    lbImg.src = img.src; lbImg.alt = img.alt;
    lbCap.textContent = $("figcaption", fig)?.textContent || "";
    $$(".lightbox__arrow", lb).forEach(a => (a.style.display = group.length > 1 ? "" : "none"));
  }
  $$(".shot").forEach(fig => fig.addEventListener("click", () => {
    group = $$(`.shot[data-lightbox="${fig.dataset.lightbox}"]`);
    showLb(group.indexOf(fig));
    lb.classList.add("is-open"); document.body.classList.add("no-scroll");
    presentLb(true);
    $(".lightbox__close", lb).focus();
  }));
  const closeLb = () => { lb.classList.remove("is-open"); document.body.classList.remove("no-scroll"); };
  $(".lightbox__close", lb).addEventListener("click", closeLb);
  $(".lightbox__arrow--prev", lb).addEventListener("click", e => { e.stopPropagation(); showLb(idx - 1); presentLb(); });
  $(".lightbox__arrow--next", lb).addEventListener("click", e => { e.stopPropagation(); showLb(idx + 1); presentLb(); });
  lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
  addEventListener("keydown", e => {
    if (!lb.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") { showLb(idx - 1); presentLb(); }
    if (e.key === "ArrowRight") { showLb(idx + 1); presentLb(); }
  });

  /* ---------------- Testimonials slider ---------------- */
  const ts = $("#tslider");
  if (ts) {
    const cards = $$(".tcard", ts), dots = $(".tslider__dots", ts);
    let cur = 0, auto;
    cards.forEach((_, i) => {
      const d = document.createElement("button");
      d.setAttribute("aria-label", "Testimonial " + (i + 1));
      d.addEventListener("click", () => { go(i); restart(); });
      dots.appendChild(d);
    });
    function go(i) {
      cur = (i + cards.length) % cards.length;
      cards.forEach((c, j) => c.classList.toggle("is-active", j === cur));
      $$("button", dots).forEach((d, j) => d.classList.toggle("is-active", j === cur));
    }
    const restart = () => { clearInterval(auto); if (!reduce) auto = setInterval(() => go(cur + 1), 7000); };
    $$(".tslider__btn", ts).forEach(b => b.addEventListener("click", () => { go(cur + +b.dataset.dir); restart(); }));
    let sx = null;
    ts.addEventListener("touchstart", e => (sx = e.touches[0].clientX), { passive: true });
    ts.addEventListener("touchend", e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); restart(); }
      sx = null;
    });
    ts.addEventListener("mouseenter", () => clearInterval(auto));
    ts.addEventListener("mouseleave", restart);
    go(0); restart();
  }

  /* ---------------- Service Finder quiz ---------------- */
  const stage = $("#finderStage"), fbar = $("#finderBar");
  const finderState = { step: 0, scores: {}, picks: [] };
  function renderFinder(step, silent) {
    if (!stage) return;
    const F = t().finder;
    finderState.step = step;
    if (step < F.q.length) {
      const q = F.q[step];
      fbar.style.width = (step / F.q.length) * 100 + "%";
      stage.innerHTML = `<div class="fq"${silent ? ' style="animation:none"' : ""}>
        <h3>${step + 1}/${F.q.length} · ${q.t}</h3>
        <div class="fq__opts">${q.o.map((o, i) => `<button class="fq__opt" data-i="${i}"><span>${ico(o.i)}</span><div><b>${o.b}</b><small>${o.s}</small></div></button>`).join("")}</div>
      </div>`;
      $$(".fq__opt", stage).forEach(b => b.addEventListener("click", e => {
        const o = q.o[+b.dataset.i];
        Object.entries(o.p).forEach(([k, v]) => (finderState.scores[k] = (finderState.scores[k] || 0) + v));
        finderState.picks[step] = o;
        burst(e.clientX, e.clientY, 10);
        renderFinder(step + 1);
      }));
    } else {
      fbar.style.width = "100%";
      const sc = finderState.scores;
      const lastPick = Object.keys(finderState.picks[F.q.length - 1]?.p || { strategy: 1 })[0];
      let best = lastPick, max = -1;
      Object.keys(sc).forEach(k => { if (sc[k] > max || (sc[k] === max && k === lastPick)) { max = sc[k]; best = k; } });
      finderState.result = best;
      const r = F.r[best];
      const wa = `https://wa.me/${WA}?text=${encodeURIComponent(F.waMsg + r.n)}`;
      stage.innerHTML = `<div class="fr"${silent ? ' style="animation:none"' : ""}>
        <div class="fr__icon">${ico(r.i)}</div>
        <div>
          <small>${F.resultKicker}</small>
          <h3>${r.n}</h3>
          <p>${r.d}</p>
          <div class="btn-row">
            <a href="${wa}" target="_blank" rel="noopener" class="btn btn--gold">${F.ask} ↗</a>
            <a href="${r.a}" class="btn btn--outline fr__case">${F.seeCase} →</a>
            <button class="btn btn--outline fr__restart">${F.restart}</button>
          </div>
        </div></div>`;
      $(".fr__restart", stage).addEventListener("click", () => {
        finderState.scores = {}; finderState.picks = [];
        renderFinder(0);
      });
      $(".fr__case", stage).addEventListener("click", () => {
        const target = $(r.a);
        if (target && target.classList.contains("is-hidden")) $('.filter[data-filter="all"]').click();
      });
      if (!silent) { const b = stage.getBoundingClientRect(); confetti(b.left + b.width / 2, b.top + 60); }
    }
  }
  // When switching language mid-quiz, keep the current step
  renderFinder(0, true);

  /* ---------------- Quick message form → WhatsApp ---------------- */
  const pick = $("#pick");
  $$("button", pick).forEach(b => b.addEventListener("click", () => b.classList.toggle("is-on")));
  $("#qform").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target, name = f.name.value.trim(), msg = f.msg.value.trim(), err = $("#qformErr");
    if (!name) {
      err.textContent = t().formNameErr;
      f.name.classList.remove("is-error"); void f.name.offsetWidth; f.name.classList.add("is-error");
      f.name.focus(); return;
    }
    err.textContent = "";
    const needs = $$("button.is-on", pick).map(b => b.textContent.trim());
    const text = `${t().waHello} ${name}.` +
      (needs.length ? `\n${t().waNeed} ${needs.join(", ")}.` : "") +
      (msg ? `\n\n${msg}` : "");
    const r = f.querySelector('[type="submit"]').getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top);
    toast(t().waSent);
    setTimeout(() => window.open(`https://wa.me/${WA}?text=${encodeURIComponent(text)}`, "_blank", "noopener"), 600);
  });

  /* ---------------- Copy email ---------------- */
  const toastEl = $("#toast");
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove("is-show"), 2200);
  }
  $("#copyEmail").addEventListener("click", async e => {
    const v = e.currentTarget.dataset.copy;
    try { await navigator.clipboard.writeText(v); }
    catch (_) {
      const ta = document.createElement("textarea"); ta.value = v; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (__) {} ta.remove();
    }
    toast(t().toastCopied);
    burst(e.clientX, e.clientY, 10);
  });

  /* ---------------- Confetti ---------------- */
  function confetti(x, y) {
    if (reduce) return;
    const colors = ["#6b1d2d", "#e6490f", "#f5a524", "#ffc65c", "#e1d4cf", "#e0607e"];
    for (let i = 0; i < 70; i++) {
      const c = document.createElement("span");
      c.className = "confetti";
      c.style.background = colors[i % colors.length];
      document.body.appendChild(c);
      const a = Math.random() * Math.PI * 2, v = 6 + Math.random() * 9;
      let vx = Math.cos(a) * v, vy = Math.sin(a) * v - 7, px = x, py = y, rot = Math.random() * 360, life = 0;
      (function fall() {
        life++; vy += 0.35; vx *= 0.985; px += vx; py += vy; rot += 12;
        c.style.transform = `translate(${px}px, ${py}px) rotate(${rot}deg)`;
        c.style.opacity = Math.max(0, 1 - life / 110);
        if (life < 110) requestAnimationFrame(fall); else c.remove();
      })();
    }
  }


  /* ---------------- Icons + chibi Devi (with expressions) ---------------- */
  function ico(n) { return `<svg class="ico"><use href="#i-${n}"/></svg>`; }
  function chibi(mode, face = "smile", prop = "") {
    return `<svg viewBox="0 0 100 140" class="chibi chibi--${mode}" data-face="${face}" data-prop="${prop || (mode === "sweep" ? "broom" : "")}" aria-hidden="true">
      <g class="c-legs">
        <g class="c-leg c-leg--l"><rect x="38" y="110" width="9" height="19" rx="4" fill="#231a1c"/><ellipse cx="42" cy="130" rx="7.5" ry="4" fill="#6b1d2d"/></g>
        <g class="c-leg c-leg--r"><rect x="53" y="110" width="9" height="19" rx="4" fill="#231a1c"/><ellipse cx="58" cy="130" rx="7.5" ry="4" fill="#6b1d2d"/></g>
      </g>
      <g class="c-body">
        <g class="c-arm c-arm--l"><path d="M32 92 Q23 102 26 112" stroke="#231a1c" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="26" cy="113" r="4.6" fill="#f3c9a8"/></g>
        <path d="M27 118 Q29 86 50 83 Q71 86 73 118 Z" fill="#231a1c"/>
        <path d="M44 85 L50 99 L56 85 Z" fill="#f6efe8"/>
        <path d="M50 99 L46 118 M50 99 L54 118" stroke="#3a2c2f" stroke-width="1"/>
        <g class="c-arm c-arm--r"><path d="M68 92 Q77 102 74 112" stroke="#231a1c" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="74" cy="113" r="4.6" fill="#f3c9a8"/></g>
        <path d="M17 60 Q15 20 50 16 Q85 20 83 60 Q83 84 66 93 L34 93 Q17 84 17 60Z" fill="#161113"/>
        <ellipse cx="50" cy="57" rx="22.5" ry="24" fill="#f3c9a8"/>
        <path d="M26 50 Q28 28 50 27 Q72 28 74 50 Q63 39 50 39 Q37 39 26 50Z" fill="#161113"/>
        <circle class="c-cheek" cx="35" cy="68" r="4" fill="#f08a9a" opacity=".65"/><circle class="c-cheek" cx="65" cy="68" r="4" fill="#f08a9a" opacity=".65"/>
        <g class="c-face c-face--smile">
          <g class="c-eyes"><ellipse cx="41" cy="58" rx="2.6" ry="3.2" fill="#2a1a1a"/><ellipse cx="59" cy="58" rx="2.6" ry="3.2" fill="#2a1a1a"/><circle cx="42" cy="57" r=".9" fill="#fff"/><circle cx="60" cy="57" r=".9" fill="#fff"/></g>
          <path d="M45 70 Q50 75 55 70" stroke="#9a3040" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        </g>
        <g class="c-face c-face--happy">
          <path d="M37.5 59.5 Q41 54.5 44.5 59.5 M55.5 59.5 Q59 54.5 62.5 59.5" stroke="#2a1a1a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <path d="M44 69 Q50 79 56 69 Z" fill="#9a3040"/><path d="M46.5 72.5 Q50 75 53.5 72.5" fill="#f08a9a"/>
        </g>
        <g class="c-face c-face--wow">
          <circle cx="41" cy="58" r="3.4" fill="#2a1a1a"/><circle cx="59" cy="58" r="3.4" fill="#2a1a1a"/><circle cx="42.2" cy="56.8" r="1.2" fill="#fff"/><circle cx="60.2" cy="56.8" r="1.2" fill="#fff"/>
          <ellipse cx="50" cy="72" rx="3" ry="3.8" fill="#9a3040"/>
        </g>
        <g class="c-face c-face--wink">
          <ellipse cx="41" cy="58" rx="2.6" ry="3.2" fill="#2a1a1a"/><circle cx="42" cy="57" r=".9" fill="#fff"/>
          <path d="M55.5 58.5 Q59 55 62.5 58.5" stroke="#2a1a1a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <path d="M44.5 69.5 Q50 76 55.5 69.5" stroke="#9a3040" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M51 72.6 Q53 76.5 55 72" fill="#f08a9a"/>
        </g>
        <g class="c-face c-face--sleepy">
          <path d="M37.5 58 Q41 60.5 44.5 58 M55.5 58 Q59 60.5 62.5 58" stroke="#2a1a1a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <ellipse cx="50" cy="71" rx="2.2" ry="2.6" fill="#9a3040"/>
        </g>
        <g fill="none" stroke="#5a4038" stroke-width="1.7"><circle cx="41" cy="58" r="7.4"/><circle cx="59" cy="58" r="7.4"/><path d="M48.4 58h3.2"/></g>
        <g class="c-prop c-prop--heart"><path d="M50 121 C37 112 35 103 41.5 99.5 C46 97.5 49 100 50 103 C51 100 54 97.5 58.5 99.5 C65 103 63 112 50 121Z" fill="#ff5c8a" stroke="#c2185b" stroke-width="1.2"/><circle cx="44" cy="104" r="2" fill="#fff" opacity=".7"/></g>
        <g class="c-prop c-prop--briefcase"><path d="M71 108v-3.5h10v3.5" stroke="#4a1220" stroke-width="2.6" fill="none"/><rect x="64" y="108" width="24" height="17" rx="3.5" fill="#6b1d2d"/><rect x="64" y="114" width="24" height="2.4" fill="#f5a524"/><rect x="74" y="112.5" width="4" height="5" rx="1" fill="#f5a524"/></g>
        <g class="c-prop c-prop--magnifier"><path d="M76 111 L84 101" stroke="#7a5230" stroke-width="3.6" stroke-linecap="round"/><circle cx="88" cy="96" r="8.5" fill="rgba(170,215,255,.6)" stroke="#f5a524" stroke-width="3"/><path d="M83.5 93.5 a5 5 0 0 1 5 -3" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>
        <g class="c-prop c-prop--laptop"><rect x="33" y="94" width="34" height="22" rx="2.5" fill="#3b3b44"/><rect x="35.5" y="96.5" width="29" height="17" rx="1" fill="#9fd8ff"/><path d="M39 101h13M39 105h20M39 109h9" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><circle cx="58" cy="109" r="2.2" fill="#ff5c8a"/><rect x="27" y="116" width="46" height="4.5" rx="2.2" fill="#5a5a66"/></g>
        <g class="c-prop c-prop--clipboard"><rect x="62" y="99" width="21" height="27" rx="3" fill="#c98a4b"/><rect x="64.5" y="103" width="16" height="20" rx="1" fill="#fffaf0"/><rect x="68.5" y="96.5" width="8" height="5" rx="1.6" fill="#8d8d96"/><path d="M66.5 108l2 2 3-4M66.5 116l2 2 3-4" stroke="#22c55e" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M73.5 108h5M73.5 116h5" stroke="#bbb" stroke-width="1.5" stroke-linecap="round"/></g>
        <g class="c-prop c-prop--wrench"><path d="M75 112 L87 98" stroke="#9aa0a6" stroke-width="4.2" stroke-linecap="round"/><path d="M84 92.5 a6 6 0 1 0 8.5 8.5 l-3.8 -0.8 -1.2 -3.8 z" fill="#b8bec4" stroke="#8a9096" stroke-width="1"/><circle cx="76" cy="111" r="1.4" fill="#6b1d2d"/></g>
        <g class="c-prop c-prop--star"><path d="M75 112 L84 101" stroke="#e6490f" stroke-width="2.6" stroke-linecap="round"/><path d="M87 86l3.2 6.4 7 1-5.1 5 1.2 7-6.3-3.3-6.3 3.3 1.2-7-5.1-5 7-1z" fill="#f5a524" stroke="#e6490f" stroke-width="1.2" stroke-linejoin="round"/><circle cx="85" cy="95" r="1.2" fill="#fff"/></g>
        <g class="c-prop c-prop--envelope"><rect x="61" y="103" width="27" height="18" rx="2.8" fill="#fff" stroke="#e6490f" stroke-width="1.6"/><path d="M61.8 104.5 L74.5 114 L87.2 104.5" stroke="#e6490f" stroke-width="1.6" fill="none" stroke-linejoin="round"/><path d="M74.5 109.5 c-1.6-2.2-4.6-1-3.4 1.4 l3.4 3.2 3.4-3.2 c1.2-2.4-1.8-3.6-3.4-1.4z" fill="#ff5c8a"/></g>
        <g class="c-prop c-prop--broom"><path d="M74 110 L95 134" stroke="#a0703c" stroke-width="3.6" stroke-linecap="round"/><path d="M89 127 L101 140 L106 131 L95 122 Z" fill="#f5c25c" stroke="#c98a2b" stroke-width="1.2" stroke-linejoin="round"/><path d="M94 131l6 5M96.5 127.5l6 5" stroke="#c98a2b" stroke-width="1"/><path d="M92 125.5 l6.5 -5" stroke="#e6490f" stroke-width="2.4"/></g>
        <g class="c-arm c-arm--up"><path d="M70 90 Q92 74 88 46" stroke="#231a1c" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="88" cy="42" r="5.2" fill="#f3c9a8"/></g>
      </g>
    </svg>`;
  }
  // head-only version for the hover helper
  function chibiHead(face = "smile") {
    return chibi("head", face).replace('viewBox="0 0 100 140"', 'viewBox="14 13 72 82"');
  }
  const setFace = (root, face) => { const s = root && root.querySelector(".chibi"); if (s) s.dataset.face = face; };
  let faceT;
  function flashFace(root, face, ms = 1200, back = "smile") {
    setFace(root, face); clearTimeout(root._ft); root._ft = setTimeout(() => setFace(root, back), ms);
  }
  $$("[data-chibi]").forEach(el => (el.innerHTML = chibi(el.dataset.chibi, el.dataset.chibi === "wave" ? "happy" : "smile")));

  /* ---------------- Scroll journey: mini Devi walks with you ---------------- */
  const JOURNEY = ["home", "about", "services", "finder", "work", "process", "tools", "testimonials", "contact"];
  const JSAY = {
    en: ["Hi! Scroll with me", "This is me!", "Here's what I do", "Let's find your match", "My favourite projects!", "How we'll work", "My toolbox", "Kind words!", "Let's talk!"],
    id: ["Hai! Scroll bareng aku", "Ini aku!", "Ini yang aku kerjakan", "Yuk cari yang cocok", "Proyek favoritku!", "Cara kita bekerja", "Kotak tools-ku", "Kata mereka!", "Yuk ngobrol!"]
  };
  const walker = $("#walker"), jFill = $("#journeyFill"), bubble = $("#walkerBubble");
  const JPROP = ["wave", "heart", "briefcase", "magnifier", "laptop", "clipboard", "wrench", "star", "envelope"];
  const blooms = JOURNEY.map((_, i) => {
    const f = document.createElement("span"); f.className = "bloom"; f.textContent = "✿";
    f.style.left = (i / (JOURNEY.length - 1)) * 100 + "%";
    $(".journey__track").appendChild(f); return f;
  });
  let dustT = 0;
  let walkT, bubbleT, lastSec = -1;
  function journeyLang() {}
  window.__journey = journeyUpdate;
  function say(text, ms = 1800) {
    bubble.textContent = text; bubble.classList.add("is-show");
    clearTimeout(bubbleT); bubbleT = setTimeout(() => bubble.classList.remove("is-show"), ms);
  }
  function journeyUpdate(y, h, dy) {
    const p = h > 0 ? Math.min(1, Math.max(0, y / h)) : 0;
    walker.style.left = p * 100 + "%";
    walker.classList.toggle("bubble-right", p > 0.6);
    jFill.style.width = p * 100 + "%";
    blooms.forEach((f, i) => f.classList.toggle("is-on", p >= i / (JOURNEY.length - 1) - 0.001));
    const now = performance.now();
    if (dy && now - dustT > 160 && !reduce) {
      dustT = now;
      const d = document.createElement("span"); d.className = "walk-dust";
      d.style.left = p * 100 + "%"; d.style.setProperty("--dx", (dy > 0 ? -16 : 16) + "px");
      $(".journey__track").appendChild(d); setTimeout(() => d.remove(), 700);
    }
    if (dy) {
      walker.classList.add("is-walking");
      walker.classList.toggle("is-left", dy < 0);
      clearTimeout(walkT); walkT = setTimeout(() => walker.classList.remove("is-walking"), 220);
    }
  }
  const secObs = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    const i = JOURNEY.indexOf(en.target.id);
    if (i === lastSec) return;
    lastSec = i;
    walker.classList.remove("is-jumping"); void walker.offsetWidth; walker.classList.add("is-jumping");
    flashFace(walker, i === JOURNEY.length - 1 ? "wink" : "happy", 1500);
    const ws = walker.querySelector(".chibi"); if (ws) ws.dataset.prop = JPROP[i] || "";
    say(JSAY[lang][i]);
  }), { rootMargin: "-40% 0px -45% 0px" });
  JOURNEY.forEach(id => { const s = document.getElementById(id); if (s) secObs.observe(s); });

  /* ---------------- Hover helper: tip bubble above mini Devi's head ---------------- */
  const TIPS = [
    [".js-theme", "Watch me switch the lights!", "Lihat aku nyalakan lampunya!"],
    [".js-lang", "Switch language: English / Bahasa Indonesia", "Ganti bahasa: English / Bahasa Indonesia"],
    ["a[href*='wa.me'], .fab", "Chat with me on WhatsApp", "Chat dengan aku via WhatsApp"],
    ["a[href^='mailto'], #copyEmail", "Send me an email anytime", "Kirim email kapan saja"],
    ["a[href*='instagram']", "My Instagram: tips & behind the scenes", "Instagram-ku: tips & di balik layar"],
    ["a[href*='linkedin']", "Let's connect on LinkedIn", "Yuk terhubung di LinkedIn"],
    ["a[download]", "Download my full PDF portfolio", "Unduh portofolio PDF lengkapku"],
    ["#shareBtn", "Share me with a friend who needs help", "Bagikan ke teman yang butuh bantuan"],
    [".shot", "Click and I'll open this for you!", "Klik, nanti aku bukakan!"],
    [".ba", "Drag to see the before & after", "Geser untuk lihat sebelum & sesudah"],
    [".case a.btn", "Opens the full sample in a new tab", "Membuka contoh lengkap di tab baru"],
    [".svc", "A main service — click for the case study", "Layanan utama — klik untuk studi kasus"],
    [".add", "Extra support I offer", "Dukungan tambahan dariku"],
    [".filter", "Filter my work by topic", "Saring portofolio berdasarkan topik"],
    [".fq__opt", "Pick the one that sounds like you", "Pilih yang paling sesuai"],
    [".fr .btn", "Your perfect match is ready!", "Layanan yang cocok sudah siap!"],
    [".sphere", "Drag to spin my toolbox", "Geser untuk memutar kotak tools-ku"],
    [".tool-cat", "Tools I use every day", "Tools yang kupakai setiap hari"],
    [".tcard", "Real words from people I worked with", "Kata asli dari rekan kerjaku"],
    [".tslider__btn, .tslider__dots", "See the next testimonial", "Lihat testimoni berikutnya"],
    [".hero__mini li", "My numbers so far", "Pencapaianku sejauh ini"],
    [".portrait", "Hi, that's me!", "Hai, itu aku!"],
    [".float-card", "A quick highlight about me", "Sorotan singkat tentangku"],
    [".pick button", "Choose what you need help with", "Pilih yang kamu butuhkan"],
    [".qform input, .qform textarea", "Type here, I'll read it!", "Ketik di sini, nanti aku baca!"],
    [".qform button[type=submit]", "Sends your message on WhatsApp", "Kirim pesanmu lewat WhatsApp"],
    [".nav__links a", "Jump to this section", "Lompat ke bagian ini"],
    [".brand", "Back to the top", "Kembali ke atas"],
    ["#totop", "Back to the top", "Kembali ke atas"],
    ["a[href='#work']", "See my projects", "Lihat proyek-proyekku"],
    ["a[href='#contact']", "Let's talk about your business", "Yuk ngobrol soal bisnismu"],
    [".step", "How we'll work together", "Cara kita bekerja sama"],
    [".case", "A real project of mine", "Salah satu proyek nyataku"],
    [".marquee", "Everything I can help with", "Semua yang bisa kubantu"],
    [".journey", "That's mini me, walking with you!", "Itu mini aku, jalan bareng kamu!"]
  ];
  const tip = $("#tip"), tipText = $("#tipText"), tipHead = $("#tipHead");
  if (tip && finePointer) {
    tipHead.innerHTML = chibiHead("smile");
    let tx = 0, ty = 0, cx = 0, cy = 0, current = null, shown = false;
    const findTip = el => {
      for (let n = el; n && n !== document.body; n = n.parentElement) {
        for (const [sel, en, idn] of TIPS) if (n.matches(sel)) return { n, en, id: idn };
      }
      return null;
    };
    document.addEventListener("mousemove", e => {
      tx = e.clientX; ty = e.clientY;
      const f = findTip(e.target);
      if (f && !lb.classList.contains("is-open")) {
        const text = f[lang];
        if (current !== f.n || tipText.textContent !== text) {
          current = f.n; tipText.textContent = text;
          tip.classList.remove("is-pop"); void tip.offsetWidth; tip.classList.add("is-pop");
          setFace(tipHead, ["smile", "happy", "wink"][(Math.random() * 3) | 0]);
        }
        if (!shown) { shown = true; tip.classList.add("is-show"); cx = tx; cy = ty; }
      } else if (shown) { shown = false; current = null; tip.classList.remove("is-show"); }
    });
    document.addEventListener("mousedown", () => setFace(tipHead, "wow"));
    document.addEventListener("mouseup", () => flashFace(tipHead, "happy", 900));
    (function loop() {
      cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
      const flip = cx > innerWidth - 260, below = cy < 130;
      tip.classList.toggle("is-flip", flip);
      tip.classList.toggle("is-below", below);
      tip.style.transform = `translate(${cx + (flip ? -18 : 18)}px, ${cy + (below ? 26 : 16)}px)`;
      requestAnimationFrame(loop);
    })();
  }

  /* ---------------- Clicks: mini Devi reacts (different faces) ---------------- */
  const REACT = [
    ["a[href*='wa.me']", "Opening WhatsApp!", "Buka WhatsApp!", "happy"],
    ["a[href^='mailto']", "Writing you an email!", "Tulis email, yuk!", "happy"],
    ["a[href*='instagram']", "See you on Instagram!", "Sampai jumpa di Instagram!", "wink"],
    ["a[href*='linkedin']", "Let's connect!", "Ayo terhubung!", "wink"],
    ["a[download]", "Here's my portfolio!", "Ini portofolioku!", "happy"],
    ["#copyEmail", "Copied! Talk soon", "Tersalin! Sampai nanti", "wink"],
    [".filter", "Sorting it for you!", "Aku saring dulu!", "wow"],
    [".fq__opt", "Good choice!", "Pilihan bagus!", "happy"],
    [".js-lang", "Ganti bahasa!", "Language switched!", "wow"],
    ["a[target=_blank]", "Opening it for you!", "Aku bukakan ya!", "happy"],
    ["a[href^='#']", "Let's go!", "Ayo!", "happy"],
    ["button, a", "Yay!", "Yeay!", "happy"]
  ];
  const POP = {
    en: ["Hi there!", "Let's work together!", "Nice to meet you!", "Need more leads?", "I'm here to help!", "You're awesome!"],
    id: ["Halo!", "Yuk kerja sama!", "Senang kenalan!", "Butuh leads?", "Siap membantu!", "Kamu keren!"]
  };
  let pops = 0;
  function popDevi(x, y, text, face) {
    if (reduce || pops > 2) return;
    const el = document.createElement("div");
    el.className = "popdevi";
    el.style.left = x + "px"; el.style.top = y + "px";
    el.innerHTML = `<div class="popdevi__say">${text}</div>${chibi("wave", face)}`;
    document.body.appendChild(el); pops++;
    setTimeout(() => setFace(el, face === "wow" ? "happy" : "wink"), 700);
    setTimeout(() => { el.remove(); pops--; }, 1900);
  }
  document.addEventListener("click", e => {
    const tipEl = $("#tip");
    if (tipEl) { tipEl.classList.add("is-muted"); clearTimeout(tipEl._m); tipEl._m = setTimeout(() => tipEl.classList.remove("is-muted"), 1600); }
    if (e.target.closest(".js-theme, .shot, .lightbox, .sphere, .ba, input, textarea, label, .candy")) return;
    const hit = e.target.closest("a, button");
    if (hit) {
      for (const [sel, en, idn, face] of REACT) if (hit.matches(sel)) {
        const txt = sel === ".js-lang" ? (lang === "id" ? "Bahasa Indonesia!" : "English!") : (lang === "id" ? idn : en);
        popDevi(e.clientX, e.clientY, txt, face); break;
      }
      return;
    }
    const words = POP[lang];
    popDevi(e.clientX, e.clientY, words[(Math.random() * words.length) | 0], ["happy", "wink", "wow"][(Math.random() * 3) | 0]);
  });


  /* ---------------- Before / after: mini Devi sweeps the inbox ---------------- */
  const baEl = $("#beforeAfter"), baDevi = $("#baDevi"), baSay = $("#baSay");
  if (baEl && baDevi) {
    const rng = $(".ba__range", baEl);
    const BASAY = { en: ["Sweeping the clutter!", "So messy...", "Inbox zero!"], id: ["Bersih-bersih dulu!", "Berantakan banget...", "Inbox bersih!"] };
    let lastV = +rng.value, sT, pT = 0;
    const stop = () => { baDevi.classList.remove("is-sweeping"); baEl.classList.remove("is-dragging"); setFace(baDevi, +rng.value > 85 ? "wink" : "smile"); baSay.classList.remove("is-show"); };
    rng.addEventListener("input", () => {
      const v = +rng.value;
      baDevi.classList.add("is-sweeping"); baEl.classList.add("is-dragging");
      if (v !== lastV) baDevi.classList.toggle("is-left", v < lastV);
      lastV = v;
      const k = v > 85 ? 2 : v < 15 ? 1 : 0;
      setFace(baDevi, k === 2 ? "happy" : k === 1 ? "wow" : "happy");
      baSay.textContent = BASAY[lang][k]; baSay.classList.add("is-show");
      const now = performance.now();
      if (!reduce && now - pT > 90) {
        pT = now;
        const puff = document.createElement("span"); puff.className = "ba-puff";
        puff.style.left = `calc(${v}% + ${baDevi.classList.contains("is-left") ? 24 : -30}px)`;
        puff.style.setProperty("--dx", (Math.random() * 20 - 10) + "px");
        baEl.appendChild(puff); setTimeout(() => puff.remove(), 800);
        if (Math.random() < .5) {
          const sp = document.createElement("span"); sp.className = "ba-sparkle"; sp.textContent = "✦";
          sp.style.left = `calc(${v}% + ${Math.random() * 40 - 20}px)`;
          sp.style.setProperty("--tx", (Math.random() * 30 - 15) + "px"); sp.style.setProperty("--ty", "-30px");
          baEl.appendChild(sp); setTimeout(() => sp.remove(), 900);
        }
      }
      clearTimeout(sT); sT = setTimeout(stop, 650);
    });
    rng.addEventListener("pointerup", () => { clearTimeout(sT); sT = setTimeout(stop, 400); });
  }

  /* ---------------- Every button: jelly bounce, sparkles, ripple ---------------- */
  const BTN = ".btn, .tb, .nav__links a, .filter, .pick button, .chip-link, .candy, .fq__opt, .tslider__btn, .tslider__dots button, .dock__btn, .theme, .lang, .svc__more, .candy__copy, .fab, .totop, .lightbox__arrow, .lightbox__close, .brand";
  if (!reduce) {
    document.addEventListener("pointerover", e => {
      const b = e.target.closest(BTN);
      if (!b || (e.relatedTarget && b.contains(e.relatedTarget))) return;
      b.classList.remove("boing"); void b.offsetWidth; b.classList.add("boing");
      const r = b.getBoundingClientRect();
      for (let i = 0; i < 3; i++) spark(r.left + r.width * (0.2 + 0.3 * i), r.top + 2, (i - 1) * 14, -22 - Math.random() * 12);
    });
    document.addEventListener("animationend", e => { if (e.animationName === "boing") e.target.classList.remove("boing"); });
    document.addEventListener("pointerdown", e => {
      const b = e.target.closest(BTN);
      if (!b) return;
      b.classList.add("squish");
      const rp = document.createElement("span"); rp.className = "ripple";
      rp.style.left = e.clientX + "px"; rp.style.top = e.clientY + "px";
      document.body.appendChild(rp); setTimeout(() => rp.remove(), 650);
      const up = () => { b.classList.remove("squish"); removeEventListener("pointerup", up); };
      addEventListener("pointerup", up);
    });
  }

  /* ---------------- Tabs: keep the active one in view on phones ---------------- */
  const navRow = $("#navLinks");
  new MutationObserver(() => {
    const a = $(".nav__links a.is-active");
    if (!a || navRow.scrollWidth <= navRow.clientWidth + 2) return;
    navRow.scrollTo({ left: a.offsetLeft - navRow.clientWidth / 2 + a.offsetWidth / 2, behavior: reduce ? "auto" : "smooth" });
  }).observe(navRow, { attributes: true, subtree: true, attributeFilter: ["class"] });

  /* ---------------- Dock (always-visible switches) ---------------- */
  const dockEl = $(".dock");
  new MutationObserver(() => dockEl.classList.toggle("is-visible", nav.classList.contains("is-hidden"))).observe(nav, { attributes: true, attributeFilter: ["class"] });

  /* ---------------- 3D tool sphere ---------------- */
  const sphere = $("#sphere");
  if (sphere) {
    const TOOLS = ["Meta Ads Manager", "Meta Business Suite", "Canva", "CapCut", "ChatGPT", "Claude", "Gemini", "Perplexity", "Google Trends", "Notion", "Asana", "ClickUp",
      "Gmail", "Outlook", "Google Calendar", "Zoom", "Google Meet", "Teams", "Skype", "Google Drive", "Sheets", "Docs", "Slides", "Word", "Excel", "OneDrive",
      "PowerPoint", "Brevo", "Apollo.io", "Wix", "Instagram", "Facebook", "TikTok", "LinkedIn", "YouTube", "Pinterest", "Threads"];
    const n = TOOLS.length;
    const pts = TOOLS.map((name, i) => {
      const yy = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - yy * yy), th = Math.PI * (3 - Math.sqrt(5)) * i;
      const span = document.createElement("span"); span.textContent = name; sphere.appendChild(span);
      return { x: Math.cos(th) * r, y: yy, z: Math.sin(th) * r, el: span };
    });
    let ax = 0.0025, ay = 0.004, drag = false, px = 0, py = 0, visible = false;
    const rot = (p, a, b) => {
      let { x, y, z } = p;
      let c = Math.cos(a), s = Math.sin(a); [y, z] = [y * c - z * s, y * s + z * c];
      c = Math.cos(b); s = Math.sin(b); [x, z] = [x * c + z * s, -x * s + z * c];
      p.x = x; p.y = y; p.z = z;
    };
    function frame() {
      if (visible) {
        const R = sphere.clientWidth * 0.4;
        pts.forEach(p => {
          rot(p, ax, ay);
          const sc = (p.z + 2) / 3;
          p.el.style.transform = `translate(-50%,-50%) translate3d(${p.x * R}px, ${p.y * R}px, 0) scale(${sc})`;
          p.el.style.opacity = 0.25 + 0.75 * ((p.z + 1) / 2);
          p.el.style.zIndex = Math.round((p.z + 1) * 50);
        });
        if (!drag) { ax += (0.0025 - ax) * 0.02; ay += (0.004 - ay) * 0.02; }
      }
      requestAnimationFrame(frame);
    }
    new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(sphere);
    if (reduce) { ax = 0; ay = 0; visible = true; }
    frame();
    sphere.addEventListener("pointerdown", e => { drag = true; px = e.clientX; py = e.clientY; sphere.setPointerCapture(e.pointerId); });
    sphere.addEventListener("pointermove", e => {
      if (!drag) return;
      ay = (e.clientX - px) * 0.0025; ax = -(e.clientY - py) * 0.0025; px = e.clientX; py = e.clientY;
    });
    const end = () => (drag = false);
    sphere.addEventListener("pointerup", end); sphere.addEventListener("pointercancel", end);
  }

  /* ---------------- Candy buttons: hearts ---------------- */
  function hearts(x, y, n) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const h = document.createElement("span");
      h.className = "heart-pop";
      h.innerHTML = ico("heart");
      h.style.left = x - 9 + (Math.random() * 30 - 15) + "px"; h.style.top = y - 9 + "px";
      h.style.setProperty("--tx", (Math.random() * 80 - 40) + "px");
      h.style.setProperty("--rot", (Math.random() * 60 - 30) + "deg");
      h.style.animationDelay = i * 0.06 + "s";
      h.style.color = ["#ff5c8a", "#f5a524", "#e6490f", "#fff"][i % 4];
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 1300);
    }
  }
  $$(".candy").forEach(c => {
    c.addEventListener("pointerenter", e => hearts(e.clientX, e.clientY, 4));
    c.addEventListener("click", e => hearts(e.clientX, e.clientY, 10));
  });

  /* ---------------- Image parallax ---------------- */
  if (!reduce) {
    const imgs = $$(".case .shot img");
    let pTick = false;
    addEventListener("scroll", () => {
      if (pTick) return; pTick = true;
      requestAnimationFrame(() => {
        imgs.forEach(img => {
          const r = img.parentElement.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight) return;
          const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
          img.style.setProperty("--py", (k * -18).toFixed(1) + "px");
        });
        pTick = false;
      });
    }, { passive: true });
  }

  /* ---------------- Light / dark theme: mini Devi pulls the light cord ---------------- */
  const root = document.documentElement;
  const THEME_SAY = { en: { dark: "Good night!", light: "Good morning!" }, id: { dark: "Selamat malam!", light: "Selamat pagi!" } };
  let switching = false;
  function applyTheme(next) {
    if (next === "dark") root.dataset.theme = "dark"; else delete root.dataset.theme;
    store.set("devi-theme", next);
    const mc = $('meta[name="theme-color"]'); if (mc) mc.content = next === "dark" ? "#09090a" : "#6B1D2D";
  }
  function circleSwitch(next, x, y) {
    if (!document.startViewTransition || reduce) { applyTheme(next); return; }
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => applyTheme(next)).ready.then(() => {
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 800, easing: "cubic-bezier(.2,.8,.2,1)", pseudoElement: "::view-transition-new(root)" });
    }).catch(() => {});
  }
  $$(".js-theme").forEach(btn => btn.addEventListener("click", () => {
    if (switching) return;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    const b = btn.getBoundingClientRect();
    if (reduce) { applyTheme(next); toast(next === "dark" ? t().themeDark : t().themeLight); return; }
    switching = true;
    const W = 76, H = 106;
    const kx = b.left + b.width / 2;
    const ky = Math.min(b.bottom + 70, innerHeight - H * 0.75);
    // the cord drops from the top of the screen
    const lamp = document.createElement("div");
    lamp.className = "lamp";
    lamp.style.left = kx + "px";
    lamp.style.setProperty("--len", ky + "px");
    lamp.innerHTML = `<span class="lamp__cord"></span><span class="lamp__knob"></span>`;
    // mini Devi walks in under the knob, hand reaching up
    const d = document.createElement("div");
    d.className = "puller";
    d.style.width = W + "px"; d.style.height = H + "px";
    d.style.left = kx - W * 0.88 + "px"; d.style.top = ky + 14 - H * 0.3 + "px";
    d.innerHTML = `<div class="puller__say"></div>${chibi("pull", "wow")}`;
    document.body.append(lamp, d);
    requestAnimationFrame(() => { lamp.classList.add("is-down"); d.classList.add("is-in"); });
    setTimeout(() => { d.classList.add("is-reach"); setFace(d, "smile"); }, 450);
    setTimeout(() => { lamp.classList.add("is-pull"); d.classList.add("is-pull"); setFace(d, "happy"); }, 800);
    setTimeout(() => {
      circleSwitch(next, kx, ky + 12);
      lamp.classList.remove("is-pull"); lamp.classList.add("is-spring"); d.classList.remove("is-pull");
      setFace(d, next === "dark" ? "sleepy" : "happy");
      const sayEl = $(".puller__say", d); sayEl.textContent = THEME_SAY[lang][next]; sayEl.classList.add("is-show");
    }, 1050);
    setTimeout(() => setFace(d, "wink"), 1900);
    setTimeout(() => { lamp.classList.add("is-up"); d.classList.add("is-out"); }, 2300);
    setTimeout(() => { lamp.remove(); d.remove(); switching = false; }, 2900);
  }));

  /* ---------------- Share portfolio ---------------- */
  $("#shareBtn").addEventListener("click", async e => {
    const url = location.href.split("#")[0];
    burst(e.clientX, e.clientY, 10);
    if (navigator.share) {
      try { await navigator.share({ title: document.title, text: t().shareText, url }); return; } catch (_) { return; }
    }
    try { await navigator.clipboard.writeText(url); } catch (_) {}
    toast(t().linkCopied);
  });

  /* ---------------- Misc ---------------- */
  $("#year").textContent = new Date().getFullYear();

  // Initial language render (English by default)
  applyLang(lang, false);
  const active = $(".filter.is-active"); if (active) movePill(active);
  document.fonts?.ready.then(() => { const a = $(".filter.is-active"); if (a) movePill(a); });
})();
