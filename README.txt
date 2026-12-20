MUSHAID GAMES — Website starter

WHAT'S INCLUDED
- Responsive gaming website homepage
- Game category filters
- One playable sample mystery game: The Last Clue
- A simple game list you can edit in games.js

HOW TO PREVIEW
1. Extract this ZIP file.
2. Open the folder.
3. Double-click index.html to preview the website in a browser.
   (Some browsers restrict local file features; hosting it online is best.)

HOW TO ADD ANOTHER HTML GAME
1. Put your game folder inside the website's games folder.
   Example: games/my-new-game/index.html
2. Open games.js in a text editor.
3. Add another object inside the GAMES array, following this example:

{
  title: "My New Game",
  category: "Action",
  description: "A short description of your game.",
  icon: "🎮",
  url: "games/my-new-game/index.html",
  status: "PLAY NOW"
}

4. Save games.js and upload the whole website folder again.

PUBLISH ONLINE FOR FREE WITH GITHUB PAGES
1. Create/sign in to a GitHub account.
2. Create a new public repository, for example: mushaid-games.
3. Upload the CONTENTS of this folder (index.html, style.css, script.js, games.js, and games folder) to the repository's main/root area.
4. In the repository, open Settings → Pages.
5. Under Build and deployment, choose Deploy from a branch.
6. Select branch main and folder /(root), then Save.
7. Wait for GitHub Pages to publish. GitHub will show your website URL in Settings → Pages.

IMPORTANT
- This starter is a static website. It does not include a private admin login or server-side upload system.
- To publish a new game, add its files and update games.js, then upload the changes to your hosting.
- Each game must be a browser-compatible HTML/CSS/JavaScript game. Keep all its assets in its own folder.
- Only upload games you made or have permission to publish.
- A free hosting address is provided by the hosting platform; a custom domain may cost money.
