(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const THEME_KEY = "animedex-theme";
  const FAVORITES_KEY = "animedex-favorites";
  const API_BASE = "https://api.jikan.moe/v4";
  const placeholder = "assets/images/placeholder.svg";

  function getFavorites() {
    try { const data = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]"); return Array.isArray(data) ? data : []; }
    catch { return []; }
  }
  function saveFavorites(items) { localStorage.setItem(FAVORITES_KEY, JSON.stringify(items)); }
  function isFavorite(id) { return getFavorites().some(item => Number(item.mal_id) === Number(id)); }
  function toggleFavorite(character) {
    const items = getFavorites();
    const exists = items.some(item => Number(item.mal_id) === Number(character.mal_id));
    const next = exists ? items.filter(item => Number(item.mal_id) !== Number(character.mal_id)) : [character, ...items];
    saveFavorites(next);
    return !exists;
  }
  function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
  }
  function safeImage(character) {
    return character?.images?.webp?.image_url || character?.images?.jpg?.image_url || placeholder;
  }
  function characterCard(character) {
    const id = Number(character.mal_id);
    const name = escapeHTML(character.name || "Unknown character");
    const about = escapeHTML((character.about || "").replace(/\s+/g, " ").slice(0, 100));
    const image = escapeHTML(safeImage(character));
    const favorite = isFavorite(id);
    return `<article class="character-card">
      <a class="character-image-link" href="character.html?id=${encodeURIComponent(id)}" aria-label="View ${name}">
        <img class="character-image" src="${image}" alt="${name}" loading="lazy" onerror="this.onerror=null;this.src='${placeholder}'">
        <span class="image-overlay">View profile <span>↗</span></span>
      </a>
      <div class="character-card-info"><div class="card-title-row"><a class="character-name" href="character.html?id=${encodeURIComponent(id)}">${name}</a>
      <button class="favorite-button ${favorite ? "is-active" : ""}" data-favorite-id="${id}" aria-label="${favorite ? "Remove from" : "Add to"} favorites" title="${favorite ? "Remove from favorites" : "Add to favorites"}">${favorite ? "♥" : "♡"}</button></div>
      <p class="character-description">${about || "Discover this character's profile and details."}</p></div></article>`;
  }
  function renderCards(container, characters, emptyText = "No characters found.") {
    if (!container) return;
    container.innerHTML = characters.length ? characters.map(characterCard).join("") : `<div class="empty-state">${escapeHTML(emptyText)}</div>`;
  }
  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
    const button = $("#theme-toggle");
    if (button) { button.textContent = theme === "dark" ? "☼" : "◐"; button.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme"); }
  }
  function initShell() {
    const header = $("#site-header");
    if (header) header.innerHTML = `<header class="site-header"><div class="container nav-wrap">
      <a class="brand" href="index.html"><span class="brand-mark">ア</span><span>ANIME<span class="brand-light">DEX</span></span></a>
      <nav class="main-nav" aria-label="Main navigation"><a href="index.html">Home</a><a href="characters.html">Characters</a><a href="favorites.html">Favorites <span class="nav-count" id="nav-count"></span></a><a href="about.html">How it's built</a><a href="work.html">Work with me</a></nav>
      <button id="theme-toggle" class="theme-toggle" type="button" aria-label="Switch theme">◐</button>
      <button id="mobile-menu" class="mobile-menu" type="button" aria-label="Open navigation" aria-expanded="false">☰</button>
    </div></header>`;
    const footer = $("#site-footer");
    if (footer) footer.innerHTML = `<footer class="site-footer"><div class="container footer-inner"><a class="brand footer-brand" href="index.html"><span class="brand-mark">ア</span><span>ANIME<span class="brand-light">DEX</span></span></a><p>Discover the world behind every character.</p><div class="footer-meta"><span class="footer-copy">נבנה על ידי <strong>shahafavitan</strong></span><a href="https://discord.com/users/1573739254134218925" target="_blank" rel="noopener noreferrer">Discord ↗</a></div></div></footer>`;
    const current = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".main-nav a").forEach(link => { if (link.getAttribute("href") === current) link.classList.add("active"); });
    const theme = localStorage.getItem(THEME_KEY) || "light";
    setTheme(theme);
    $("#theme-toggle")?.addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
    $("#mobile-menu")?.addEventListener("click", () => {
      const nav = $(".main-nav"); const expanded = nav.classList.toggle("is-open");
      $("#mobile-menu").setAttribute("aria-expanded", String(expanded));
    });
    updateNavCount();
  }
  function updateNavCount() { const count = $("#nav-count"); if (count) count.textContent = getFavorites().length || ""; }
  const apiCache = new Map();
  let lastApiRequest = 0;
  let apiQueue = Promise.resolve();
  async function api(path) {
    const cacheKey = path;
    const cached = apiCache.get(cacheKey);
    if (cached && Date.now() - cached.time < 5 * 60 * 1000) return cached.value;

    const run = async () => {
      const wait = Math.max(0, 420 - (Date.now() - lastApiRequest));
      if (wait) await new Promise(resolve => setTimeout(resolve, wait));
      lastApiRequest = Date.now();

      const url = `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
      let lastError;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 15000);
          let response;
          try {
            response = await fetch(url, {
              method: "GET",
              mode: "cors",
              cache: "no-store",
              headers: { "Accept": "application/json" },
              signal: controller.signal
            });
          } finally { clearTimeout(timeout); }

          if (response.status === 429 || response.status === 503) {
            if (attempt < 2) {
              await new Promise(resolve => setTimeout(resolve, 1400 * (attempt + 1)));
              continue;
            }
            throw new Error("Jikan is temporarily busy (HTTP " + response.status + "). Wait 20–30 seconds and try again.");
          }
          if (!response.ok) throw new Error("Jikan API returned HTTP " + response.status + ".");
          const json = await response.json();
          if (!json || !Array.isArray(json.data) && !json.data) throw new Error("Jikan returned an unexpected response.");
          apiCache.set(cacheKey, { time: Date.now(), value: json });
          try { localStorage.setItem("animedex-cache:" + cacheKey, JSON.stringify({ time: Date.now(), value: json })); } catch {}
          return json;
        } catch (error) {
          lastError = error;
          if (error.name === "AbortError") lastError = new Error("The request timed out. Check your connection and try again.");
          if (attempt < 2 && (error instanceof TypeError || error.name === "AbortError")) {
            await new Promise(resolve => setTimeout(resolve, 700 * (attempt + 1)));
            continue;
          }
          break;
        }
      }
      // Use a recent browser cache when the API is temporarily unavailable.
      try {
        const saved = JSON.parse(localStorage.getItem("animedex-cache:" + cacheKey) || "null");
        if (saved?.value && Date.now() - saved.time < 24 * 60 * 60 * 1000) return saved.value;
      } catch {}
      if (lastError instanceof TypeError) {
        throw new Error("Could not connect to Jikan. Open the site through GitHub Pages or VS Code Live Server (not by double-clicking index.html), then check your internet connection.");
      }
      throw lastError || new Error("Could not load data from Jikan. Please try again.");
    };

    const request = apiQueue.then(run, run);
    apiQueue = request.catch(() => {});
    return request;
  }
  function showError(element, error) { if (element) { element.textContent = error?.message || "Something went wrong. Please try again."; element.hidden = false; } }
  function hideError(element) { if (element) { element.hidden = true; element.textContent = ""; } }

  document.addEventListener("click", event => {
    const button = event.target.closest("[data-favorite-id]");
    if (!button) return;
    const id = Number(button.dataset.favoriteId);
    const card = button.closest(".character-card");
    const name = card?.querySelector(".character-name")?.textContent || "Character";
    const image = card?.querySelector("img")?.src || placeholder;
    const description = card?.querySelector(".character-description")?.textContent || "";
    toggleFavorite({ mal_id: id, name, images: { jpg: { image_url: image } }, about: description });
    const active = isFavorite(id);
    button.classList.toggle("is-active", active);
    button.textContent = active ? "♥" : "♡";
    button.title = active ? "Remove from favorites" : "Add to favorites";
    button.setAttribute("aria-label", active ? "Remove from favorites" : "Add to favorites");
    updateNavCount();
    document.dispatchEvent(new CustomEvent("animedex:favorites-changed"));
  });

  window.ANIMEDEX = { $, api, escapeHTML, safeImage, characterCard, renderCards, getFavorites, saveFavorites, isFavorite, toggleFavorite, showError, hideError, placeholder };
  document.addEventListener("DOMContentLoaded", initShell);
})();