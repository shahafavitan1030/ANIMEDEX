document.addEventListener("DOMContentLoaded", async () => {
  const { $, api, escapeHTML, safeImage, isFavorite, showError } = window.ANIMEDEX;
  const id = new URLSearchParams(location.search).get("id");
  const content = $("#profile-content"), error = $("#profile-error");
  if (!id || !/^\d+$/.test(id)) {
    content.innerHTML = "";
    showError(error, new Error("No valid character ID was provided. Return to the character library and choose a character."));
    return;
  }
  try {
    const result = await api(`/characters/${id}/full`);
    const c = result.data;
    document.title = `${c.name} — ANIMEDEX`;

    const firstAnime = (c.anime || []).find(item => item.anime?.mal_id);
    let animePictures = [];
    if (firstAnime) {
      try {
        const visualData = await api(`/anime/${firstAnime.anime.mal_id}/pictures`);
        animePictures = (visualData.data || []).map(item => item.jpg?.large_image_url || item.jpg?.image_url || item.webp?.large_image_url || item.webp?.image_url).filter(Boolean).slice(0, 4);
      } catch {}
    }
    let characterPictures = [];
    try {
      const pictureData = await api(`/characters/${id}/pictures`);
      characterPictures = (pictureData.data || []).map(item => item.jpg?.large_image_url || item.jpg?.image_url || item.webp?.image_url).filter(Boolean).slice(0, 8);
    } catch {}

    const image = escapeHTML(safeImage(c));
    const nicknames = (c.nicknames || []).map(escapeHTML).join(", ");
    const about = escapeHTML(c.about || "No biography is available for this character yet.").replace(/\n/g, "<br>");
    const favorites = Number(c.favorites || 0).toLocaleString();
    const anime = (c.anime || []).slice(0, 8).map(item => `<a class="tag tag-link" href="characters.html?q=${encodeURIComponent(item.anime?.title || "")}">${escapeHTML(item.anime?.title || "Anime")}</a>`).join("");
    const manga = (c.manga || []).slice(0, 5).map(item => `<span class="tag">${escapeHTML(item.manga?.title || "Manga")}</span>`).join("");
    const visual = animePictures[0] || characterPictures[0] || image;
    const gallery = [...new Set([image, ...characterPictures])].slice(0, 7);
    const galleryHTML = gallery.map((src, index) => `<button class="gallery-thumb ${index === 0 ? "selected" : ""}" type="button" data-gallery-src="${escapeHTML(src)}" aria-label="Show character image ${index + 1}"><img src="${escapeHTML(src)}" alt="" loading="lazy"></button>`).join("");

    content.innerHTML = `
      <section class="cinema-banner" style="--banner-image:url('${visual.replace(/'/g, "%27")}')">
        <div class="cinema-banner-content"><span class="eyebrow">FEATURED FROM THE SERIES</span><p>${escapeHTML(firstAnime?.anime?.title || "CHARACTER ARTWORK")}</p><span class="cinema-caption">SERIES VISUAL · ARTWORK FROM THE RELATED ANIME</span></div>
      </section>
      <section class="profile-layout profile-layout-new">
        <div class="profile-media-column">
          <div class="profile-image-wrap"><img id="main-character-image" class="profile-image" src="${image}" alt="${escapeHTML(c.name)}" onerror="this.onerror=null;this.src='assets/images/placeholder.svg'"><div class="profile-image-caption"><span>CHARACTER PORTRAIT</span><span>#${id}</span></div></div>
          ${gallery.length > 1 ? `<div class="character-gallery"><div class="gallery-heading"><span>MORE CHARACTER ART</span><span>${gallery.length} IMAGES</span></div><div class="gallery-strip">${galleryHTML}</div></div>` : ""}
        </div>
        <div class="profile-details"><span class="eyebrow">CHARACTER DATABASE / PROFILE</span><h1>${escapeHTML(c.name)}</h1>
        ${c.name_kanji ? `<p class="kanji">${escapeHTML(c.name_kanji)}</p>` : ""}
        ${nicknames ? `<p class="profile-nicknames">${nicknames}</p>` : ""}
        <div class="profile-stats"><div><strong>${favorites}</strong><span>FAVORITES</span></div><div><strong>${(c.anime || []).length}</strong><span>ANIME</span></div><div><strong>${(c.manga || []).length}</strong><span>MANGA</span></div></div>
        <button class="button ${isFavorite(c.mal_id) ? "button-outline" : "button-dark"} profile-favorite" data-favorite-id="${c.mal_id}">${isFavorite(c.mal_id) ? "♥ Saved to favorites" : "♡ Add to favorites"}</button>
        <div class="profile-bio"><span class="eyebrow">ABOUT THE CHARACTER</span><p class="profile-about">${about}</p></div>
        ${anime ? `<div class="profile-related"><h3>Appears in anime</h3><div class="tag-list">${anime}</div></div>` : ""}
        ${manga ? `<div class="profile-related"><h3>Related manga</h3><div class="tag-list">${manga}</div></div>` : ""}
        <p class="data-credit">Character information and artwork are provided by Jikan API. Series artwork may be a promotional or key visual, not a frame from a specific episode.</p></div>
      </section>`;

    content.querySelectorAll("[data-gallery-src]").forEach(button => {
      button.addEventListener("click", () => {
        const main = $("#main-character-image");
        main.src = button.dataset.gallerySrc;
        content.querySelectorAll(".gallery-thumb").forEach(item => item.classList.toggle("selected", item === button));
      });
    });
    content.addEventListener("click", event => {
      const btn = event.target.closest(".profile-favorite");
      if (!btn) return;
      const active = isFavorite(c.mal_id);
      btn.textContent = active ? "♥ Saved to favorites" : "♡ Add to favorites";
      btn.className = `button ${active ? "button-outline" : "button-dark"} profile-favorite`;
    });
  } catch (err) {
    content.innerHTML = "";
    showError(error, err);
  }
});