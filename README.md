# Newsroom Photo Card Studio

A free-first Bengali/English newsroom graphic editor.

## Features
- Manual, URL import, Image + Notes, and text summarizer modes
- Four templates: Breaking, Editorial, Quote, Live Bulletin
- 1:1, 4:5, 9:16 export ratios; 1080px wide PNG output
- Bengali/English fonts, `*highlight*` headline syntax
- Image upload, zoom, focal positioning, brightness, contrast, gradient overlay
- Browser brand kit storage and JSON preset import/export
- PNG download, clipboard image copy (browser support varies), caption copy
- Optional Express API for URL metadata, image proxy and basic extractive shortening

## Android setup using GitHub Codespaces
1. Create a **Public** GitHub repository named `newsroom-photo-card-studio` and add a README.
2. Upload this ZIP to the repository using **Add file → Upload files**, then commit it.
3. Open **Code → Codespaces → Create codespace on main**.
4. In the Codespaces terminal, run:
   ```bash
   unzip -o newsroom-photo-card-studio.zip
   cp -r newsroom-photo-card-studio/.github .
   cp -r newsroom-photo-card-studio/frontend newsroom-photo-card-studio/backend .
   cp newsroom-photo-card-studio/.gitignore newsroom-photo-card-studio/README.md .
   rm newsroom-photo-card-studio.zip
   rm -rf newsroom-photo-card-studio
   git add . && git commit -m "Add Newsroom Photo Card Studio" && git push
   ```
5. Start the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev -- --host 0.0.0.0
   ```
6. Open the forwarded port **5173** from the Codespaces **Ports** tab.

## Optional backend
In a second terminal:
```bash
cd backend
npm install
npm start
```
The API listens on port 3001. For local frontend/API testing, create `frontend/.env` containing:
```env
VITE_API_BASE=http://localhost:3001
```
Restart the Vite dev server after changing `.env`.

## GitHub Pages deployment
The included workflow builds `frontend/` and deploys it to GitHub Pages.
1. In repository **Settings → Pages**, set **Source** to **GitHub Actions**.
2. Push the project to the `main` branch and check the **Actions** tab.
3. When deployment succeeds, open `https://YOUR-GITHUB-USERNAME.github.io/newsroom-photo-card-studio/`.

For a backend deployment, create a Render Web Service using the `backend` directory as Root Directory, Build Command `npm install`, Start Command `npm start`. Free service availability and quotas can change. Add the deployed backend URL as repository variable `VITE_API_BASE` under **Settings → Secrets and variables → Actions → Variables**, then push a new commit to rebuild Pages.

## Important limitations and safety
- URL metadata fetching is best-effort; many publishers block automated requests or redirect. Review every imported field.
- The summarizer is a basic extractive helper, not an AI fact-checker. Verify all names, numbers, quotes, dates and claims before publishing.
- Only upload/use images you have permission to publish.
- Brand settings live in the current browser/device. Export JSON presets for backup; logo data is included.
- Do not place API keys or secrets in frontend code or a public repository.
- GitHub Free includes limited Codespaces usage; stop unused Codespaces to conserve quota.
