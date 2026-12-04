document.addEventListener("DOMContentLoaded", async () => {
  const { $, api, renderCards, showError } = window.ANIMEDEX;
  $("#home-search")?.addEventListener("submit", event => {
    event.preventDefault();
    const query = $("#home-query").value.trim();
    location.href = query ? `characters.html?q=${encodeURIComponent(query)}` : "characters.html";
  });
  const grid = $("#popular-grid"), error = $("#home-error");
  async function loadPopular() {
    grid.innerHTML = `<div class="loading-state"><span class="loader"></span><strong>Curating the library</strong><small>Loading popular characters...</small></div>`;
    try {
      const data = await api("/top/characters?limit=8");
      renderCards(grid, data.data || []);
      error.hidden = true;
    } catch (err) {
      grid.innerHTML = `<div class="empty-state"><strong>Popular characters are taking a break.</strong><button class="button button-outline" id="retry-home" type="button">Try again</button></div>`;
      showError(error, err);
      $("#retry-home")?.addEventListener("click", loadPopular);
    }
  }
  loadPopular();
});