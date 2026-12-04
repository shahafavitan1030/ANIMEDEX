# ANIMEDEX

A clean, responsive anime character discovery website built with HTML, CSS, and vanilla JavaScript. Designed for GitHub Pages.

## Features
- Live character search and popular character discovery using the Jikan API
- Character profile pages with biography, image, related anime, and manga
- Favorites saved in the current browser with LocalStorage
- Light and dark themes
- Responsive layout and accessible controls
- No build step, PHP, database, or server required

## Run locally
Open `index.html` in a browser. For the best experience, use VS Code's Live Server extension or run a local static server.

## Publish with GitHub Pages
1. Create a GitHub repository named `animedex` (or another name).
2. Open the `ANIMEDEX` folder on your computer, select **everything inside it** (`index.html`, `about.html`, `work.html`, `characters.html`, `character.html`, `favorites.html`, `assets`, and `.nojekyll`), and upload those items directly to the repository root. Do **not** upload the outer `ANIMEDEX` folder itself, and do not place the files inside another folder.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then save.
6. Wait for GitHub Pages to publish the site. Your URL will look like `https://YOUR-USERNAME.github.io/animedex/`. The repository root must contain `index.html` and the `assets` folder side by side.

## Data and attribution
Character information and images are requested from [Jikan](https://jikan.moe/), an unofficial public API for MyAnimeList data. Jikan is an independent external service. It may apply rate limits or experience downtime; the website displays an error message when requests fail. Character images and intellectual property belong to their respective owners.

## API troubleshooting
- Use `https://YOUR-USERNAME.github.io/animedex/` or VS Code Live Server. Do not open the HTML file directly with `file://`.
- Search uses the documented Jikan endpoint `GET /v4/characters?q=...`.
- Requests are queued, retried on temporary rate limits, and cached in the browser to reduce repeated calls.
- If Jikan is temporarily unavailable, try again later; this site does not control the external API.

## Important notes
- Favorites and theme settings are stored in LocalStorage on the current browser only. They do not sync across devices.
- There is no account system, PHP backend, or central database in this static version.
- The Jikan API is rate-limited. Avoid rapid repeated searches.
- If you rename the repository, you do not need to edit asset paths because the site uses relative paths.
- If the page looks unstyled, verify that `assets/css/style.css` exists in the repository at the same level as `index.html`, then hard-refresh the page with `Ctrl + F5`.


## Creator

Built by **shahafavitan**. For project inquiries, contact me through Discord. We will discuss the requirements and finalize the project details and price there. Every project receives an individual price based on its scope, complexity, and requirements; there is no single fixed price for all projects.
