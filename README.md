# Forma — 3D Product Viewer

A MERN + Three.js take-home assessment for Quleep. React/Vite client, Three.js scene with OrbitControls and GLTFLoader, Express/Multer upload API, and MongoDB settings history. A small original procedural speaker GLB is bundled for immediate viewing.

## Run locally

Requirements: Node.js 20.19+ (or 22.12+), npm, and MongoDB (local or Atlas).

```bash
cd server
cp .env.example .env
# Set MONGODB_URI to your MongoDB connection string
npm install
npm run dev
```

In a second terminal:

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173. On Windows use `copy .env.example .env` instead of `cp`.

## Features

- Bundled 3D model, orbit/zoom/pan, reset camera, ambient and directional lighting.
- Upload GLB 2.0 or self-contained glTF 2.0 (embedded resources), up to 20 MB.
- Background color, wireframe toggle, save and fetch timestamped configurations.
- Responsive layout and error feedback. Saved configurations can be reapplied.

## API

| Method | Path | Payload / response |
|---|---|---|
| GET | `/health` | `{ "status": "ok" }` |
| POST | `/api/models` | multipart field `model`; returns `{ url, name }` |
| POST | `/api/settings` | JSON `{ "background": "#e8edf4", "wireframe": false }`; returns saved record |
| GET | `/api/settings` | latest 50 settings, newest first |

Uploads are stored under `UPLOAD_DIR` (default `./uploads`, relative to server working directory). Set `PUBLIC_API_URL` to the public API origin so returned URLs are reachable. The API validates file extension, GLB header or glTF JSON, size and settings types. glTF files with external resources are rejected; export as GLB for a single-file upload. This is a demo, not a hardened public file-hosting service: add authentication, rate limiting, malware/content scanning and per-user authorization before production use. Settings are shared globally.

## Deployment

1. Create a MongoDB Atlas database and configure network access for the API host. Keep credentials in environment variables, never in Git.
2. Deploy `server` as a Node web service on Render. Build: `npm install`; start: `npm start`. Set `MONGODB_URI`, `CLIENT_ORIGIN` (exact frontend origin), `PUBLIC_API_URL` (public backend origin), and optionally `UPLOAD_DIR` to a mounted persistent disk path. Render supplies `PORT`. Without a persistent disk, uploaded files may disappear on restart/redeploy; the bundled sample remains available.
3. Deploy `client` on Vercel (root directory `client`, Vite preset, build `npm run build`, output `dist`). Set `VITE_API_URL` to the backend origin before building. Update `CLIENT_ORIGIN` on the backend to the deployed frontend origin and redeploy if needed. HTTPS is required for both in production.
4. Test sample viewing, upload, settings save/fetch and reload from the deployed URL. Check the API `/health` endpoint and browser console for CORS errors.

## Structure

```
client/                 React UI and Three.js viewer
  public/               bundled sample GLB
  src/Viewer.jsx        scene, controls, model loading and cleanup
  src/main.jsx          UI and API integration
server/src/             Express routes, config, Mongoose model
server/uploads/         local uploads (ignored by Git)
```

The sample model is an original procedural speaker created for this project. No external model assets are required. The technical PDF is in `docs/technical-document.pdf`.
