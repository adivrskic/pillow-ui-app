// Serves build/client the way Netlify does: exact files, page.html at /page, redirects (also from a folder to its
// address with a slash), 404.html and /mcp.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPillowMcp } from '@adivrskic/pillow/mcp';

const root = fileURLToPath(new URL('../build/client', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.xml': 'application/xml', '.data': 'text/x-script', '.webmanifest': 'application/manifest+json' };
const redirects = [...readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8').matchAll(/\[\[redirects\]\]\s+from = "([^"]+)"\s+to = "([^"]+)"/g)].map((m) => [m[1], m[2]]);
const mcp = createPillowMcp();

export const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path === '/mcp') {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const answer = await mcp.handle(new Request('http://localhost/mcp', { method: req.method, headers: Object.entries(req.headers).map(([k, v]) => [k, String(v)]), ...(chunks.length ? { body: Buffer.concat(chunks) } : {}) }));
    res.writeHead(answer.status, Object.fromEntries(answer.headers));
    return res.end(await answer.text());
  }
  const moved = redirects.find(([from]) => from === path);
  if (moved) return res.writeHead(301, { location: moved[1] }).end();
  const base = normalize(join(root, path));
  const isFile = (f) => f.startsWith(root) && existsSync(f) && statSync(f).isFile();
  const file = [base, `${base}.html`, join(base, 'index.html')].find(isFile);
  if (file === join(base, 'index.html') && !path.endsWith('/')) return res.writeHead(301, { location: `${path}/` }).end();
  res.writeHead(file ? 200 : 404, { 'content-type': types[extname(file ?? '.html')] ?? 'application/octet-stream' });
  createReadStream(file ?? join(root, '404.html')).pipe(res);
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 5198);
  server.listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
}
