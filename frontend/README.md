# Bonny Verify frontend

Mobile-first React/Vite frontend for the existing Bonny Verify API.

## Requirements
- Node.js 20 or later recommended
- Existing backend running at `http://localhost:5000`
- Backend API prefix: `/api/v1`

## Run
1. Extract this folder.
2. Open a terminal in `bonny-verify-frontend`.
3. Run `npm install`
4. Copy `.env.example` to `.env` if you need to change the API address.
5. Run `npm run dev`
6. Open the local URL Vite prints.

## Build check
Run `npm run build`.

## Important integration notes
- Authentication uses `POST /auth/register`, `POST /auth/login`, and `GET /auth/me`.
- The app stores the access token in localStorage as `bv_token`.
- The frontend calls `/users/lookups`, `/users/me`, `/jobs`, `/jobs/applications/mine`, `/opportunities`, `/books`, `/notifications`, `/complaints`, and `/search` using the `/api/v1` prefix.
- Some administrative actions depend on the existing backend routes and permissions. They are presented as frontend entry points, not a claim that every workflow has been verified against your live backend.
- Start integration testing with registration/login and profile, then jobs, opportunities, and books. If a route differs, change only the affected API call or backend route.

## Source layout
- `src/api.js` — Axios client and API functions
- `src/context/AuthContext.jsx` — session state
- `src/components/` — shared navigation, layout and UI
- `src/pages/` — route-level pages
- `src/styles.css` — responsive styling
