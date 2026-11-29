/* =========================================================
   Portfolio — scripts communs et rendu des pages
   Aucune dépendance externe.
   ========================================================= */
(function () {
  "use strict";
  let CFG = {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^(https?:|mailto:)/i.test(u || "") || /^[\w./-]+$/.test(u || "") ? u : "#");

  /* ---------- Catégories (piliers) ---------- */
  const ICONS = {
    data: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6" rx="1"/><rect x="12" y="8" width="3" height="10" rx="1"/><rect x="17" y="5" width="3" height="13" rx="1"/></svg>',
    ops: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 1-15.5 6.2"/><path d="M3 12A9 9 0 0 1 18.5 5.8"/><path d="M18 2v4h-4"/><path d="M6 22v-4h4"/><path d="m9 12 2 2 4-4"/></svg>',
    digital: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path d="m9 9-2 2 2 2M15 9l2 2-2 2"/></svg>',
    durable: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.9-5.4 5.1-6"/></svg>'
  };
  const CATS = {
    data: { label: "Data Analysis", long: "Data Analysis & Business Intelligence", color: "#4db8f0", soft: "#eaf6fd", deep: "#1a75ad" },
    ops: { label: "Operational Excellence", long: "Operational Excellence", color: "#22b07d", soft: "#e6f7f0", deep: "#138a5e" },
    digital: { label: "Digital Transformation", long: "Digital Project Management & Transformation", color: "#f6c945", soft: "#fff6d6", deep: "#8a6500" },
    durable: { label: "Sustainable Development", long: "Sustainable & Territorial Development", color: "#3cc6b4", soft: "#e5f8f5", deep: "#0f7f70" }
  };
  const STATUS = {
    "livre": "Livré", "en-cours": "En cours", "prototype": "Prototype", "conception": "Conception",
    "contribution": "Contribution", "realise": "Réalisé", "publie": "Publié", "a-preciser": "Statut à préciser"
  };
  const ICON = {
    arrow: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4 10 14"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
  };
  window.PORTFOLIO = { ICONS, CATS, STATUS };

  /* ---------- Illustration de couverture générée ---------- */
  function hash(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function cover(p) {
    const img = p.cover || (p.gallery && p.gallery[0] && p.gallery[0].src);
    if (img) return `<img src="${esc(img)}" alt="" loading="lazy">`;
    const c = CATS[p.category] || CATS.data;
    const r = hash(p.id);
    const rnd = (n, k) => ((r >>> k) % n);
    const gid = "g" + r.toString(36);
    let motif = "";
    if (p.category === "data") {
      for (let i = 0; i < 7; i++) {
        const h = 40 + ((r >>> i) % 7) * 22;
        motif += `<rect x="${330 + i * 38}" y="${300 - h}" width="24" height="${h}" rx="6" fill="${i % 3 === 2 ? "#f6c945" : c.color}" opacity="${0.35 + (i % 3) * 0.2}"/>`;
      }
      motif += `<polyline points="320,${210 - rnd(30, 3)} 390,${180 - rnd(40, 5)} 450,${195 - rnd(30, 7)} 520,${140 - rnd(40, 9)} 590,${110 - rnd(30, 11)}" fill="none" stroke="${c.deep}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`;
    } else if (p.category === "ops") {
      const pts = [[360, 110], [470, 90], [560, 160], [450, 220], [520, 290], [380, 260]];
      motif += `<path d="M${pts.map((q) => q.join(",")).join(" L")}" fill="none" stroke="${c.color}" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" opacity=".7"/>`;
      pts.forEach((q, i) => { motif += `<circle cx="${q[0]}" cy="${q[1]}" r="${14 + ((r >>> i) % 3) * 4}" fill="${i === rnd(6, 2) ? "#f6c945" : c.color}" opacity="${i % 2 ? 0.55 : 0.85}"/>`; });
    } else if (p.category === "digital") {
      motif += `<rect x="340" y="70" width="250" height="180" rx="16" fill="#fff" stroke="${c.color}" stroke-width="4"/><rect x="340" y="70" width="250" height="34" rx="16" fill="${c.color}" opacity=".55"/>`;
      motif += `<circle cx="362" cy="87" r="5" fill="#fff"/><circle cx="380" cy="87" r="5" fill="#fff"/><circle cx="398" cy="87" r="5" fill="#fff"/>`;
      for (let i = 0; i < 4; i++) motif += `<rect x="362" y="${122 + i * 28}" width="${90 + ((r >>> i) % 5) * 22}" height="12" rx="6" fill="${i === 0 ? "#4db8f0" : "#dcebf4"}"/>`;
      motif += `<rect x="520" y="200" width="50" height="32" rx="10" fill="#22b07d" opacity=".8"/>`;
    } else {
      for (let i = 0; i < 3; i++) motif += `<path d="M300 ${250 + i * 22} Q 380 ${220 + i * 22 - rnd(20, i)} 460 ${250 + i * 22} T 640 ${250 + i * 22}" fill="none" stroke="${i === 1 ? "#4db8f0" : c.color}" stroke-width="5" opacity="${0.35 + i * 0.15}"/>`;
      motif += `<g transform="translate(470 70) rotate(${rnd(30, 4) - 15})"><path d="M0 120 C -10 50 40 0 110 -10 C 115 60 70 120 0 120 Z" fill="${c.color}" opacity=".75"/><path d="M0 120 C 30 80 60 40 105 0" stroke="#fff" stroke-width="4" fill="none"/></g>`;
    }
    return `<svg viewBox="0 0 640 360" role="img" aria-label="Illustration — ${esc(c.label)}" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.soft}"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs>
      <rect width="640" height="360" fill="url(#${gid})"/>
      <circle cx="${80 + rnd(60, 2)}" cy="${300 - rnd(40, 6)}" r="90" fill="#f6c945" opacity=".18"/>
      <circle cx="600" cy="20" r="120" fill="${c.color}" opacity=".12"/>
      ${motif}
      <g transform="translate(60 120)" color="${c.deep}"><rect width="96" height="96" rx="26" fill="#fff" opacity=".95"/><g transform="translate(24 24) scale(2)">${(ICONS[p.category] || "").replace("<svg ", '<svg width="24" height="24" ')}</g></g>
    </svg>`;
  }
  window.PORTFOLIO.cover = cover;

  /* ---------- Helpers placeholders ---------- */
  let show = true;
  const ph = (txt) => (show ? `<div class="placeholder">${esc(txt)}</div>` : "");
  const isEmpty = (v) => v == null || (Array.isArray(v) ? v.length === 0 : String(v).trim() === "");
  const isLocked = (p) => p.visibility === "verrouille";
  const isAnon = (p) => p.visibility === "anonymise" || p.confidential === true;
  function lockCover(p) {
    const c = CATS[p.category] || CATS.data;
    return `<svg viewBox="0 0 640 360" role="img" aria-label="Projet confidentiel" preserveAspectRatio="xMidYMid slice">
      <defs><pattern id="lk${hash(p.id).toString(36)}" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="11" height="22" fill="${c.soft}"/><rect x="11" width="11" height="22" fill="#ffffff"/></pattern></defs>
      <rect width="640" height="360" fill="url(#lk${hash(p.id).toString(36)})"/>
      <circle cx="320" cy="180" r="92" fill="#ffffff" stroke="${c.color}" stroke-width="5"/>
      <g transform="translate(272 128)" fill="none" stroke="${c.deep}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
        <rect x="6" y="42" width="84" height="64" rx="14" fill="${c.soft}"/><path d="M24 42V28a24 24 0 0 1 48 0v14"/><path d="M48 66v16"/>
      </g></svg>`;
  }
  const statusBadge = (s) => `<span class="status st-${esc(s)}">${esc(STATUS[s] || STATUS["a-preciser"])}</span>`;

  /* ---------- Comportements communs ---------- */
  function initCommon() {
    const header = $(".site-header");
    const toTop = $(".to-top");
    const onScroll = () => {
      const y = window.scrollY;
      header && header.classList.toggle("scrolled", y > 8);
      toTop && toTop.classList.toggle("show", y > 600);
    };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    toTop && toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    const toggle = $(".nav-toggle");
    toggle && toggle.addEventListener("click", () => {
      const open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    $$(".nav-links a").forEach((a) => a.addEventListener("click", () => { document.body.classList.remove("nav-open"); toggle && toggle.setAttribute("aria-expanded", "false"); }));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") { document.body.classList.remove("nav-open"); toggle && toggle.setAttribute("aria-expanded", "false"); } });

    // Liens configurables
    $$("[data-cv]").forEach((a) => { a.href = CFG.cvPath; a.setAttribute("download", "CV_Max_HOUNZA.pdf"); });
    $$("[data-linkedin]").forEach((a) => { a.href = CFG.linkedinUrl; });
    $$("[data-email]").forEach((a) => { a.href = "mailto:" + CFG.email; });
    $$("[data-email-text]").forEach((el) => { el.textContent = CFG.email; });
    $$("[data-github]").forEach((a) => {
      if (CFG.githubUrl) { a.href = CFG.githubUrl; } else { a.setAttribute("data-config-hide", ""); }
    });
    $$("[data-photo]").forEach((img) => { if (CFG.photoPath) img.src = CFG.photoPath; });
    $$("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
  }

  function initReveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("visible")); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach((e) => io.observe(e));
  }

  /* ---------- Carte projet ---------- */
  function lockedCard(p) {
    const c = CATS[p.category] || CATS.data;
    const meta = [p.org, p.period].filter(Boolean).join(" · ");
    return `<article class="card card-locked c-${esc(p.category)} reveal" data-category="${esc(p.category)}" data-search="${esc((p.title + " " + (p.tools || []).join(" ") + " " + p.org).toLowerCase())}">
      <div class="card-cover">${lockCover(p)}${statusBadge(p.status)}</div>
      <div class="card-body">
        <div class="card-domain">${esc(c.label)}</div>
        <h3><a href="projet.html?id=${encodeURIComponent(p.id)}">${esc(p.title)}</a></h3>
        ${meta ? `<div class="card-meta">${esc(meta)}</div>` : ""}
        <p class="locked-line">${ICON.lock}<span>${esc(p.lockedNote || "Projet confidentiel : les détails ne sont pas publiés.")}</span></p>
        ${p.role ? `<div class="card-meta"><b>Rôle :</b> ${esc(p.role)}</div>` : ""}
        <div class="card-foot"><span class="card-link locked-link">${ICON.lock} Confidentiel</span></div>
      </div>
    </article>`;
  }
  function card(p) {
    if (isLocked(p)) return lockedCard(p);
    const c = CATS[p.category] || CATS.data;
    const summary = p.summary || (show ? "Description à compléter." : "");
    const meta = [p.org, p.period].filter(Boolean).join(" · ");
    return `<article class="card c-${esc(p.category)} reveal" data-category="${esc(p.category)}" data-search="${esc((p.title + " " + p.summary + " " + (p.tools || []).join(" ") + " " + p.org).toLowerCase())}">
      <div class="card-cover">${cover(p)}${statusBadge(p.status)}</div>
      <div class="card-body">
        <div class="card-domain">${esc(c.label)}</div>
        <h3><a href="projet.html?id=${encodeURIComponent(p.id)}">${esc(p.title)}</a></h3>
        ${meta ? `<div class="card-meta">${esc(meta)}</div>` : ""}
        <p>${esc(summary)}</p>
        ${p.role ? `<div class="card-meta"><b>Rôle :</b> ${esc(p.role)}</div>` : ""}
        ${p.tools && p.tools.length ? `<ul class="tags">${p.tools.slice(0, 4).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
        <div class="card-foot"><span class="card-link">Voir le projet ${ICON.arrow}</span></div>
      </div>
    </article>`;
  }

  /* ---------- Page : accueil ---------- */
  function renderHome() {
    const P = window.PROJECTS || [];
    const box = $("#featured");
    if (box) box.innerHTML = P.filter((p) => p.featured && !isLocked(p)).slice(0, 6).map(card).join("");
    const counts = { projects: P.length, certs: (window.CERTIFICATIONS || []).reduce((a, c) => a + c.items.length, 0), exp: (window.TIMELINE || []).filter((t) => t.type === "exp").length };
    $$("[data-count]").forEach((el) => { el.textContent = counts[el.dataset.count]; });
    $$("[data-pillar-count]").forEach((el) => { const n = P.filter((p) => p.category === el.dataset.pillarCount).length; el.textContent = n + " projet" + (n > 1 ? "s" : ""); });
  }

  /* ---------- Page : projets ---------- */
  function renderProjects() {
    const P = window.PROJECTS || [];
    const grid = $("#projects-grid"); if (!grid) return;
    grid.innerHTML = P.map(card).join("");
    $$(".filter-btn").forEach((b) => {
      const f = b.dataset.filter; const n = f === "all" ? P.length : P.filter((p) => p.category === f).length;
      const s = b.querySelector(".count"); if (s) s.textContent = "(" + n + ")";
    });
    const search = $("#project-search");
    const info = $("#results-info");
    const empty = $(".empty-state");
    let current = new URLSearchParams(location.search).get("filtre") || "all";
    if (!["all", ...Object.keys(CATS)].includes(current)) current = "all";
    const apply = () => {
      const q = (search && search.value || "").trim().toLowerCase();
      let n = 0;
      $$(".card", grid).forEach((el) => {
        const ok = (current === "all" || el.dataset.category === current) && (!q || el.dataset.search.includes(q));
        el.classList.toggle("hide", !ok); if (ok) { n++; el.classList.add("visible"); }
      });
      $$(".filter-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === current)));
      if (info) info.textContent = n + " projet" + (n > 1 ? "s" : "") + " affiché" + (n > 1 ? "s" : "");
      if (empty) empty.style.display = n ? "none" : "block";
    };
    $$(".filter-btn").forEach((b) => b.addEventListener("click", () => {
      current = b.dataset.filter;
      const url = new URL(location.href);
      if (current === "all") url.searchParams.delete("filtre"); else url.searchParams.set("filtre", current);
      history.replaceState(null, "", url);
      apply();
    }));
    search && search.addEventListener("input", apply);
    apply();
  }

  /* ---------- Page : fiche projet ---------- */
  function renderProject() {
    const root = $("#project-root"); if (!root) return;
    const P = window.PROJECTS || [];
    const id = new URLSearchParams(location.search).get("id");
    const idx = P.findIndex((p) => p.id === id);
    if (idx < 0) {
      root.innerHTML = `<section class="section"><div class="container"><h1>Projet introuvable</h1><p>Ce projet n'existe pas ou a été renommé.</p><a class="btn btn-primary" href="projets.html">Retour aux projets</a></div></section>`;
      return;
    }
    const p = P[idx]; const c = CATS[p.category];
    document.title = p.title + " — Max HOUNZA";
    if (isLocked(p)) {
      root.innerHTML = `<section class="page-hero"><div class="container">
        <nav class="breadcrumb" aria-label="Fil d'Ariane"><a href="index.html">Accueil</a> / <a href="projets.html">Projets</a> / <a href="projets.html?filtre=${esc(p.category)}">${esc(c.label)}</a></nav>
        <div class="project-hero"><div class="intro">
          <div class="eyebrow" style="color:${c.deep}">${esc(c.long)}</div>
          <h1>${esc(p.title)}</h1>
          <div class="facts">
            <div class="fact"><span>Statut</span>${statusBadge(p.status)}</div>
            <div class="fact"><span>Rôle</span><strong>${esc(p.role || "—")}</strong></div>
            <div class="fact"><span>Organisation</span><strong>${esc(p.org || "—")}</strong></div>
            <div class="fact"><span>Période</span><strong>${esc(p.period || "—")}</strong></div>
          </div>
          <div class="note locked-note">${ICON.lock}<span><strong>Projet confidentiel.</strong> ${esc(p.lockedNote ? p.lockedNote.replace(/\.?\s*$/, ". ") : "")}Les détails de ce projet ne sont pas publiés. Je peux en parler de façon générale lors d'un entretien.</span></div>
          <div class="btn-row" style="margin-top:1.2rem"><a class="btn btn-primary" href="contact.html">Me contacter</a><a class="btn btn-secondary" href="projets.html">Tous les projets</a></div>
        </div><div class="card-cover">${lockCover(p)}</div></div></div></section>`;
      return;
    }
    const md = document.querySelector('meta[name="description"]'); if (md && p.summary) md.setAttribute("content", p.summary);
    const list = (arr) => `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    const block = (val, msg) => isEmpty(val) ? ph(msg) : (Array.isArray(val) ? list(val) : `<p>${esc(val)}</p>`);
    const sections = [
      ["contexte", "Contexte", block(p.context, "Décrire l'organisation, le service ou le territoire concerné.")],
      ["problematique", "Problématique", block(p.problem, "Quel problème ce projet devait-il résoudre ?")],
      ["objectifs", "Objectifs", block(p.objectives, "Lister les objectifs du projet.")],
      ["approche", "Approche et méthodologie", block(p.approach, "Décrire les étapes, méthodes et données utilisées.")],
      ["outils", "Technologies et outils", isEmpty(p.tools) ? ph("Lister les outils et technologies utilisés.") : `<div class="chips">${p.tools.map((t) => `<span>${esc(t)}</span>`).join("")}</div>`],
      ["contribution", "Contribution personnelle", block(p.contribution, "Préciser votre rôle exact et ce que vous avez réalisé.")],
      ["resultats", "Résultats documentés ou livrables", (isEmpty(p.results) ? ph("Ajouter uniquement des résultats mesurés ou des livrables vérifiables.") : list(p.results)) + (p.resultsNote ? `<p class="note" style="margin-top:.8rem">${esc(p.resultsNote)}</p>` : "")],
      ["galerie", "Galerie de captures d'écran", isEmpty(p.gallery) ? ph("Ajouter des images du projet depuis l'espace d'administration (/admin).") : `<div class="gallery">${p.gallery.map((g) => `<figure><button type="button" data-full="${esc(g.src)}" data-caption="${esc(g.alt || "")}" aria-label="Agrandir : ${esc(g.alt || p.title)}"><img src="${esc(g.src)}" alt="${esc(g.alt || "")}" loading="lazy"></button>${g.alt ? `<figcaption>${esc(g.alt)}</figcaption>` : ""}</figure>`).join("")}</div>`],
      ["liens", "Lien GitHub ou démonstration", isEmpty(p.links) ? (show ? ph("Ajouter un lien GitHub ou de démonstration s'il existe.") : "<p class=\"muted\">Aucun lien public pour ce projet.</p>") : `<div class="btn-row">${p.links.map((l) => `<a class="btn btn-secondary" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">${ICON.ext}${esc(l.label)}</a>`).join("")}</div>`]
    ].filter((s) => s[2]);
    const prev = P[(idx - 1 + P.length) % P.length], next = P[(idx + 1) % P.length];
    root.innerHTML = `
      <section class="page-hero c-${esc(p.category)}"><div class="container">
        <nav class="breadcrumb" aria-label="Fil d'Ariane"><a href="index.html">Accueil</a> / <a href="projets.html">Projets</a> / <a href="projets.html?filtre=${esc(p.category)}">${esc(c.label)}</a></nav>
        <div class="project-hero">
          <div class="intro">
            <div class="eyebrow" style="color:${c.deep}">${esc(c.long)}</div>
            <h1>${esc(p.title)}</h1>
            ${p.summary ? `<p class="lead">${esc(p.summary)}</p>` : ph("Rédiger un résumé en une ou deux phrases.")}
            <div class="facts">
              <div class="fact"><span>Statut</span>${statusBadge(p.status)}</div>
              <div class="fact"><span>Rôle</span><strong>${esc(p.role || "—")}</strong></div>
              <div class="fact"><span>Organisation</span><strong>${esc(p.org || "—")}</strong></div>
              <div class="fact"><span>Période</span><strong>${esc(p.period || "—")}</strong></div>
            </div>
            ${isAnon(p) ? `<div class="note">${ICON.lock}<span>Projet professionnel présenté de façon anonymisée : aucune donnée interne, information personnelle ni code appartenant à l'employeur.</span></div>` : ""}
          </div>
          <div class="card-cover">${cover(p)}</div>
        </div>
      </div></section>
      <section class="section" style="padding-top:2rem"><div class="container detail-layout">
        <aside class="toc" aria-label="Sommaire du projet"><ol>${sections.map((s) => `<li><a href="#${s[0]}">${s[1]}</a></li>`).join("")}</ol></aside>
        <div>
          ${sections.map((s, i) => `<section class="detail-section" id="${s[0]}"><h2><span class="num">${i + 1}</span>${s[1]}</h2>${s[2]}</section>`).join("")}
          <nav class="pager" aria-label="Projets voisins">
            <a class="btn btn-ghost" href="projet.html?id=${encodeURIComponent(prev.id)}">← ${esc(prev.title)}</a>
            <a class="btn btn-ghost" href="projet.html?id=${encodeURIComponent(next.id)}">${esc(next.title)} →</a>
          </nav>
        </div>
      </div></section>
      <div class="lightbox" role="dialog" aria-modal="true" aria-label="Capture d'écran"><button class="btn btn-secondary" type="button">Fermer</button><img alt=""></div>`;
    // Lightbox
    const lb = $(".lightbox");
    $$(".gallery button").forEach((b) => b.addEventListener("click", () => { $("img", lb).src = b.dataset.full; $("img", lb).alt = b.dataset.caption || ""; lb.classList.add("open"); $("button", lb).focus(); }));
    lb && lb.addEventListener("click", (e) => { if (e.target === lb || e.target.tagName === "BUTTON") lb.classList.remove("open"); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && lb) lb.classList.remove("open"); });
    // Sommaire actif
    if ("IntersectionObserver" in window) {
      const links = $$(".toc a");
      const io = new IntersectionObserver((ens) => ens.forEach((en) => {
        if (en.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
      }), { rootMargin: "-40% 0px -55% 0px" });
      $$(".detail-section").forEach((s) => io.observe(s));
    }
  }

  /* ---------- Page : à propos (chronologie) ---------- */
  function renderTimeline() {
    const ul = $("#timeline"); if (!ul) return;
    ul.innerHTML = (window.TIMELINE || []).map((t, i) => {
      const c = CATS[t.pillar] || CATS.data;
      const body = t.items.length ? `<ul>${t.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="muted" style="margin:0">Diplôme obtenu en ${esc(t.date)}.</p>`;
      return `<li class="tl-item reveal" data-type="${t.type}" style="--c:${c.color}">
        <div class="tl-card">
          <button class="tl-head" type="button" aria-expanded="${i < 2 ? "true" : "false"}" aria-controls="tl-${i}">
            <span class="tl-date">${esc(t.date)} <span class="tl-type ${t.type === "edu" ? "edu" : ""}">${t.type === "edu" ? "Formation" : "Expérience"}</span></span>
            <span class="tl-title">${esc(t.title)}</span>
            <span class="tl-org">${esc(t.org)}</span>
            <span class="tl-chevron">${ICON.chevron}</span>
          </button>
          <div class="tl-body" id="tl-${i}">${body}</div>
        </div>
      </li>`;
    }).join("");
    $$(".tl-head", ul).forEach((b) => b.addEventListener("click", () => b.setAttribute("aria-expanded", String(b.getAttribute("aria-expanded") !== "true"))));
    $$(".timeline-filters .filter-btn").forEach((b) => b.addEventListener("click", () => {
      $$(".timeline-filters .filter-btn").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      const f = b.dataset.filter;
      $$(".tl-item", ul).forEach((li) => { const ok = f === "all" || li.dataset.type === f; li.classList.toggle("hide", !ok); if (ok) li.classList.add("visible"); });
    }));
    const all = $("#tl-expand");
    all && all.addEventListener("click", () => {
      const heads = $$(".tl-head", ul); const open = heads.some((h) => h.getAttribute("aria-expanded") !== "true");
      heads.forEach((h) => h.setAttribute("aria-expanded", String(open)));
      all.textContent = open ? "Tout replier" : "Tout déplier";
    });
  }

  /* ---------- Page : formation & certifications ---------- */
  function renderEducation() {
    const e = $("#education");
    if (e) e.innerHTML = (window.EDUCATION || []).map((d) => `<article class="edu reveal ${d.featured ? "featured" : ""}"><div class="edu-year">${esc(d.year)}</div><div><h3>${esc(d.title)}</h3><p>${esc(d.school)}</p></div></article>`).join("");
    const box = $("#certifications"); if (!box) return;
    const C = window.CERTIFICATIONS || [];
    box.innerHTML = C.map((cat) => {
      const c = CATS[cat.pillar] || CATS.data;
      return `<section class="cert-cat reveal"><h3>${esc(cat.category)} <span class="badge-n">${cat.items.length}</span></h3>
        <div class="cert-grid">${cat.items.map((it) => `<article class="cert" style="--c:${c.color}">
          <strong>${esc(it.title)}</strong><span class="org">${esc(it.org)}</span>
          <div class="cert-foot"><span class="year">${esc(it.year)}</span>${it.verifyUrl ? `<a href="${esc(safeUrl(it.verifyUrl))}" target="_blank" rel="noopener">Vérifier ↗</a>` : (show ? `<span class="verify-missing">Lien de vérification à ajouter</span>` : "")}</div>
        </article>`).join("")}</div></section>`;
    }).join("");
    const total = C.reduce((a, c) => a + c.items.length, 0);
    $$("[data-cert-total]").forEach((el) => { el.textContent = total; });
  }

  /* ---------- Page : contact ---------- */
  function renderContact() {
    const form = $("#contact-form"); const fallback = $("#form-fallback");
    if (!form) return;
    if (!CFG.formEndpoint) { form.hidden = true; if (fallback) fallback.hidden = false; return; }
    form.hidden = false; if (fallback) fallback.hidden = true;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const status = $(".form-status", form); const btn = $("button[type=submit]", form);
      btn.disabled = true; status.className = "form-status"; status.textContent = "Envoi en cours…";
      try {
        const res = await fetch(CFG.formEndpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error();
        form.reset(); status.classList.add("ok"); status.textContent = "Merci, votre message a bien été envoyé.";
      } catch (_) {
        status.classList.add("err"); status.textContent = "L'envoi a échoué. Écrivez-moi directement par e-mail.";
      } finally { btn.disabled = false; }
    });
  }

  /* ---------- Chargement des données (modifiables depuis /admin) ---------- */
  const getJSON = (u) => fetch(u, { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(u + " : " + r.status); return r.json(); });
  async function loadData() {
    const [cfg, projects, profile] = await Promise.all([
      getJSON("assets/data/site-config.json"), getJSON("assets/data/projects.json"), getJSON("assets/data/profile.json")
    ]);
    CFG = cfg || {}; show = CFG.showPlaceholders !== false;
    window.SITE_CONFIG = CFG; window.PROJECTS = (projects || []).filter((p) => p.visibility !== "masque");
    window.TIMELINE = profile.timeline || []; window.EDUCATION = profile.education || []; window.CERTIFICATIONS = profile.certifications || [];
  }

  document.addEventListener("DOMContentLoaded", async () => {
    try { await loadData(); } catch (err) {
      console.error(err);
      const m = document.querySelector("main");
      if (m) m.insertAdjacentHTML("afterbegin", '<div class="container"><p class="placeholder" style="margin-top:1rem">Les données du site n\'ont pas pu être chargées. Ouvrez le site via GitHub Pages ou un serveur local (voir README).</p></div>');
    }
    initCommon();
    const page = document.body.dataset.page;
    if (page === "home") renderHome();
    if (page === "projects") renderProjects();
    if (page === "project") renderProject();
    if (page === "about") renderTimeline();
    if (page === "education") renderEducation();
    if (page === "contact") renderContact();
    initReveal();
  });
})();
