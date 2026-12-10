# St. Francis Catholic Church Website — Developer Handoff & Operations Guide

## Architecture Overview

- **Frontend:** React 19 + Vite + Tailwind CSS at the repository root (`src/`, `index.html`, `vite.config.js`).
- **Backend:** Express + Mongoose API in `src/server/` (`src/server/index.js`, `routes/`, `models/`, `middleware/`).
- **Local Development Proxy:** `vite.config.js` proxies `/api/*` and `/uploads/*` to `http://localhost:5001` (configurable via `VITE_PROXY_TARGET`).
- **Centralized Frontend API Config:** `src/config/api.js` exports `apiUrl(path)` and `assetUrl(path)`.
  - Locally, `VITE_BACKEND_URL` is unset/empty so requests go through Vite's proxy.
  - In production (e.g. Vercel + Railway/Render), set `VITE_BACKEND_URL=https://your-backend-domain` before `npm run build`—never hardcode backend URLs inside components.

## Running Locally

1. **Start the backend** (from `src/server/`):
   ```bash
   cd src/server
   npm install
   npm start
   ```
   Runs on `http://localhost:5001`. Check health at `http://localhost:5001/api/health`.

2. **Start the frontend** (from the repo root):
   ```bash
   npm install
   npm run dev
   ```
   Runs on `http://localhost:5173`.

## Database Modes (Local JSON vs. MongoDB)

- **Automatic Local Fallback:** If `MONGO_URI` is missing/unreachable or `DB_MODE=local` is set in `src/server/.env`, the backend automatically runs in **Local JSON mode** (`src/server/lib/localModel.js` + `src/server/lib/modelProxy.js`), persisting data to `src/server/data/local-db/*.json` alongside the existing JSON files (`src/server/data/aboutSection.json`, `src/data/events.json`, `src/data/gallery.json`).
- **Automatic Seeding:** On startup in local mode, empty collections are automatically populated from `src/server/data/seedData.js` using local assets in `src/server/src/data/uploads/`.
- **Switching to Your Own MongoDB Atlas Cluster:**
  1. Create a free MongoDB Atlas cluster (or local `mongod`) and put the connection string in `src/server/.env` as `MONGO_URI=...`.
  2. Seed the new MongoDB database once with:
     ```bash
     cd src/server
     npm run seed
     ```
  3. Verify `GET /api/health` reports `"dbMode": "mongodb", "mongodb": "connected"`.

## Production Deployment Checklist

- **Persistent Storage for Uploads:** Local `/uploads` files live on disk (`src/server/uploads/` and `src/server/src/data/uploads/`). On ephemeral hosts like Railway/Render free containers, attach a persistent volume to the uploads directory (or switch uploads to S3/Cloudinary), otherwise newly uploaded images disappear on redeploy.
- **Database:** Use a managed MongoDB URI in production (`NODE_ENV=production`) instead of local JSON files.
- **Security Hardening Before Going Public:**
  - `src/server/routes/auth.js` currently has a hardcoded demo login (`admin` / `church2025`), and `src/App.jsx` + `src/server/middleware/auth.js` / `authenticate.js` accept `'demo-token'`. Replace this with real database users (hashed via `bcryptjs`) and real JWT verification before public launch.
  - Note that `events` (`src/server/routes/events.js`), `about-section` (`aboutSectionRoutes.js`), `gallery` (`gallery.js`), and `mass-schedule` (`massSchedule.js`) write routes currently do not enforce `verifyToken` middleware; add `verifyToken` on `POST`/`PUT`/`DELETE` routes when locking down admin access.
- **Prayer Request Emails:** `src/server/routes/prayerRequests.js` saves requests locally to `src/server/data/local-db/prayerrequests.json` and sends email if either Gmail OAuth2 (`CLIENT_ID`, `CLIENT_SECRET`, `REDIRECT_URI`, `REFRESH_TOKEN`) or Gmail SMTP (`EMAIL_USER`, `EMAIL_PASSWORD` App Password) is configured.
