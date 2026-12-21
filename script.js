const grid = document.getElementById("game-grid");
const count = document.getElementById("game-count");
document.getElementById("year").textContent = new Date().getFullYear();

let approvedOnlineGames = [];
let currentUser = null;
let isAdmin = false;

function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[ch]));
}

function renderGames(filter = "All") {
  const localGames = Array.isArray(GAMES) ? GAMES : [];
  const onlineGames = approvedOnlineGames.map(g => ({
    title: g.title, category: g.category || "Other",
    description: g.description || "Community-submitted game.",
    icon: "🎮", url: g.game_file_url, status: "OPEN GAME"
  }));
  const visible = [...localGames, ...onlineGames].filter(game =>
    filter === "All" || game.category === filter
  );
  count.textContent = `${String(visible.length).padStart(2,"0")} ${visible.length === 1 ? "GAME" : "GAMES"}`;
  grid.innerHTML = visible.map(game => `
    <article class="game-card">
      <div class="game-cover" aria-hidden="true">${safeText(game.icon || "🎮")}</div>
      <div class="game-info">
        <span class="game-category">${safeText(game.category).toUpperCase()}</span>
        <h3>${safeText(game.title)}</h3>
        <p>${safeText(game.description)}</p>
        <a class="play-link" href="${safeText(game.url)}" target="_blank" rel="noopener noreferrer">
          <span>${safeText(game.status || "PLAY NOW")}</span><span>↗</span>
        </a>
      </div>
    </article>`).join("");
  if (!visible.length) grid.innerHTML = '<p class="muted">No games in this category yet.</p>';
}

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
    button.classList.add("active");
    renderGames(button.dataset.filter);
  });
});

const authStatus = document.getElementById("auth-status");
const authMessage = document.getElementById("auth-message");
const authForms = document.getElementById("auth-forms");
const logoutButton = document.getElementById("logout-button");
const submissionForm = document.getElementById("submission-form");
const adminSubmissions = document.getElementById("admin-submissions");

function showMessage(id, message) {
  document.getElementById(id).textContent = message || "";
}

function setLoggedInUI(user) {
  currentUser = user;
  authForms.classList.toggle("hidden", !!user);
  logoutButton.classList.toggle("hidden", !user);
  authStatus.textContent = user ? `Logged in: ${user.email}` : "Login to submit a game. Approved games are public.";
}

async function loadApprovedGames() {
  if (!window.supabaseClient) return;
  const { data, error } = await window.supabaseClient
    .from("game_submissions")
    .select("id,title,description,category,game_file_url,game_type")
    .eq("status", "approved")
    .eq("game_type", "link")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("Could not load approved games:", error.message);
    return;
  }
  approvedOnlineGames = data || [];
  renderGames(document.querySelector(".filter.active")?.dataset.filter || "All");
}

