/* =========================================================
   Espace d'administration du portfolio
   Les modifications sont enregistrées directement dans le dépôt
   GitHub (API GitHub). GitHub Pages republie le site en 1 à 2 min.
   Aucun serveur : le jeton d'accès reste dans votre navigateur.
   ========================================================= */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  const lines = (t) => String(t || "").split("\n").map((x) => x.trim()).filter(Boolean);
  const clone = (o) => JSON.parse(JSON.stringify(o));

  const API = "https://api.github.com";
  const FILES = { projects: "assets/data/projects.json", profile: "assets/data/profile.json", config: "assets/data/site-config.json" };
  const CATS = { data: "Data Analysis", ops: "Operational Excellence", digital: "Digital Transformation", durable: "Sustainable Development" };
  const STATUS = { "livre": "Livré", "en-cours": "En cours", "prototype": "Prototype", "conception": "Conception", "contribution": "Contribution", "realise": "Réalisé", "publie": "Publié", "a-preciser": "Statut à préciser" };
  const STORE_KEY = "portfolio-admin";
  const VIS = { public: "Public", anonymise: "Public anonymisé", verrouille: "Verrouillé 🔒 (nom seulement)", masque: "Masqué (invisible)" };
  const PUBLIC_WHEN_LOCKED = ["id", "title", "category", "status", "org", "period", "role", "tools", "visibility", "lockedNote", "featured"];
  const visOf = (p) => p.visibility || (p.confidential ? "anonymise" : "public");
  const hasDetails = (p) => ["summary", "context", "problem", "resultsNote"].some((k) => p[k]) || ["objectives", "approach", "contribution", "results", "gallery", "links"].some((k) => (p[k] || []).length) || !!p.cover;
  const imagesOf = (p) => [p.cover, ...(p.gallery || []).map((g) => g.src)].filter((x) => x && x.startsWith("assets/images/projects/"));
  /* Projet verrouillé : seuls le nom et les informations générales restent dans le fichier public. */
  function stripLocked(p) {
    const out = {}; PUBLIC_WHEN_LOCKED.forEach((k) => { if (k in p) out[k] = p[k]; });
    out.visibility = "verrouille"; out.featured = false; return out;
  }
  const LOCK_WARN = "Verrouiller ce projet supprime définitivement du site public sa description, sa fiche détaillée, ses liens et ses images (y compris dans le dépôt GitHub). Seuls le nom, le domaine, le statut, l'organisation, la période, le rôle et les outils restent visibles, avec un cadenas.\n\nContinuer ?";

  const S = { owner: "", repo: "", branch: "", prefix: "", token: "", data: { projects: [], profile: {}, config: {} }, previews: {}, tab: "projects", editing: null };

  /* ---------------- Encodage ---------------- */
  function utf8ToB64(str) {
    const bytes = new TextEncoder().encode(str); let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function b64ToUtf8(b64) {
    const bin = atob(b64.replace(/\n/g, "")); const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  const blobToB64 = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.onerror = rej; r.readAsDataURL(blob); });

  /* ---------------- API GitHub ---------------- */
  const full = (p) => (S.prefix ? S.prefix.replace(/\/+$/, "") + "/" : "") + p;
  const encPath = (p) => full(p).split("/").map(encodeURIComponent).join("/");
  async function gh(path, opts = {}) {
    const res = await fetch(API + path, {
      ...opts,
      headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + S.token, "X-GitHub-Api-Version": "2022-11-28", ...(opts.body ? { "Content-Type": "application/json" } : {}) }
    });
    if (!res.ok) {
      let msg = ""; try { msg = (await res.json()).message || ""; } catch (_) {}
      const e = new Error(explain(res.status, msg)); e.status = res.status; throw e;
    }
    return res.status === 204 ? null : res.json();
  }
  function explain(status, msg) {
    if (status === 401) return "Jeton invalide ou expiré. Créez un nouveau jeton GitHub.";
    if (status === 403) return "Accès refusé : le jeton doit avoir la permission « Contents : Read and write » sur ce dépôt.";
    if (status === 404) return "Introuvable : vérifiez le pseudo, le nom du dépôt, la branche et le dossier du site.";
    if (status === 409 || status === 422) return "Le fichier a été modifié entre-temps. Rechargez la page et recommencez.";
    return "Erreur GitHub (" + status + ")" + (msg ? " : " + msg : "");
  }
  const getFile = (p) => gh(`/repos/${S.owner}/${S.repo}/contents/${encPath(p)}?ref=${encodeURIComponent(S.branch)}`);
  async function getSha(p) { try { return (await getFile(p)).sha; } catch (e) { if (e.status === 404) return null; throw e; } }
  async function putFile(p, b64, message, sha) {
    const body = { message, content: b64, branch: S.branch }; if (sha) body.sha = sha;
    return gh(`/repos/${S.owner}/${S.repo}/contents/${encPath(p)}`, { method: "PUT", body: JSON.stringify(body) });
  }
  async function deleteFile(p, message) {
    const sha = await getSha(p); if (!sha) return;
    return gh(`/repos/${S.owner}/${S.repo}/contents/${encPath(p)}`, { method: "DELETE", body: JSON.stringify({ message, sha, branch: S.branch }) });
  }
  async function readJSON(key) { const f = await getFile(FILES[key]); return JSON.parse(b64ToUtf8(f.content)); }
  /* Relit la dernière version, applique la modification, enregistre (évite d'écraser une autre modification). */
  async function updateJSON(key, mutate, message) {
    const f = await getFile(FILES[key]);
    const data = JSON.parse(b64ToUtf8(f.content));
    const next = mutate(data) || data;
    await putFile(FILES[key], utf8ToB64(JSON.stringify(next, null, 2) + "\n"), message, f.sha);
    S.data[key] = next; return next;
  }
  const rawUrl = (src) => `https://raw.githubusercontent.com/${S.owner}/${S.repo}/${encodeURIComponent(S.branch)}/${encPath(src)}`;
  const previewSrc = (src) => S.previews[src] || (/^https?:/.test(src) ? src : rawUrl(src));

  /* ---------------- Images ---------------- */
  async function processImage(file, maxSide) {
    if (!/^image\/(png|jpe?g|webp|gif)$/i.test(file.type)) throw new Error(`« ${file.name} » : format non pris en charge. Utilisez JPG, PNG ou WebP.`);
    if (file.size > 20 * 1024 * 1024) throw new Error(`« ${file.name} » dépasse 20 Mo.`);
    let bmp;
    try { bmp = await createImageBitmap(file); } catch (_) { throw new Error(`« ${file.name} » ne peut pas être lu.`); }
    const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    let blob = await new Promise((r) => c.toBlob(r, "image/webp", 0.82));
    let ext = "webp";
    if (!blob || blob.type !== "image/webp") { blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85)); ext = "jpg"; }
    return { blob, ext };
  }
  async function uploadImage(file, folder, baseName, maxSide = 1600) {
    const { blob, ext } = await processImage(file, maxSide);
    const name = `${baseName || slug(file.name.replace(/\.[^.]+$/, "")) || "image"}-${Date.now().toString(36)}.${ext}`;
    const path = `${folder}/${name}`;
    await putFile(path, await blobToB64(blob), `Ajout de l'image ${name}`);
    S.previews[path] = URL.createObjectURL(blob);
    return path;
  }

  /* ---------------- Interface : messages ---------------- */
  let toastTimer;
  function toast(msg, type = "ok") {
    const t = $("#toast"); t.textContent = msg; t.className = "toast show " + type;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), type === "err" ? 9000 : 5000);
  }
  async function busy(btn, label, fn) {
    const old = btn ? btn.innerHTML : ""; if (btn) { btn.disabled = true; btn.innerHTML = label; }
    try { return await fn(); } catch (e) { console.error(e); toast(e.message || String(e), "err"); }
    finally { if (btn) { btn.disabled = false; btn.innerHTML = old; } }
  }
  const PUBLISHED = "Enregistré sur GitHub. Le site public sera à jour d'ici 1 à 2 minutes.";

  /* ---------------- Connexion ---------------- */
  function guessRepo() {
    const h = location.hostname; const m = h.match(/^([^.]+)\.github\.io$/i);
    if (!m) return {};
    const seg = location.pathname.split("/").filter(Boolean);
    const repo = seg.length && seg[0] !== "admin" ? seg[0] : `${m[1]}.github.io`;
    return { owner: m[1], repo };
  }
  function loadStored() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || sessionStorage.getItem(STORE_KEY) || "null"); } catch (_) { return null; }
  }
  function store(remember) {
    const v = JSON.stringify({ owner: S.owner, repo: S.repo, branch: S.branch, prefix: S.prefix, token: S.token });
    try { (remember ? localStorage : sessionStorage).setItem(STORE_KEY, v); (remember ? sessionStorage : localStorage).removeItem(STORE_KEY); } catch (_) {}
  }
  function logout() { try { localStorage.removeItem(STORE_KEY); sessionStorage.removeItem(STORE_KEY); } catch (_) {} location.reload(); }

  async function connect(vals, remember) {
    Object.assign(S, vals);
    const repo = await gh(`/repos/${S.owner}/${S.repo}`);
    if (repo.permissions && repo.permissions.push === false) throw new Error("Ce jeton ne permet pas de modifier le dépôt (permission « Contents : Read and write » requise).");
    if (!S.branch) S.branch = repo.default_branch || "main";
    const [projects, profile, config] = await Promise.all([readJSON("projects"), readJSON("profile"), readJSON("config")]);
    S.data = { projects, profile, config };
    store(remember);
    $("#login").hidden = true; $("#app").hidden = false;
    $("#repo-label").textContent = `${S.owner}/${S.repo} · ${S.branch}`;
    render();
  }

  function initLogin() {
    const st = loadStored(); const g = guessRepo();
    const f = $("#login-form");
    f.owner.value = (st && st.owner) || g.owner || "";
    f.repo.value = (st && st.repo) || g.repo || "";
    f.branch.value = (st && st.branch) || "";
    f.prefix.value = (st && st.prefix) || "";
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      busy($("button[type=submit]", f), "Connexion…", async () => {
        await connect({ owner: f.owner.value.trim(), repo: f.repo.value.trim(), branch: f.branch.value.trim(), prefix: f.prefix.value.trim().replace(/^\/+|\/+$/g, ""), token: f.token.value.trim() }, f.remember.checked);
        toast("Connecté à " + S.owner + "/" + S.repo);
      });
    });
    if (st && st.token) {
      busy(null, "", () => connect(st, !!localStorage.getItem(STORE_KEY)));
    }
  }

  /* ---------------- Rendu général ---------------- */
  function render() {
    $$(".adm-tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === S.tab)));
    const view = $("#view");
    if (S.tab === "projects") view.innerHTML = S.editing ? editorHTML() : projectsListHTML();
    if (S.tab === "timeline") view.innerHTML = timelineHTML();
    if (S.tab === "certs") view.innerHTML = certsHTML();
    if (S.tab === "settings") view.innerHTML = settingsHTML();
    if (S.tab === "projects" && S.editing) bindEditor();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  /* ---------------- Projets : liste ---------------- */
  function thumb(p) {
    const src = p.cover || (p.gallery && p.gallery[0] && p.gallery[0].src);
    return src ? `<img src="${esc(previewSrc(src))}" alt="" loading="lazy">` : `<span class="adm-thumb-empty">${esc((CATS[p.category] || "").slice(0, 1))}</span>`;
  }
  function projectsListHTML() {
    const P = S.data.projects;
    return `<div class="adm-head"><div><h1>Projets</h1><p class="muted">${P.length} projets · cliquez sur un projet pour le modifier et ajouter ses images.</p></div>
      <button class="btn btn-primary" data-act="new-project">+ Nouveau projet</button></div>
      <div class="adm-toolbar"><input type="search" id="p-search" placeholder="Rechercher un projet…" aria-label="Rechercher un projet">
      <select id="p-cat" aria-label="Filtrer par domaine"><option value="">Tous les domaines</option>${Object.entries(CATS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></div>
      <ul class="adm-list" id="p-list">${P.map((p, i) => `<li data-id="${esc(p.id)}" data-cat="${esc(p.category)}" data-q="${esc((p.title + " " + p.org).toLowerCase())}">
        <button class="adm-row" data-act="edit-project" data-id="${esc(p.id)}">
          <span class="adm-thumb">${thumb(p)}</span>
          <span class="adm-row-main"><strong>${esc(p.title)}</strong><span>${esc(CATS[p.category] || "")} · <em class="st st-${esc(p.status)}">${esc(STATUS[p.status] || "")}</em>${p.featured ? " · ★ à la une" : ""} · ${(p.gallery || []).length} image(s)</span>${visOf(p) !== "public" ? `<span class="adm-vis-badge vis-${visOf(p)}">${visOf(p) === "verrouille" ? "🔒 Verrouillé" : visOf(p) === "masque" ? "Masqué" : "Anonymisé"}</span>` : ""}</span>
        </button>
        <button class="icon-sm adm-lock-btn ${visOf(p) === "verrouille" ? "on" : ""}" data-act="toggle-lock" data-id="${esc(p.id)}" title="${visOf(p) === "verrouille" ? "Déverrouiller" : "Verrouiller (nom seulement)"}" aria-label="${visOf(p) === "verrouille" ? "Déverrouiller" : "Verrouiller"} ${esc(p.title)}">${visOf(p) === "verrouille" ? "🔒" : "🔓"}</button>
        <span class="adm-order"><button class="icon-sm" data-act="move-project" data-id="${esc(p.id)}" data-dir="-1" aria-label="Monter" ${i === 0 ? "disabled" : ""}>↑</button><button class="icon-sm" data-act="move-project" data-id="${esc(p.id)}" data-dir="1" aria-label="Descendre" ${i === P.length - 1 ? "disabled" : ""}>↓</button></span>
      </li>`).join("")}</ul>`;
  }
  function filterList() {
    const q = ($("#p-search") || {}).value || ""; const c = ($("#p-cat") || {}).value || "";
    $$("#p-list li").forEach((li) => { li.hidden = !((!c || li.dataset.cat === c) && (!q || li.dataset.q.includes(q.toLowerCase()))); });
  }

  /* ---------------- Projets : éditeur ---------------- */
  const EMPTY = { id: "", title: "", category: "data", org: "", period: "", status: "en-cours", role: "", featured: false, visibility: "public", lockedNote: "", summary: "", tools: [], context: "", problem: "", objectives: [], approach: [], contribution: [], results: [], resultsNote: "", cover: "", gallery: [], links: [] };
  function openEditor(id) {
    const p = id ? S.data.projects.find((x) => x.id === id) : null;
    S.editing = { isNew: !p, draft: { ...clone(EMPTY), ...(p ? clone(p) : {}) }, uploaded: [], removed: [] };
    render();
  }
  const field = (label, html, hint) => `<label class="adm-field"><span>${label}</span>${html}${hint ? `<small>${hint}</small>` : ""}</label>`;
  function editorHTML() {
    const { draft: d, isNew } = S.editing;
    const opt = (o, v) => Object.entries(o).map(([k, l]) => `<option value="${k}" ${k === v ? "selected" : ""}>${l}</option>`).join("");
    const ta = (name, val, rows = 3) => `<textarea name="${name}" rows="${rows}">${esc(Array.isArray(val) ? val.join("\n") : val)}</textarea>`;
    return `<div class="adm-head"><div><button class="btn btn-ghost" data-act="back">← Tous les projets</button><h1>${isNew ? "Nouveau projet" : esc(d.title)}</h1></div>
      <div class="btn-row">${isNew ? "" : `<a class="btn btn-secondary" target="_blank" rel="noopener" href="../projet.html?id=${encodeURIComponent(d.id)}">Voir en ligne ↗</a>`}</div></div>
      <form id="p-form" class="adm-form ${visOf(d) === "verrouille" ? "is-locked" : ""}" autocomplete="off">
        <section class="adm-card"><h2>Informations principales</h2>
          <div class="adm-grid">
            ${field("Titre du projet *", `<input name="title" required value="${esc(d.title)}">`)}
            ${field("Identifiant (adresse de la fiche)", `<input name="id" value="${esc(d.id)}" ${isNew ? "" : "readonly"} pattern="[a-z0-9\\-]+">`, isNew ? "Généré à partir du titre. Minuscules, chiffres et tirets." : "Ne peut plus être modifié (adresse de la fiche).")}
            ${field("Domaine", `<select name="category">${opt(CATS, d.category)}</select>`)}
            ${field("Statut", `<select name="status">${opt(STATUS, d.status)}</select>`)}
            ${field("Organisation", `<input name="org" value="${esc(d.org)}">`)}
            ${field("Période", `<input name="period" value="${esc(d.period)}" placeholder="ex. 2025 – 2026">`)}
            ${field("Mon rôle", `<input name="role" value="${esc(d.role)}">`)}
            ${field("Outils et technologies", `<input name="tools" value="${esc(d.tools.join(", "))}" placeholder="SQL, Google BigQuery, Google Sheets">`, "Séparés par des virgules.")}
          </div>
          <div class="adm-checks">
            <label><input type="checkbox" name="featured" ${d.featured ? "checked" : ""}> Mettre à la une (page d'accueil)</label>
          </div>
          <div class="adm-vis">
            ${field("Visibilité sur le site public", `<select name="visibility">${opt(VIS, visOf(d))}</select>`, "Verrouillé : seul le nom apparaît, avec un cadenas. Masqué : le projet n'apparaît pas du tout. Anonymisé : fiche complète avec la mention « présentation anonymisée ».")}
            <div class="adm-lock-only">${field("Phrase publique (facultatif)", `<input name="lockedNote" value="${esc(d.lockedNote || "")}" placeholder="ex. Outil interne d'automatisation des contrôles">`, "Courte phrase affichée sous le nom, sans détail confidentiel.")}</div>
          </div>
          <p class="adm-lock-only adm-lock-msg">🔒 Projet verrouillé : la description, la fiche détaillée, les images et les liens ne sont pas publiés. Ces rubriques sont masquées ci-dessous.</p>
          <div class="adm-details">${field("Résumé (1 à 2 phrases, affiché sur la carte)", ta("summary", d.summary, 2))}</div>
        </section>

        <section class="adm-card adm-details"><h2>Images du projet</h2>
          <p class="muted">Les images sont redimensionnées automatiquement (WebP, 1600 px max) puis stockées dans votre dépôt GitHub, dossier <code>assets/images/projects/${esc(d.id || "…")}/</code>. Pour un projet confidentiel, n'utilisez que des visuels anonymisés.</p>
          <div class="adm-cover">
            <div class="adm-cover-img">${d.cover ? `<img src="${esc(previewSrc(d.cover))}" alt="Couverture">` : `<span>Aucune image de couverture<br><small>La 1re image de la galerie sera utilisée.</small></span>`}</div>
            <div><h3>Image de couverture</h3><p class="muted">Affichée sur la carte du projet et en haut de la fiche. Format paysage conseillé (16/9).</p>
              <div class="btn-row"><label class="btn btn-secondary adm-file">Choisir une image<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-upload="cover" hidden></label>
              ${d.cover ? `<button type="button" class="btn btn-ghost" data-act="remove-cover">Retirer</button>` : ""}</div></div>
          </div>
          <h3 style="margin-top:1.4rem">Galerie</h3>
          <label class="adm-drop" id="drop"><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple data-upload="gallery" hidden>
            <strong>Glissez vos images ici</strong> ou cliquez pour les choisir<br><small>JPG, PNG ou WebP · plusieurs fichiers possibles</small></label>
          <div class="adm-progress" id="upload-progress" hidden></div>
          <ul class="adm-gallery">${d.gallery.map((g, i) => `<li>
            <img src="${esc(previewSrc(g.src))}" alt="">
            <input data-caption="${i}" value="${esc(g.alt)}" placeholder="Légende (décrit l'image)" aria-label="Légende de l'image ${i + 1}">
            <div class="adm-gal-actions">
              <button type="button" class="icon-sm" data-act="img-move" data-i="${i}" data-dir="-1" ${i === 0 ? "disabled" : ""} aria-label="Avant">←</button>
              <button type="button" class="icon-sm" data-act="img-move" data-i="${i}" data-dir="1" ${i === d.gallery.length - 1 ? "disabled" : ""} aria-label="Après">→</button>
              <button type="button" class="icon-sm" data-act="img-cover" data-i="${i}" title="Utiliser comme couverture">★</button>
              <button type="button" class="icon-sm danger" data-act="img-remove" data-i="${i}" aria-label="Supprimer">✕</button>
            </div></li>`).join("")}</ul>
        </section>

        <section class="adm-card adm-details"><h2>Fiche détaillée</h2>
          <p class="muted">Pour les listes, écrivez un élément par ligne. Un champ vide s'affiche « À compléter » (ou est masqué selon vos réglages).</p>
          ${field("1. Contexte", ta("context", d.context))}
          ${field("2. Problématique", ta("problem", d.problem))}
          ${field("3. Objectifs (un par ligne)", ta("objectives", d.objectives))}
          ${field("4. Approche et méthodologie (une étape par ligne)", ta("approach", d.approach, 4))}
          ${field("6. Contribution personnelle (une par ligne)", ta("contribution", d.contribution))}
          ${field("7. Résultats documentés ou livrables (un par ligne)", ta("results", d.results), "Uniquement des résultats mesurés ou des livrables vérifiables.")}
          ${field("Note sous les résultats (facultatif)", `<input name="resultsNote" value="${esc(d.resultsNote)}" placeholder="ex. Les pourcentages sont des objectifs, pas des résultats.">`)}
        </section>

        <section class="adm-card adm-details"><h2>9. Liens (GitHub, démonstration, site)</h2>
          <div id="links">${d.links.map((l, i) => `<div class="adm-link-row"><input data-link-label="${i}" value="${esc(l.label)}" placeholder="Libellé (ex. Voir sur GitHub)"><input data-link-url="${i}" value="${esc(l.url)}" placeholder="https://…" type="url"><button type="button" class="icon-sm danger" data-act="link-remove" data-i="${i}" aria-label="Supprimer le lien">✕</button></div>`).join("")}</div>
          <button type="button" class="btn btn-ghost" data-act="link-add">+ Ajouter un lien</button>
        </section>

        <div class="adm-savebar">
          ${isNew ? "<span></span>" : `<button type="button" class="btn btn-ghost danger" data-act="delete-project">Supprimer ce projet</button>`}
          <div class="btn-row"><button type="button" class="btn btn-secondary" data-act="back">Annuler</button><button type="submit" class="btn btn-primary">Enregistrer et publier</button></div>
        </div>
      </form>`;
  }
  /* Recopie le formulaire dans le brouillon (avant de re-rendre ou d'enregistrer). */
  function syncDraft() {
    const f = $("#p-form"); if (!f) return; const d = S.editing.draft;
    ["title", "category", "status", "org", "period", "role", "summary", "context", "problem", "resultsNote"].forEach((k) => { d[k] = f[k].value.trim(); });
    if (S.editing.isNew) d.id = slug(f.id.value || d.title);
    d.tools = f.tools.value.split(",").map((x) => x.trim()).filter(Boolean);
    ["objectives", "approach", "contribution", "results"].forEach((k) => { d[k] = lines(f[k].value); });
    d.featured = f.featured.checked; d.visibility = f.visibility.value; d.lockedNote = f.lockedNote.value.trim(); delete d.confidential;
    $$("[data-caption]", f).forEach((i) => { d.gallery[+i.dataset.caption].alt = i.value.trim(); });
    $$("[data-link-label]", f).forEach((i) => { d.links[+i.dataset.linkLabel].label = i.value.trim(); });
    $$("[data-link-url]", f).forEach((i) => { d.links[+i.dataset.linkUrl].url = i.value.trim(); });
  }
  function rerenderEditor() { syncDraft(); const y = window.scrollY; render(); window.scrollTo({ top: y, behavior: "instant" }); }

  async function handleUploads(files, kind) {
    syncDraft(); const d = S.editing.draft;
    if (!d.id) { toast("Saisissez d'abord le titre du projet.", "err"); return; }
    if (S.editing.isNew && S.data.projects.some((p) => p.id === d.id)) { toast("Un projet avec cet identifiant existe déjà. Modifiez le titre ou l'identifiant.", "err"); return; }
    const list = Array.from(files); const prog = $("#upload-progress"); let done = 0;
    if (prog) { prog.hidden = false; prog.textContent = `Envoi de ${list.length} image(s)…`; }
    for (const file of list) {
      try {
        const path = await uploadImage(file, `assets/images/projects/${d.id}`, kind === "cover" ? "couverture" : "");
        S.editing.uploaded.push(path);
        if (kind === "cover") { if (d.cover) S.editing.removed.push(d.cover); d.cover = path; }
        else d.gallery.push({ src: path, alt: "" });
        done++; if (prog) prog.textContent = `${done} / ${list.length} image(s) envoyée(s)…`;
      } catch (e) { toast(e.message, "err"); }
    }
    rerenderEditor();
    if (done) toast(`${done} image(s) ajoutée(s). Pensez à cliquer sur « Enregistrer et publier ».`);
  }

  function bindEditor() {
    const f = $("#p-form");
    if (S.editing.isNew) f.title.addEventListener("input", () => { if (!f.id.dataset.touched) f.id.value = slug(f.title.value); });
    f.id && f.id.addEventListener("input", () => { f.id.dataset.touched = "1"; });
    f.visibility.addEventListener("change", () => { f.classList.toggle("is-locked", f.visibility.value === "verrouille"); if (f.visibility.value === "verrouille") f.featured.checked = false; });
    $$("[data-upload]", f).forEach((inp) => inp.addEventListener("change", () => { if (inp.files.length) handleUploads(inp.files, inp.dataset.upload); }));
    const drop = $("#drop");
    ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
    ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
    drop.addEventListener("drop", (e) => { if (e.dataTransfer.files.length) handleUploads(e.dataTransfer.files, "gallery"); });
    f.addEventListener("submit", (e) => { e.preventDefault(); busy($("button[type=submit]", f), "Enregistrement…", saveProject); });
  }

  async function saveProject() {
    syncDraft(); const ed = S.editing; const d = ed.draft;
    if (!d.title) throw new Error("Le titre est obligatoire.");
    if (!/^[a-z0-9-]+$/.test(d.id)) throw new Error("Identifiant invalide (minuscules, chiffres et tirets).");
    d.links = d.links.filter((l) => l.url);
    let toSave = d;
    if (d.visibility === "verrouille") {
      if (hasDetails(d) && !confirm(LOCK_WARN)) return;
      ed.removed.push(...imagesOf(d)); toSave = stripLocked(d);
    }
    await updateJSON("projects", (list) => {
      const i = list.findIndex((p) => p.id === d.id);
      if (ed.isNew) { if (i >= 0) throw new Error("Un projet avec cet identifiant existe déjà."); list.unshift(toSave); }
      else if (i >= 0) list[i] = toSave; else list.unshift(toSave);
      return list;
    }, `${ed.isNew ? "Ajout" : "Mise à jour"} du projet « ${d.title} »`);
    for (const p of new Set(ed.removed)) { if (!JSON.stringify(toSave).includes(p)) await deleteFile(p, "Suppression d'une image").catch(() => {}); }
    S.editing = null; render(); toast(PUBLISHED);
  }
  async function cancelEditor() {
    const ed = S.editing; if (!ed) return;
    const orphan = ed.uploaded.filter((p) => !JSON.stringify(S.data.projects).includes(p));
    if (orphan.length && !confirm(`Annuler supprimera les ${orphan.length} image(s) envoyée(s) et non enregistrée(s). Continuer ?`)) return;
    S.editing = null; render();
    for (const p of orphan) await deleteFile(p, "Suppression d'une image non utilisée").catch(() => {});
  }
  async function deleteProject(btn) {
    const d = S.editing.draft;
    if (!confirm(`Supprimer définitivement le projet « ${d.title} » et ses images ?`)) return;
    await busy(btn, "Suppression…", async () => {
      const orig = S.data.projects.find((p) => p.id === d.id) || d;
      await updateJSON("projects", (list) => list.filter((p) => p.id !== d.id), `Suppression du projet « ${d.title} »`);
      const imgs = [orig.cover, ...(orig.gallery || []).map((g) => g.src), ...S.editing.uploaded].filter((x) => x && x.startsWith("assets/images/projects/"));
      for (const p of new Set(imgs)) await deleteFile(p, "Suppression d'une image").catch(() => {});
      S.editing = null; render(); toast("Projet supprimé. " + PUBLISHED);
    });
  }

  /* ---------------- Parcours et formation ---------------- */
  const pillarOpt = (v) => Object.entries(CATS).map(([k, l]) => `<option value="${k}" ${k === v ? "selected" : ""}>${l}</option>`).join("");
  function timelineHTML() {
    const T = S.data.profile.timeline || []; const E = S.data.profile.education || [];
    return `<div class="adm-head"><div><h1>Parcours et formation</h1><p class="muted">Chronologie de la page « À propos » et diplômes de la page « Formation ».</p></div></div>
      <form id="tl-form" class="adm-form">
      <section class="adm-card"><h2>Chronologie</h2>
        <div id="tl-rows">${T.map((t, i) => `<details class="adm-item" ${i === 0 ? "open" : ""}><summary><strong>${esc(t.title || "Nouvelle étape")}</strong><span>${esc(t.date)} · ${t.type === "edu" ? "Formation" : "Expérience"}</span></summary>
          <div class="adm-grid">
            ${field("Type", `<select data-tl="type" data-i="${i}"><option value="exp" ${t.type === "exp" ? "selected" : ""}>Expérience</option><option value="edu" ${t.type === "edu" ? "selected" : ""}>Formation</option></select>`)}
            ${field("Dates", `<input data-tl="date" data-i="${i}" value="${esc(t.date)}">`)}
            ${field("Intitulé", `<input data-tl="title" data-i="${i}" value="${esc(t.title)}">`)}
            ${field("Organisation · lieu", `<input data-tl="org" data-i="${i}" value="${esc(t.org)}">`)}
            ${field("Couleur (domaine)", `<select data-tl="pillar" data-i="${i}">${pillarOpt(t.pillar)}</select>`)}
          </div>
          ${field("Missions (une par ligne)", `<textarea data-tl="items" data-i="${i}" rows="4">${esc((t.items || []).join("\n"))}</textarea>`)}
          <div class="btn-row"><button type="button" class="icon-sm" data-act="tl-move" data-i="${i}" data-dir="-1">↑</button><button type="button" class="icon-sm" data-act="tl-move" data-i="${i}" data-dir="1">↓</button><button type="button" class="btn btn-ghost danger" data-act="tl-remove" data-i="${i}">Supprimer cette étape</button></div>
        </details>`).join("")}</div>
        <button type="button" class="btn btn-ghost" data-act="tl-add">+ Ajouter une étape</button>
      </section>
      <section class="adm-card"><h2>Diplômes et formations</h2>
        ${E.map((e, i) => `<div class="adm-edu-row">
          <input data-edu="year" data-i="${i}" value="${esc(e.year)}" placeholder="Année" aria-label="Année">
          <input data-edu="title" data-i="${i}" value="${esc(e.title)}" placeholder="Diplôme" aria-label="Diplôme">
          <input data-edu="school" data-i="${i}" value="${esc(e.school)}" placeholder="Établissement" aria-label="Établissement">
          <label class="adm-mini"><input type="checkbox" data-edu="featured" data-i="${i}" ${e.featured ? "checked" : ""}> Mis en avant</label>
          <button type="button" class="icon-sm danger" data-act="edu-remove" data-i="${i}" aria-label="Supprimer">✕</button></div>`).join("")}
        <button type="button" class="btn btn-ghost" data-act="edu-add">+ Ajouter un diplôme</button>
      </section>
      <div class="adm-savebar"><span></span><button type="submit" class="btn btn-primary">Enregistrer et publier</button></div></form>`;
  }
  function syncTimeline() {
    const P = S.data.profile;
    $$("[data-tl]").forEach((el) => { const t = P.timeline[+el.dataset.i]; const k = el.dataset.tl; t[k] = k === "items" ? lines(el.value) : el.value.trim(); });
    $$("[data-edu]").forEach((el) => { const e = P.education[+el.dataset.i]; const k = el.dataset.edu; e[k] = k === "featured" ? el.checked : el.value.trim(); });
  }

  /* ---------------- Certifications ---------------- */
  function certsHTML() {
    const C = S.data.profile.certifications || [];
    const total = C.reduce((a, c) => a + c.items.length, 0);
    return `<div class="adm-head"><div><h1>Certifications</h1><p class="muted">${total} certifications · ajoutez les liens de vérification (Coursera, Credly…) pour afficher un bouton « Vérifier ».</p></div></div>
      <form id="c-form" class="adm-form">
      ${C.map((cat, ci) => `<section class="adm-card">
        <div class="adm-grid"><label class="adm-field"><span>Catégorie</span><input data-cat="category" data-ci="${ci}" value="${esc(cat.category)}"></label>
        <label class="adm-field"><span>Couleur</span><select data-cat="pillar" data-ci="${ci}">${pillarOpt(cat.pillar)}</select></label></div>
        <div class="adm-cert-head"><span>Intitulé</span><span>Organisme</span><span>Année</span><span>Lien de vérification</span><span></span></div>
        ${cat.items.map((it, ii) => `<div class="adm-cert-row">
          <input data-ci="${ci}" data-ii="${ii}" data-k="title" value="${esc(it.title)}" aria-label="Intitulé">
          <input data-ci="${ci}" data-ii="${ii}" data-k="org" value="${esc(it.org)}" aria-label="Organisme">
          <input data-ci="${ci}" data-ii="${ii}" data-k="year" value="${esc(it.year)}" aria-label="Année">
          <input data-ci="${ci}" data-ii="${ii}" data-k="verifyUrl" value="${esc(it.verifyUrl)}" placeholder="https://…" type="url" aria-label="Lien de vérification">
          <button type="button" class="icon-sm danger" data-act="cert-remove" data-ci="${ci}" data-ii="${ii}" aria-label="Supprimer">✕</button></div>`).join("")}
        <div class="btn-row"><button type="button" class="btn btn-ghost" data-act="cert-add" data-ci="${ci}">+ Ajouter une certification</button>
        ${cat.items.length ? "" : `<button type="button" class="btn btn-ghost danger" data-act="cat-remove" data-ci="${ci}">Supprimer la catégorie</button>`}</div>
      </section>`).join("")}
      <button type="button" class="btn btn-ghost" data-act="cat-add">+ Ajouter une catégorie</button>
      <div class="adm-savebar"><span></span><button type="submit" class="btn btn-primary">Enregistrer et publier</button></div></form>`;
  }
  function syncCerts() {
    const C = S.data.profile.certifications;
    $$("[data-cat]").forEach((el) => { C[+el.dataset.ci][el.dataset.cat] = el.value.trim(); });
    $$("[data-ii]").forEach((el) => { if (el.dataset.k) C[+el.dataset.ci].items[+el.dataset.ii][el.dataset.k] = el.value.trim(); });
  }

  /* ---------------- Réglages ---------------- */
  function settingsHTML() {
    const c = S.data.config;
    return `<div class="adm-head"><div><h1>Réglages</h1><p class="muted">Liens de contact, photo, CV et affichage.</p></div></div>
      <form id="s-form" class="adm-form">
      <section class="adm-card"><h2>Contact et liens</h2><div class="adm-grid">
        ${field("E-mail", `<input name="email" type="email" value="${esc(c.email)}">`)}
        ${field("LinkedIn", `<input name="linkedinUrl" type="url" value="${esc(c.linkedinUrl)}">`)}
        ${field("GitHub", `<input name="githubUrl" type="url" value="${esc(c.githubUrl)}" placeholder="https://github.com/votre-pseudo">`, "Vide = boutons GitHub masqués.")}
        ${field("Formulaire de contact (Formspree)", `<input name="formEndpoint" type="url" value="${esc(c.formEndpoint)}" placeholder="https://formspree.io/f/…">`, "Vide = seul le bouton e-mail est proposé.")}
      </div>
      <label class="adm-checks"><span><input type="checkbox" name="showPlaceholders" ${c.showPlaceholders !== false ? "checked" : ""}> Afficher les encadrés « À compléter » sur le site public</span></label>
      <p class="muted" style="margin-top:.5rem">Décochez cette case avant de diffuser votre portfolio : les rubriques vides seront masquées.</p>
      <div class="adm-savebar"><span></span><button type="submit" class="btn btn-primary">Enregistrer et publier</button></div></section>
      </form>
      <section class="adm-card"><h2>Photo de profil</h2>
        <div class="adm-cover"><div class="adm-cover-img round"><img src="${esc(previewSrc(c.photoPath || "assets/images/photo-max-hounza.webp"))}" alt="Photo actuelle"></div>
        <div><p class="muted">Photo carrée conseillée. Elle est redimensionnée automatiquement.</p>
        <label class="btn btn-secondary adm-file">Remplacer la photo<input type="file" accept="image/png,image/jpeg,image/webp" id="photo-input" hidden></label></div></div>
      </section>
      <section class="adm-card"><h2>CV téléchargeable</h2>
        <p class="muted">Le fichier remplace <code>${esc(c.cvPath)}</code>. Utilisez une version publique, <strong>sans numéro de téléphone ni adresse personnelle</strong>.</p>
        <div class="btn-row"><a class="btn btn-ghost" href="../${esc(c.cvPath)}" target="_blank" rel="noopener">Voir le CV actuel ↗</a>
        <label class="btn btn-secondary adm-file">Remplacer le CV (PDF)<input type="file" accept="application/pdf" id="cv-input" hidden></label></div>
      </section>
      <section class="adm-card"><h2>Sauvegarde</h2><p class="muted">Téléchargez une copie de tout le contenu du site (projets, parcours, certifications, réglages).</p>
        <button type="button" class="btn btn-secondary" data-act="backup">Télécharger une sauvegarde</button></section>`;
  }

  /* ---------------- Actions (délégation) ---------------- */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const a = b.dataset.act; const i = +b.dataset.i;
    const P = S.data.profile;
    if (a === "new-project") openEditor(null);
    if (a === "edit-project") openEditor(b.dataset.id);
    if (a === "back") cancelEditor();
    if (a === "delete-project") deleteProject(b);
    if (a === "toggle-lock") busy(b, "…", async () => {
      const id = b.dataset.id; const cur = S.data.projects.find((p) => p.id === id); if (!cur) return;
      const lock = visOf(cur) !== "verrouille";
      if (lock && hasDetails(cur) && !confirm(LOCK_WARN)) return;
      let imgs = [];
      await updateJSON("projects", (list) => list.map((p) => {
        if (p.id !== id) return p;
        if (lock) { imgs = imagesOf(p); return stripLocked(p); }
        return { ...clone(EMPTY), ...p, visibility: "public" };
      }), `${lock ? "Verrouillage" : "Déverrouillage"} du projet « ${cur.title} »`);
      for (const x of imgs) await deleteFile(x, "Suppression d'une image (projet verrouillé)").catch(() => {});
      render(); toast((lock ? "Projet verrouillé. " : "Projet déverrouillé : complétez sa fiche. ") + PUBLISHED);
    });
    if (a === "move-project") busy(null, "", async () => {
      const id = b.dataset.id; const dir = +b.dataset.dir;
      await updateJSON("projects", (list) => { const k = list.findIndex((p) => p.id === id); const j = k + dir; if (k < 0 || j < 0 || j >= list.length) return list; [list[k], list[j]] = [list[j], list[k]]; return list; }, "Réorganisation des projets");
      render(); toast("Ordre enregistré. " + PUBLISHED);
    });
    const ed = S.editing;
    if (ed && ["img-move", "img-cover", "img-remove", "remove-cover", "link-add", "link-remove"].includes(a)) {
      syncDraft(); const g = ed.draft.gallery;
      if (a === "img-move") { const j = i + +b.dataset.dir; [g[i], g[j]] = [g[j], g[i]]; }
      if (a === "img-cover") { ed.draft.cover = g[i].src; }
      if (a === "img-remove") { const [x] = g.splice(i, 1); if (ed.draft.cover === x.src) ed.draft.cover = ""; ed.removed.push(x.src); }
      if (a === "remove-cover") { ed.removed.push(ed.draft.cover); ed.draft.cover = ""; }
      if (a === "link-add") ed.draft.links.push({ label: "", url: "" });
      if (a === "link-remove") ed.draft.links.splice(i, 1);
      const y = window.scrollY; render(); window.scrollTo({ top: y, behavior: "instant" });
    }
    if (["tl-add", "tl-remove", "tl-move", "edu-add", "edu-remove"].includes(a)) {
      syncTimeline();
      if (a === "tl-add") P.timeline.unshift({ type: "exp", date: "", title: "", org: "", pillar: "data", items: [] });
      if (a === "tl-remove" && confirm("Supprimer cette étape ?")) P.timeline.splice(i, 1);
      if (a === "tl-move") { const j = i + +b.dataset.dir; if (j >= 0 && j < P.timeline.length) [P.timeline[i], P.timeline[j]] = [P.timeline[j], P.timeline[i]]; }
      if (a === "edu-add") P.education.unshift({ year: "", title: "", school: "" });
      if (a === "edu-remove") P.education.splice(i, 1);
      const y = window.scrollY; render(); window.scrollTo({ top: y, behavior: "instant" }); toast("Modification en attente : cliquez sur « Enregistrer et publier ».", "info");
    }
    if (["cert-add", "cert-remove", "cat-add", "cat-remove"].includes(a)) {
      syncCerts(); const C = P.certifications; const ci = +b.dataset.ci;
      if (a === "cert-add") C[ci].items.push({ title: "", org: "", year: "", verifyUrl: "" });
      if (a === "cert-remove") C[ci].items.splice(+b.dataset.ii, 1);
      if (a === "cat-add") C.push({ category: "Nouvelle catégorie", pillar: "data", items: [] });
      if (a === "cat-remove") C.splice(ci, 1);
      const y = window.scrollY; render(); window.scrollTo({ top: y, behavior: "instant" }); toast("Modification en attente : cliquez sur « Enregistrer et publier ».", "info");
    }
    if (a === "backup") {
      const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), ...S.data }, null, 2)], { type: "application/json" });
      const u = URL.createObjectURL(blob); const l = document.createElement("a"); l.href = u; l.download = "sauvegarde-portfolio-" + new Date().toISOString().slice(0, 10) + ".json"; l.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
    }
  });

  document.addEventListener("input", (e) => { if (e.target.id === "p-search") filterList(); });
  document.addEventListener("change", (e) => {
    if (e.target.id === "p-cat") filterList();
    if (e.target.id === "photo-input" && e.target.files[0]) busy(null, "", async () => {
      const path = await uploadImage(e.target.files[0], "assets/images", "photo-profil", 720);
      const old = S.data.config.photoPath;
      await updateJSON("config", (c) => { c.photoPath = path; return c; }, "Nouvelle photo de profil");
      if (old && /photo-profil-/.test(old)) await deleteFile(old, "Suppression de l'ancienne photo").catch(() => {});
      render(); toast("Photo remplacée. " + PUBLISHED);
    });
    if (e.target.id === "cv-input" && e.target.files[0]) busy(null, "", async () => {
      const f = e.target.files[0];
      if (f.type !== "application/pdf") throw new Error("Le CV doit être un fichier PDF.");
      if (f.size > 10 * 1024 * 1024) throw new Error("Le PDF dépasse 10 Mo.");
      const p = S.data.config.cvPath; const sha = await getSha(p);
      await putFile(p, await blobToB64(f), "Mise à jour du CV", sha);
      toast("CV remplacé. " + PUBLISHED);
    });
  });
  document.addEventListener("submit", (e) => {
    const f = e.target; const btn = $("button[type=submit]", f);
    if (f.id === "tl-form") { e.preventDefault(); busy(btn, "Enregistrement…", async () => { syncTimeline(); const { timeline, education } = S.data.profile; await updateJSON("profile", (d) => ({ ...d, timeline, education }), "Mise à jour du parcours"); toast(PUBLISHED); }); }
    if (f.id === "c-form") { e.preventDefault(); busy(btn, "Enregistrement…", async () => { syncCerts(); const { certifications } = S.data.profile; await updateJSON("profile", (d) => ({ ...d, certifications }), "Mise à jour des certifications"); render(); toast(PUBLISHED); }); }
    if (f.id === "s-form") { e.preventDefault(); busy(btn, "Enregistrement…", async () => {
      const vals = { email: f.email.value.trim(), linkedinUrl: f.linkedinUrl.value.trim(), githubUrl: f.githubUrl.value.trim(), formEndpoint: f.formEndpoint.value.trim(), showPlaceholders: f.showPlaceholders.checked };
      await updateJSON("config", (c) => ({ ...c, ...vals }), "Mise à jour des réglages"); toast(PUBLISHED); }); }
  });

  document.addEventListener("DOMContentLoaded", () => {
    $$(".adm-tabs button").forEach((b) => b.addEventListener("click", () => {
      if (S.editing && !confirm("Quitter l'édition du projet sans enregistrer ?")) return;
      if (S.editing) cancelEditor();
      S.tab = b.dataset.tab; S.editing = null; render();
    }));
    $("#logout").addEventListener("click", logout);
    window.addEventListener("beforeunload", (e) => { if (S.editing) { e.preventDefault(); e.returnValue = ""; } });
    initLogin();
  });
})();
