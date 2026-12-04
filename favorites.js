document.addEventListener("DOMContentLoaded", () => {
  const { $, getFavorites, saveFavorites, renderCards } = window.ANIMEDEX;
  const grid = $("#favorites-grid"), count = $("#favorites-count"), clear = $("#clear-favorites");
  function render() {
    const items = getFavorites();
    count.textContent = `${items.length} saved ${items.length === 1 ? "character" : "characters"}`;
    clear.hidden = !items.length;
    renderCards(grid, items, "Your collection is empty. Explore characters and tap the heart to save your favorites.");
  }
  clear.addEventListener("click", () => { if (confirm("Remove all saved characters from this browser?")) { saveFavorites([]); render(); document.querySelector("#nav-count")?.replaceChildren(); } });
  document.addEventListener("animedex:favorites-changed", render);
  render();
});