import { reactRouter } from '@react-router/dev/vite';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { siteFiles } from './scripts/site-files.ts';

// PILLOW=../pillow-ui uses a library checkout next to this one in place of the packed copy.
const local = process.env.PILLOW;
const dist = local ? fileURLToPath(new URL(`${local}/dist/`, import.meta.url)) : undefined;
if (dist && !existsSync(dist)) throw new Error(`Build the library first: ${dist} doesn't exist.`);

export default defineConfig({
  plugins: [reactRouter(), siteFiles()],
  resolve: dist
    ? {
        alias: [
          { find: /^@adivrskic\/pillow$/, replacement: `${dist}index.js` },
          { find: '@adivrskic/pillow/styles.css', replacement: `${dist}styles.css` },
          { find: '@adivrskic/pillow/ai', replacement: `${dist}ai/index.js` },
          { find: '@adivrskic/pillow/mcp', replacement: `${dist}ai/mcp.js` },
          { find: '@adivrskic/pillow/search', replacement: `${dist}components/command-menu/search.js` },
          { find: '@adivrskic/pillow/theme', replacement: `${dist}theme/index.js` },
          { find: '@adivrskic/pillow/contour', replacement: `${dist}contour/index.js` },
          { find: '@adivrskic/pillow/examples', replacement: `${dist}examples.js` },
        ],
        dedupe: ['react', 'react-dom'],
      }
    : undefined,
  server: { fs: { allow: ['..'] } },
  build: {
    // Relative colors and light-dark() have to reach the browser as written.
    cssTarget: 'esnext',
    assetsInlineLimit: 0,
  },
});
