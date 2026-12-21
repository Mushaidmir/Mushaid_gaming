MUSHAID GAMES — WEBSITE UPGRADE

Included files:
- index.html
- style.css
- script.js
- games.js

How to update your GitHub Pages website:
1. Open your GitHub repository: Mushaid_gaming.
2. Open the repository's main/root folder.
3. Upload these four files and choose Replace for the existing files.
4. Do NOT delete your existing "games" folder. It contains your game page(s).
5. Commit the changes.
6. Wait a few minutes, then refresh your website.

Your existing game entry and URL are preserved in games.js.

Adding another game:
Add another object inside the GAMES array in games.js:
{
  title: "Your Game",
  category: "Adventure",
  description: "A short description.",
  icon: "🎮",
  url: "games/your-game/index.html",
  status: "PLAY NOW"
}

Optional download button:
Add downloadUrl: "downloads/your-game.zip" to a game object only when you have uploaded that ZIP file to the repository.

Important:
This is a static GitHub Pages website. The search and category filters work in the browser. Adding or uploading games requires updating the repository files; there is no private admin upload panel yet.
