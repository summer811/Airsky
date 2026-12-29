# Airsky

A lightweight personal start page with a live clock, quick links, search-engine selection, and a persistent dark/light theme.

## Deploy with Cloudflare Pages

1. In Cloudflare, open **Workers & Pages → Create → Pages → Connect to Git**.
2. Select the GitHub repository `summer811/Airsky`.
3. Configure the build:
   - Production branch: `main`
   - Framework preset: **None**
   - Build command: leave empty
   - Build output directory: `/`
4. Save and deploy.

This is a static site; no build step, API key, or server-side function is required.

## Custom domain

In the Pages project, open **Custom domains** and add `start.20070403.xyz`. Follow the DNS instructions shown by Cloudflare and wait for the certificate to become active.

## Local preview

Serve this directory with any static HTTP server, for example:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Project structure

- `index.html` — page structure
- `src/style.css` — responsive visual design
- `src/app.js` — clock, theme, and search behavior
- `opensearch.xml` — browser search integration

## License

MIT