async function checkAdmin(user) {
  isAdmin = false;
  if (!user || !window.supabaseClient) return;
  const { data, error } = await window.supabaseClient
    .from("game_admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!error && data) isAdmin = true;
}

async function loadAdminSubmissions() {
  if (!isAdmin) {
    adminSubmissions.innerHTML = '<p class="muted">Admin access required.</p>';
    return;
  }
  const { data, error } = await window.supabaseClient
    .from("game_submissions").select("*").eq("status", "pending")
    .order("created_at", { ascending: true });
  if (error) {
    showMessage("admin-message", `Could not load submissions: ${error.message}`);
    return;
  }
  if (!data?.length) {
    adminSubmissions.innerHTML = '<p class="muted">No pending submissions.</p>';
    return;
  }
  adminSubmissions.innerHTML = data.map(item => `
    <article class="review-card">
      <h3>${safeText(item.title)}</h3>
      <p>${safeText(item.description)}</p>
      <p class="muted">Category: ${safeText(item.category)} · Type: ${safeText(item.game_type)}</p>
      <p class="muted">File/link: ${safeText(item.game_file_url || "Not provided")}</p>
      <div class="review-actions">
        <button type="button" data-review="${item.id}" data-status="approved">Approve</button>
        <button type="button" data-review="${item.id}" data-status="rejected">Reject</button>
      </div>
    </article>`).join("");
  adminSubmissions.querySelectorAll("button[data-review]").forEach(button => {
    button.addEventListener("click", async () => {
      const id = Number(button.dataset.review);
      const status = button.dataset.status;
      const { error: updateError } = await window.supabaseClient
        .from("game_submissions").update({ status }).eq("id", id);
      if (updateError) showMessage("admin-message", `Update failed: ${updateError.message}`);
      else {
        showMessage("admin-message", `Submission ${status}.`);
        await loadAdminSubmissions();
        await loadApprovedGames();
      }
    });
  });
}

async function refreshSession() {
  if (!window.supabaseClient) {
    authStatus.textContent = "Supabase config missing. Check supabase-config.js.";
    return;
  }
  const { data } = await window.supabaseClient.auth.getSession();
  const user = data.session?.user || null;
  setLoggedInUI(user);
  await checkAdmin(user);
  await loadAdminSubmissions();
  await loadApprovedGames();
}

document.getElementById("signup-form").addEventListener("submit", async event => {
  event.preventDefault();
  const email = document.getElementById("signup-email").value.trim();
  const password = document.getElementById("signup-password").value;
  const { data, error } = await window.supabaseClient.auth.signUp({ email, password });
  showMessage("auth-message", error ? error.message :
    (data.session ? "Account created and logged in." : "Account created. Check your email to confirm, then login."));
  await refreshSession();
});

document.getElementById("login-form").addEventListener("submit", async event => {
  event.preventDefault();
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  const { error } = await window.supabaseClient.auth.signInWithPassword({ email, password });
  showMessage("auth-message", error ? error.message : "Login successful.");
  await refreshSession();
});

logoutButton.addEventListener("click", async () => {
  const { error } = await window.supabaseClient.auth.signOut();
  showMessage("auth-message", error ? error.message : "Logged out.");
  await refreshSession();
});

document.getElementById("game-type").addEventListener("change", event => {
  const isZip = event.target.value === "zip";
  document.getElementById("game-link-wrap").classList.toggle("hidden", isZip);
  document.getElementById("game-file-wrap").classList.toggle("hidden", !isZip);
  document.getElementById("game-link").required = !isZip;
  document.getElementById("game-file").required = isZip;
});

submissionForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!currentUser) {
    showMessage("submission-message", "Please login first.");
    return;
  }
  const type = document.getElementById("game-type").value;
  let gameUrl = "";
  if (type === "link") {
    gameUrl = document.getElementById("game-link").value.trim();
    try {
      const parsed = new URL(gameUrl);
      if (parsed.protocol !== "https:") throw new Error("Use a secure https:// game link.");
    } catch (e) {
      showMessage("submission-message", e.message || "Enter a valid https game URL.");
      return;
    }
  } else {
    const file = document.getElementById("game-file").files[0];
    if (!file || !file.name.toLowerCase().endsWith(".zip")) {
      showMessage("submission-message", "Choose a ZIP file.");
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      showMessage("submission-message", "ZIP must be 50 MB or smaller.");
      return;
    }
    const path = `${currentUser.id}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { error: uploadError } = await window.supabaseClient.storage
      .from("game-uploads").upload(path, file, { contentType: "application/zip", upsert: false });
    if (uploadError) {
      showMessage("submission-message", `Upload failed: ${uploadError.message}`);
      return;
    }
    gameUrl = path;
  }

  const record = {
    title: document.getElementById("game-title").value.trim(),
    description: document.getElementById("game-description").value.trim(),
    category: document.getElementById("game-category").value,
    thumbnail_url: document.getElementById("thumbnail-url").value.trim() || null,
    game_file_url: gameUrl,
    game_type: type,
    status: "pending",
    submitted_by: currentUser.id
  };
  const { error } = await window.supabaseClient.from("game_submissions").insert(record);
  showMessage("submission-message", error ? `Submission failed: ${error.message}` : "Submitted for admin review. It will appear only after approval.");
  if (!error) submissionForm.reset();
});

if (window.supabaseClient) {
  window.supabaseClient.auth.onAuthStateChange((_event, session) => {
    setTimeout(async () => {
      const user = session?.user || null;
      setLoggedInUI(user);
      await checkAdmin(user);
      await loadAdminSubmissions();
    }, 0);
  });
}
refreshSession();
renderGames();
