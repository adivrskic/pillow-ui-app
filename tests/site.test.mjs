// Checks the built site the way a visitor, a crawler and an assistant would meet it. Run `npm run build` first.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, sep } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../build/client', import.meta.url));
assert.ok(existsSync(root), 'Build the site before testing it.');
const { server } = await import('../scripts/preview.mjs');
let origin;
before(() => new Promise((done) => server.listen(0, '127.0.0.1', () => ((origin = `http://127.0.0.1:${server.address().port}`), done()))));
after(() => {
  server.close();
  server.closeAllConnections();
});

const html = readdirSync(root, { recursive: true })
  .filter((f) => f.endsWith('.html'))
  .map((f) => ({ path: f === 'index.html' ? '/' : `/${f.split(sep).join('/').slice(0, -'.html'.length)}`, body: readFileSync(join(root, f), 'utf8') }));
const pages = html.filter((p) => p.path !== '/404');
const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));
const one = (body, pattern) => [...body.matchAll(pattern)].map((m) => m[1]);
const decode = (s) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');

test('every component and guide has its own page', () => {
  for (const c of manifest.components) assert.ok(pages.some((p) => p.path === `/components/${c.slug}`), c.slug);
  assert.ok(pages.length >= manifest.components.length + 10);
});

test('every page has one title, description, canonical address and h1, and no two share them', () => {
  const seen = { title: new Map(), description: new Map() };
  for (const { path, body } of pages) {
    const title = one(body, /<title>([^<]*)<\/title>/g);
    const description = one(body, /<meta name="description" content="([^"]*)"/g);
    const canonical = one(body, /<link rel="canonical" href="([^"]*)"/g);
    assert.equal(title.length, 1, path);
    assert.equal(description.length, 1, path);
    assert.deepEqual(canonical, [`https://pillow-ui.netlify.app${path}`], path);
    assert.equal(one(body, /<h1[^>]*>([\s\S]*?)<\/h1>/g).length, 1, `${path} has one h1`);
    assert.ok(decode(title[0]).length <= 65, `${path} title is ${decode(title[0]).length} long`);
    const length = decode(description[0]).length;
    assert.ok(length >= 50 && length <= 220, `${path} description is ${length} long`);
    for (const [kind, value] of [['title', title[0]], ['description', description[0]]]) {
      assert.ok(!seen[kind].has(value), `${path} and ${seen[kind].get(value)} share a ${kind}`);
      seen[kind].set(value, path);
    }
  }
});

test('headings never skip a level', () => {
  for (const { path, body } of pages) {
    const main = body.slice(body.indexOf('<main'), body.indexOf('</main>')).replace(/<(div|nav)[^>]*(?:class="(?:tile-view|stage-view|block-view|showcase|side)"|aria-label="Documentation")[\s\S]*?(?=<(?:article|section|h1|h2|li|footer|p) )/g, '');
    const levels = one(main, /<h([1-6])/g).map(Number);
    const first = levels.indexOf(1);
    for (let i = first + 1; i < levels.length; i++) assert.ok(levels[i] <= levels[i - 1] + 1, `${path}: h${levels[i - 1]} then h${levels[i]}`);
  }
});

test('structured data can be parsed', () => {
  for (const { path, body } of pages) {
    const blocks = one(body, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g);
    assert.ok(blocks.length, path);
    for (const b of blocks) assert.equal(JSON.parse(b)['@context'], 'https://schema.org', path);
  }
});

test('every link and image on the site leads somewhere', async () => {
  const broken = [];
  const checked = new Map();
  for (const { path, body } of html) {
    const ids = new Set(one(body, /\sid="([^"]+)"/g));
    for (const href of one(body.replace(/<script[\s\S]*?<\/script>/g, ''), /(?:href|src)="([^"]+)"/g).map(decode)) {
      if (/^(https?:|mailto:|data:)/.test(href)) continue;
      const [target, hash] = href.split('#');
      if (!target) {
        // Demos link to anchors of their own, which are the only ones allowed not to exist.
        if (hash && !ids.has(hash) && !/^(as-link|surveys|north-field|home|training|statistics)$/.test(hash)) broken.push(`${path}: #${hash}`);
        continue;
      }
      if (!checked.has(target)) checked.set(target, (await fetch(origin + target, { redirect: 'manual' })).status);
      if (checked.get(target) !== 200) broken.push(`${path}: ${target} (${checked.get(target)})`);
    }
  }
  assert.deepEqual([...new Set(broken)], []);
});

