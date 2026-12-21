const grid = document.getElementById("game-grid");
const count = document.getElementById("game-count");
const searchInput = document.getElementById("game-search");
const filterButtons = [...document.querySelectorAll(".filter")];
let activeFilter = "All";

document.getElementById("year").textContent = new Date().getFullYear();

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function renderGames() {
  const term = searchInput.value.trim().toLowerCase();
  const visible = GAMES.filter(game => {
    const matchesCategory = activeFilter === "All" || game.category === activeFilter;
    const searchable = `${game.title} ${game.category} ${game.description}`.toLowerCase();
    return matchesCategory && searchable.includes(term);
  });

  count.textContent = `${String(visible.length).padStart(2, "0")} ${visible.length === 1 ? "GAME" : "GAMES"}`;

  if (!visible.length) {
    grid.innerHTML = `<div class="empty-state"><span>⌕</span><h3>No games found</h3><p>Try another title or choose a different category.</p></div>`;
    return;
  }

  grid.innerHTML = visible.map(game => {
    const title = escapeHTML(game.title);
    const category = escapeHTML(game.category);
    const description = escapeHTML(game.description);
    const icon = escapeHTML(game.icon || "🎮");
    const url = escapeHTML(game.url);
    const status = escapeHTML(game.status || "PLAY NOW");
    const download = game.downloadUrl
      ? `<a class="download-link" href="${escapeHTML(game.downloadUrl)}" download>Download ↓</a>`
      : "";
    return `
      <article class="game-card">
        <div class="game-cover" aria-hidden="true"><span>${icon}</span><small>${category.toUpperCase()} SERIES</small></div>
        <div class="game-info">
          <span class="game-category">${category.toUpperCase()}</span>
          <h3>${title}</h3>
          <p>${description}</p>
          <div class="card-actions"><a class="play-link" href="${url}"><span>${status}</span><span>↗</span></a>${download}</div>
        </div>
      </article>`;
  }).join("");
}

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach(item => {
      const selected = item === button;
      item.classList.toggle("active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    renderGames();
  });
});

searchInput.addEventListener("input", renderGames);
renderGames();
