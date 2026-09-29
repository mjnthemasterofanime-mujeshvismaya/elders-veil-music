# Elder’sVeil Music

A small personal music library: public site + admin dashboard. Node.js + Express, PostgreSQL, plain HTML/CSS/JS.

## Install and run
1. Install Node.js 18+ and PostgreSQL.
2. `npm install`
3. Create the database: `createdb eldersveil` (or in psql: `CREATE DATABASE eldersveil;`)
4. Edit `.env` (copy of `.env.example`): set `DATABASE_URL`, a long random `SESSION_SECRET`, and `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
5. Create tables: `npm run db:init` (or run `database/schema.sql` in any PostgreSQL client).
6. Create the admin user: `npm run create-admin`
7. `npm run dev` → open http://localhost:3000, log in at `/login.html`.

## .env variables
| Variable | Meaning |
|---|---|
| PORT | Server port (default 3000) |
| NODE_ENV | `production` turns on secure (HTTPS-only) cookies |
| DATABASE_URL | PostgreSQL connection string |
| SESSION_SECRET | Signs the login cookie. Long and random. Never share. |
| CORS_ORIGIN | Only needed if the frontend is on another domain |
| STORAGE_PROVIDER / BUCKET / ACCESS_KEY / SECRET_KEY | Reserved for cloud storage (unused with local storage) |
| ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD | Read only by `npm run create-admin`. Remove the password from `.env` afterwards. |

## How it works
- **Architecture:** Browser → Express REST API (`backend/`) → PostgreSQL + file storage. Express also serves `frontend/` and `/uploads`.
- **Database:** `users` (admin, bcrypt hash) and `music` (metadata + `poster_url` / `audio_url`). MP3s are never stored in the database.
- **Uploads:** multer reads files into memory. `uploadMiddleware.js` checks extension, MIME type, real file signature and size (MP3 30 MB, poster 5 MB). `storageService.js` then saves them to `uploads/music` and `uploads/posters` and returns a URL. Replacing or deleting music removes old files.
- **Authentication:** `POST /api/auth/login` checks the bcrypt hash and sets an httpOnly, SameSite=Strict JWT cookie (8 h). `authMiddleware.js` protects every admin endpoint. Login is rate limited (10 tries / 15 min).
- **Player:** `js/player.js` uses one HTML5 Audio element, remembers the current song and queue in localStorage, and never autoplays.

## Deploy
1. Use a Node host (Render, Railway, Fly.io, a VPS) and a managed PostgreSQL. Set the `.env` values as host environment variables, with `NODE_ENV=production`.
2. Run `npm install --omit=dev`, apply `database/schema.sql`, run `npm run create-admin` once, then `npm start`. Serve over HTTPS.
3. **Local disk is wiped on many hosts.** Use a persistent disk, or move files to cloud storage first (below).

## Adding features later
- **Cloud storage (R2/S3/Supabase/Cloudinary):** reimplement `save()` and `remove()` in `backend/services/storageService.js` (return the public file URL). Nothing else changes.
- **Playlists, favorites, recently played:** add tables/routes in `backend/routes`, and pages in `frontend/`.
- **New song fields:** add a column in `schema.sql`, then `musicController.js` and the admin forms.


See `UPGRADE_NOTES.md` for the upgraded UI, player and lyrics system.
