# pillow-ui-app

The documentation site of [Pillow UI](https://github.com/adivrskic/pillow): playgrounds for every component, a contour lab, a theme studio, guides, and an MCP server at `/mcp`.

## Develop

```sh
npm install
npm run dev
```

To work on the library at the same time, keep its checkout next to this one and run `PILLOW=../pillow-ui npm run dev` after building it.

## How it fits together

- React Router prerenders every page to HTML. Nothing runs on a server except `/mcp`, which is one Netlify function.
- The library is installed from `vendor/`, so the site can be deployed before a version is on npm. `npm run sync` builds the checkout next door, packs it and installs it here. Once the version is published, replace the `file:` dependency with the version number.
- Component pages, search, `llms.txt`, the Markdown pages and the sitemap all come from the library's manifest. Adding a component to the library adds it here.
- Guides are Markdown in `app/content`.
- `SITE_URL` and `VITE_SITE_URL` move the site to another address.

## Check

```sh
npm run check   # types, build, and tests on the built pages
npm run e2e     # the built site in a real browser
```

The browser checks need Chromium: `npx playwright-core install chromium`, or set `CHROME_PATH`.
