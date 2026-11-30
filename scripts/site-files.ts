import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { Plugin } from 'vite';

const types: Record<string, string> = { txt: 'text/plain', md: 'text/markdown', json: 'application/json', xml: 'application/xml' };

/** Serves the generated files and the MCP server while developing. */
export function siteFiles(): Plugin {
  return {
    name: 'pillow-site-files',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = (req.url ?? '').split('?')[0]!;
        if (path === '/mcp') {
          const { createPillowMcp } = await import('@adivrskic/pillow/mcp');
          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk as Buffer);
          const headers = Object.fromEntries(Object.entries(req.headers).map(([k, v]) => [k, String(v)]));
          const answer = await createPillowMcp().handle(new Request('http://localhost/mcp', { method: req.method, headers, ...(chunks.length ? { body: Buffer.concat(chunks) } : {}) }));
          res.writeHead(answer.status, Object.fromEntries(answer.headers));
          res.end(await answer.text());
          return;
        }
        if (!/\.(txt|md|json|xml)$/.test(path)) return next();
        const { siteFileContents } = (await server.ssrLoadModule('/scripts/files.ts')) as typeof import('./files.ts');
        const body = siteFileContents()[path];
        if (body === undefined) return next();
        res.setHeader('content-type', `${types[path.split('.').pop()!]}; charset=utf-8`);
        res.end(body);
      });
    },
  };
}

/** Writes the same files next to the pages once they're built. */
export async function writeSiteFiles(out: string) {
  const { siteFileContents } = await import('./files.ts');
  const files = siteFileContents();
  for (const [path, body] of Object.entries(files)) {
    const file = join(out, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, body);
  }
  const missing = join(out, '404/index.html');
  if (existsSync(missing)) writeFileSync(join(out, '404.html'), readFileSync(missing));
  console.log(`${Object.keys(files).length} site files written`);
}
