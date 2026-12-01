# Ledge ERP — Frontend (Angular 22 + Tailwind CSS)

Standalone frontend repository for **Ledge ERP**.

## Local Development
1. Install dependencies:
   ```powershell
   npm install
   ```
2. Start the Angular dev server (proxies `/api/*` to `http://localhost:8080` via `proxy.conf.json`):
   ```powershell
   npm start
   ```
   Open `http://localhost:4200`.

## Build & Unit Tests
```powershell
npm run build
npm test -- --watch=false
```

## Deploy to Render Static Site (from this standalone repo)
1. Push this `frontend` folder as its own GitHub repository.
2. In Render Dashboard: **New + -> Blueprint** (uses `render.yaml`) or **New + -> Static Site**:
   - **Build Command**: `npm ci && npm run build`
   - **Publish Directory**: `dist/frontend/browser`
3. Update the `/api/*` rewrite destination in Render (`Redirects/Rewrites` or `render.yaml`) to point to your deployed backend URL:
   - `Source`: `/api/*` -> `Destination`: `https://<your-backend-service>.onrender.com/api/*` (`Rewrite`)
   - `Source`: `/*` -> `Destination`: `/index.html` (`Rewrite`)