test('social images exist and are the size they say', () => {
  for (const { path, body } of pages) {
    const [image] = one(body, /<meta property="og:image" content="https:\/\/pillow-ui\.netlify\.app([^"]+)"/g);
    const png = readFileSync(join(root, image));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], path);
  }
});

test('content is in the HTML, before any script runs', () => {
  const button = pages.find((p) => p.path === '/components/button').body;
  const text = button.slice(button.indexOf('<main'), button.indexOf('</main>')).replace(/<[^>]+>/g, ' ');
  for (const part of ['Starts an action when pressed', 'Takes the full width of its container', 'Enter or Space', 'Publish']) assert.ok(text.includes(part), part);
});

test('old addresses move to the new ones', async () => {
  for (const [from, to] of [['/overview/installation', '/docs'], ['/overview/latest-updates', '/docs/changelog'], ['/components/container', '/components/surface']]) {
    const r = await fetch(origin + from, { redirect: 'manual' });
    assert.deepEqual([r.status, r.headers.get('location')], [301, to]);
  }
});

test('every address in the sitemap answers by itself, without a redirect', async () => {
  for (const { path } of pages) assert.equal((await fetch(origin + path, { redirect: 'manual' })).status, 200, path);
});

test('a missing page says so, with the right status and out of the index', async () => {
  const r = await fetch(`${origin}/components/nope`);
  assert.equal(r.status, 404);
  const body = await r.text();
  assert.match(body, /nothing at this address/);
  assert.match(body, /<meta name="robots" content="noindex"/);
});

test('assistants get Markdown for every page, an index and the data', async () => {
  const index = await (await fetch(`${origin}/llms.txt`)).text();
  for (const address of index.match(/https:\/\/pillow-ui\.netlify\.app\/[\w./#-]*/g)) {
    const path = new URL(address).pathname;
    if (path === '/mcp') continue;
    assert.equal((await fetch(origin + path)).status, 200, path);
  }
  for (const f of ['llms-full.txt', 'manifest.json', 'search.json', 'sitemap.xml', 'robots.txt', 'server.json']) assert.ok(statSync(join(root, f)).size > 60, f);
});

test('the sitemap lists every page and nothing else', () => {
  const listed = one(readFileSync(join(root, 'sitemap.xml'), 'utf8'), /<loc>https:\/\/pillow-ui\.netlify\.app([^<]*)<\/loc>/g);
  assert.deepEqual(listed.sort(), pages.map((p) => p.path).sort());
});

test('the MCP server answers at /mcp, in both protocols', async () => {
  const post = (body, headers = {}) => fetch(`${origin}/mcp`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
  const old = await (await post({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25' } })).json();
  assert.equal(old.result.serverInfo.name, 'pillow-ui');
  const meta = { 'io.modelcontextprotocol/protocolVersion': '2026-07-28', 'io.modelcontextprotocol/clientCapabilities': {} };
  const modern = await (await post({ jsonrpc: '2.0', id: 2, method: 'server/discover', params: { _meta: meta } }, { 'mcp-protocol-version': '2026-07-28', 'mcp-method': 'server/discover' })).json();
  assert.equal(modern.result.supportedVersions[0], '2026-07-28');
});

test('pages stay light', () => {
  const size = (f) => statSync(join(root, f)).size;
  const scripts = readdirSync(join(root, 'assets')).filter((f) => f.endsWith('.js'));
  const total = scripts.reduce((n, f) => n + size(`assets/${f}`), 0);
  assert.ok(total < 720_000, `All scripts together are ${total} bytes`);
  for (const { path, body } of pages) assert.ok(body.length < 260_000, `${path} is ${body.length} bytes`);
});

test('private details and leftovers stay out', () => {
  for (const { path, body } of html) {
    assert.doesNotMatch(body, /mailto:|localhost|lorem ipsum|undefined<|\[object Object\]/i, path);
  }
});
