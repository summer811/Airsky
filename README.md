# Airsky

A minimal personal start page with a live clock, random anime wallpaper, automatic system light/dark appearance, and multi-engine search.

## Features

- Random landscape background from [LoliAPI](https://docs.loliapi.com/api-shi-yong-wen-dang/sui-ji-er-ci-yuan-tu-pian), blurred for readability.
- Automatically follows the operating system's light/dark appearance.
- Google search results powered by the server-side Serper proxy.
- Bing, DuckDuckGo, and Yandex search shortcuts represented by Font Awesome brand icons.
- Responsive layout and OpenSearch support.

## Cloudflare Pages configuration

Set `SERPER_API_KEY` as a production Secret in Pages → Settings → Variables and Secrets. The key is only read by the server-side Worker and is never sent to the browser.

The production domain is `evater.net`.

## Project structure

- `index.html` — page structure
- `src/style.css` — responsive visual design
- `src/app.js` — clock, automatic theme, wallpaper, and search behavior
- `_worker.js` — Serper API proxy and static asset fallback
- `opensearch.xml` — browser search integration

## License

MIT
