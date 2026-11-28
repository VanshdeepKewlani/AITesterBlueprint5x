# Acme Workspace — Login + Dashboard (React)

A dummy app with a login page on the home route; a successful login lands the user on a dashboard.

## Run

Open `index.html` directly in a browser (no build step, no network — React UMD is vendored in `vendor/`).

## Build a single-file version

```bash
node build.mjs   # writes dist/index.html with everything inlined
```

## Demo credentials

| Field | Value |
| --- | --- |
| Email | `qa@acme.io` |
| Password | `Test@1234` |

Any other combination shows an inline "Incorrect email or password" error.

## Files

- `index.html` — page shell + all CSS
- `app.js` — React components (`Login`, `Dashboard`, `App`), plain JS (no JSX)
- `build.mjs` — inlines vendor + app into `dist/index.html`
- `serve.mjs` — optional static server (`node serve.mjs dist 4173`)
