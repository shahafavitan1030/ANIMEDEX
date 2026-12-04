document.addEventListener("DOMContentLoaded", () => {
  const { $, api, renderCards, showError, hideError } = window.ANIMEDEX;
  const grid = $("#characters-grid"), error = $("#characters-error"), input = $("#character-query");
  const loadMore = $("#load-more"), sort = $("#sort-select"), label = $("#results-label");
  let page = 1, query = "", results = [], busy = false;
  const params = new URLSearchParams(location.search);
  input.value = params.get("q") || "";

  async function load(reset = false) {
    if (busy) return;
    if (reset) {
      page = 1; results = [];
      grid.innerHTML = `<div class="loading-state"><span class="loader"></span><strong>Finding characters</strong><small>Searching the Jikan character library...</small></div>`;
      loadMore.hidden = true;
    }
    busy = true; loadMore.disabled = true; loadMore.textContent = "Loading...";
    hideError(error);
    try {
      const qs = new URLSearchParams({ page: String(page), limit: "24" });
      let path;
      if (query) {
        qs.set("q", query);
        qs.set("order_by", "favorites");
        qs.set("sort", "desc");
        path = `/characters?${qs.toString()}`;
      } else {
        path = `/top/characters?${qs.toString()}`;
      }
      const data = await api(path);
      const incoming = Array.isArray(data.data) ? data.data : [];
      results = reset ? incoming : [...results, ...incoming];
      if (sort.value === "name") results.sort((a,b) => (a.name || "").localeCompare(b.name || ""));
      renderCards(grid, results, query ? `No results for “${query}”. Try another spelling or a shorter search.` : "No characters are available right now.");
      label.textContent = query ? `Results for “${query}” · ${results.length} shown` : "Popular characters";
      loadMore.hidden = !data.pagination?.has_next_page;
      page++;
    } catch (err) {
      showError(error, err);
      if (!results.length) grid.innerHTML = `<div class="empty-state"><strong>We couldn't load the character library.</strong><span>Check your connection and try again in a moment.</span><button class="button button-outline" id="retry-search" type="button">Try again</button></div>`;
      $("#retry-search")?.addEventListener("click", () => load(true));
    } finally {
      busy = false; loadMore.disabled = false; loadMore.textContent = "Load more characters";
    }
  }

  $("#character-search").addEventListener("submit", event => {
    event.preventDefault();
    query = input.value.trim();
    const url = new URL(location.href);
    query ? url.searchParams.set("q", query) : url.searchParams.delete("q");
    history.replaceState({}, "", url);
    load(true);
  });
  loadMore.addEventListener("click", () => load(false));
  sort.addEventListener("change", () => {
    if (sort.value === "name") results.sort((a,b) => (a.name || "").localeCompare(b.name || ""));
    else results.sort((a,b) => (b.favorites || 0) - (a.favorites || 0));
    renderCards(grid, results);
  });
  query = input.value.trim();
  load(true);
});