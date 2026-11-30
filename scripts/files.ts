import { componentMarkdown, llmsFull, llmsTxt, manifest, migrationMarkdown, searchEntries } from '@adivrskic/pillow/ai';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { componentPages, guides, pages } from './paths.ts';

/** Where the site lives. SITE_URL moves it to another address. */
export const SITE = (process.env.SITE_URL ?? manifest.homepage).replace(/\/+$/, '');

// Builds and the dev server both start at the top of the project, and this file is bundled elsewhere.
const content = (file: string) => readFileSync(resolve('app/content', `${file}.md`), 'utf8').replace(/\r\n/g, '\n');
export const guideMarkdown = (file: string) => content(file).replace('{{migration}}', () => migrationMarkdown().split('\n').slice(4).join('\n'));
const plain = (md: string) => md.replace(/```[\s\S]*?```/g, ' ').replace(/[#*`|>[\]()-]/g, ' ').replace(/\s+/g, ' ');
const slugify = (text: string) => text.toLowerCase().replace(/[`'’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Everything the build writes besides pages: Markdown for assistants, data, the sitemap. */
export function siteFileContents(): Record<string, string> {
  const files: Record<string, string> = {
    '/llms.txt': llmsTxt(manifest, SITE),
    '/llms-full.txt': llmsFull(manifest),
    '/manifest.json': JSON.stringify(manifest),
  };
  for (const c of manifest.components) files[`/components/${c.slug}.md`] = componentMarkdown(c, manifest);
  for (const g of guides) files[g.slug ? `/docs/${g.slug}.md` : '/docs.md'] = guideMarkdown(g.file);

  const search = [
    { id: 'p-components', kind: 'guide', title: 'All components', detail: `${manifest.components.length} components with live previews`, path: '/components', keywords: ['gallery', 'index', 'list'], weight: 3 },
    { id: 'p-contours', kind: 'guide', title: 'Contour lab', detail: 'Draw relief from a seed, a shape, a formula or an image', path: '/contours', keywords: ['generator', 'topographic', 'svg', 'random', 'draw', 'background'], weight: 3 },
    { id: 'p-studio', kind: 'guide', title: 'Theme studio', detail: 'Pick colors and light, check contrast and copy the CSS', path: '/studio', keywords: ['theme', 'colors', 'customize', 'generator', 'css', 'dark mode'], weight: 3 },
    ...guides.flatMap((g) => {
      const md = guideMarkdown(g.file);
      const path = g.slug ? `/docs/${g.slug}` : '/docs';
      const intro = md.split('\n').find((l) => l && !l.startsWith('#')) ?? '';
      return [
        { id: `g-${g.file}`, kind: 'guide', title: g.title, detail: intro, path, keywords: g.keywords, text: plain(md).slice(0, 1500), weight: 2 },
        ...[...md.matchAll(/^## (.+)\n+([^\n#|`-][^\n]*)?/gm)].map((m, i) => ({ id: `g-${g.file}-${i}`, kind: 'guide', title: `${g.title}: ${m[1]}`, detail: m[2] ?? '', path: `${path}#${slugify(m[1]!)}`, keywords: [], text: m[2] ?? '' })),
      ];
    }),
    ...searchEntries(manifest),
  ];
  files['/search.json'] = JSON.stringify(search);
  files['/sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...pages, ...componentPages].map((p) => `  <url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`;
  files['/robots.txt'] = `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;
  files['/server.json'] = JSON.stringify({ name: 'pillow-ui', title: 'Pillow UI', description: 'Components, themes and contours for a neumorphic React library.', version: manifest.version, remotes: [{ type: 'streamable-http', url: `${SITE}/mcp` }], packages: [{ registryType: 'npm', identifier: manifest.name, version: manifest.version, transport: { type: 'stdio' }, packageArguments: [{ type: 'positional', value: 'mcp' }] }] }, null, 2);
  return files;
}
