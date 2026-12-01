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
1. Push this `frontend` folder to your GitHub repository.
2. In Render Dashboard: **New + -> Static Site** (or **New + -> Blueprint** using `render.yaml`):
   - **Build Command**: `npm ci && npm run build`
   - **Publish Directory**: `dist/frontend/browser`
3. Under **Environment**, add:
   - `NODE_VERSION` = `22`
   - `API_URL` = `https://<your-backend-service>.onrender.com` *(exact Render URL of your backend, with no trailing slash)*
4. Under **Redirects/Rewrites**, add:
   - `Source`: `/*` -> `Destination`: `/index.html` -> **Action**: `Rewrite`
5. In your **backend** service on Render (`CORS_ALLOWED_ORIGINS`), set your frontend URL:
   - `https://<your-frontend-site>.onrender.com`
