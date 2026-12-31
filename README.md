# Airsky

A lightweight personal start page with a live clock, quick links, Google search results powered by Serper, and a persistent dark/light theme.

## Deploy with Cloudflare Pages

This project is deployed on Cloudflare Pages. The static assets are served from the project root, and the search endpoint is implemented as a Pages Function at `functions/api/search.js`.

Set the production environment variable in **Settings → Functions → Environment Variables**:

- `SERPER_API_KEY` — Secret containing your Serper API key.

The key is only read by the server-side Function and is never sent to the browser.

## Custom domain

The production custom domain is `evater.net`. Manage it in the Pages project's **Custom domains** section and keep its DNS record pointed to the Pages project.

## Search behavior

- Google uses the server-side `/api/search` endpoint backed by Serper.
- Bing, DuckDuckGo, and Yandex continue to open their respective search engines.
- URL-like input navigates directly to the supplied URL.

## Local preview

Static assets can be previewed with any HTTP server, but the Pages Function requires the Cloudflare Pages local runtime to test end-to-end.

## Project structure

- `index.html` — page structure
- `src/style.css` — responsive visual design
- `src/app.js` — clock, theme, and search behavior
- `functions/api/search.js` — Serper API proxy
- `opensearch.xml` — browser search integration

## License

MIT
