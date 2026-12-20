const grid = document.getElementById("game-grid");
const count = document.getElementById("game-count");
document.getElementById("year").textContent = new Date().getFullYear();

function renderGames(filter = "All") {
  const visible = GAMES.filter(game => filter === "All" || game.category === filter);
  count.textContent = `${String(visible.length).padStart(2,"0")} ${visible.length === 1 ? "GAME" : "GAMES"}`;
  grid.innerHTML = visible.map(game => `
    <article class="game-card">
      <div class="game-cover" aria-hidden="true">${game.icon}</div>
      <div class="game-info">
        <span class="game-category">${game.category.toUpperCase()}</span>
        <h3>${game.title}</h3>
        <p>${game.description}</p>
        <a class="play-link" href="${game.url}"><span>${game.status || "PLAY NOW"}</span><span>↗</span></a>
      </div>
    </article>`).join("");
  if (!visible.length) grid.innerHTML = '<p style="color:#9aa8ba">No games in this category yet. More adventures coming soon.</p>';
}
document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
    button.classList.add("active");
    renderGames(button.dataset.filter);
  });
});
renderGames();