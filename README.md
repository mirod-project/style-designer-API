# style-designer backend

A small REST API (Node.js + Express + SQLite) for the website.
For now it does one job: **the admin adds single products, and they show up on the "Build Style" page.**

## Run it (two terminals)

You need Node.js 22.13 or newer (the database is built into Node, nothing to compile).
A yellow "SQLite is an experimental feature" warning in the terminal is normal.

```bash
# terminal 1 - the backend
cd backend
npm install        # only the first time
npm run dev        # API on http://localhost:3001

# terminal 2 - the website (from the project root)
npm run dev        # site on http://localhost:5173
```

The database is created by itself: `backend/data/app.db`. Uploaded photos go to `backend/uploads/`.
To start from zero, stop the server and delete those two folders.

## The API

| Method | Address | What it does |
|---|---|---|
| GET | `/api/health` | `{ ok: true }`, to check the server is alive |
| GET | `/api/catalog` | every allowed category / season / style / material / color |
| GET | `/api/products` | all products, newest first, in the same shape as `src/data/buildItems.js` |
| POST | `/api/products` | add one product (`multipart/form-data`, see below) |

`POST /api/products` fields: `name`, `category`, `seasons` (JSON list), `style`, `material`, `color`,
`economic` and `luxury` (JSON: `{ "site", "page", "price" }`), `photo` (JPG/PNG/WEBP, max 5 MB), and optional `gender` (`آقا` / `خانوم`).
Success = `201` + the saved product. Wrong data = `400` + `{ "error": "message", "fields": { ... } }`.

## Files

```
src/server.js            starts the server
src/app.js               middleware + routes
src/config.js            settings (.env)
src/db.js                the database and its table
src/catalog.js           allowed values + matching of typed Persian text
src/validate.js          checks the form data
src/upload.js            receives and saves the photo safely
src/products.js          save / read products
src/routes/              /api/products and /api/catalog
src/middleware/          admin check, error handling
```

## Good to know

- `category` must be one of the sub-categories of the Build page (typing a unique part like `بلیزر` is enough);
  the Build page filters by them. The lists are read from `src/data/buildFilters.js`.
- `color` is matched to the 10 colors of the filter. Other colors (e.g. سرمه‌ای) are saved as text but are not matched by the color filter.
- **Security:** there is no login on the server yet, so `ADMIN_KEY` in `.env` is only a temporary password
  (also set `VITE_ADMIN_KEY` in the frontend `.env`). It is visible in the browser, so a real login is needed before going online.
