// The built site in a real browser: every playground, search, the lab, overlays, the saved look, and whether
// the theme math in JavaScript gives the colors the browser paints.
import { createTheme, parseHex, THEME_PRESETS } from '@adivrskic/pillow/theme';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { withSite } from './browser.mjs';

let pass = 0;
const fails = [];
await withSite(async (browser, at) => {
  const check = (name, ok, extra = '') => (ok ? pass++ : fails.push(`${name} ${extra}`));
  const fresh = async (path, o = {}) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true, ...o });
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    page.on('pageerror', (e) => fails.push(`exception on ${path}: ${e.message}`));
    page.on('console', (m) => m.type() === 'error' && fails.push(`console on ${path}: ${m.text()}`));
    await page.goto(at + path, { waitUntil: 'load' });
    await page.waitForTimeout(400);
    return page;
  };
  const run = async (name, fn) => {
    try {
      await fn();
    } catch (e) {
      fails.push(`${name} threw: ${e.message.split('\n').slice(0, 3).join(' ')}`);
    }
  };

  await run('playground', async () => {
    const p = await fresh('/components/button');
    const controls = p.locator('.play-controls');
    await controls.getByText('solid', { exact: true }).click();
    await controls.getByLabel('tone').selectOption('danger');
    await controls.getByLabel('children').fill('Delete album');
    await p.waitForTimeout(150);
    const button = p.locator('.stage-view .pw-button').first();
    check('preview follows', (await button.textContent()) === 'Delete album' && (await button.getAttribute('data-variant')) === 'solid');
    const code = await p.locator('.play .code code').textContent();
    check('code follows', code.includes('<Button variant="solid" tone="danger">Delete album</Button>'), code);
    check('address follows', p.url().includes('variant=solid') && p.url().includes('tone=danger'), p.url());
    const q = await fresh(new URL(p.url()).pathname + new URL(p.url()).search);
    check('a shared link restores it', (await q.locator('.stage-view .pw-button').first().textContent()) === 'Delete album');
    await p.getByRole('button', { name: 'Copy prompt' }).click();
    const clip = await p.evaluate(() => navigator.clipboard.readText());
    check('prompt has the code', clip.includes('variant="solid"') && clip.includes('/components/button.md'));
    check('toast shows', await p.locator('.pw-toast').isVisible());
    await p.getByRole('button', { name: 'Reset the demo' }).click();
    check('reset clears the address', !p.url().includes('?'), p.url());
    await p.getByRole('button', { name: 'Light and material' }).click();
    await p.waitForTimeout(250);
    const box = await p.locator('.pw-popover:popover-open').boundingBox();
    check('popover is on screen', box && box.x >= 0 && box.x + box.width <= 1280 && box.y >= 0, JSON.stringify(box));
    await p.keyboard.press('Escape');
    check('Escape closes the popover', (await p.locator('.pw-popover:popover-open').count()) === 0);
    await p.context().close();
    await q.context().close();
  });

  await run('bad links', async () => {
    const p = await fresh('/components/ring?value=abc&tone=nope&size=99999&thickness=-4');
    check('nonsense in the address is ignored', await p.locator('.stage-view .pw-ring').first().isVisible());
    const s = await fresh('/studio?base=zzz&accent=123456&depth=900');
    check('studio clamps', (await s.evaluate(() => document.documentElement.style.getPropertyValue('--pw-depth'))) === '3');
    await p.context().close();
    await s.context().close();
  });

  await run('every playground survives its own controls', async () => {
    const manifest = JSON.parse(readFileSync(new URL('../../build/client/manifest.json', import.meta.url), 'utf8'));
    const p = await fresh('/components/surface');
    for (const c of manifest.components) {
      await p.goto(`${at}/components/${c.slug}`, { waitUntil: 'load' });
      await p.waitForTimeout(250);
      const result = await p.evaluate(async () => {
        const wait = () => new Promise((r) => setTimeout(r, 12));
        const form = document.querySelector('.play-controls');
        const setValue = (el, v) => {
          Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v);
          el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        };
        let n = 0;
        for (const el of form.querySelectorAll('input, select')) {
          n++;
          if (el.type === 'radio' || el.type === 'checkbox') el.click();
          else if (el.type === 'range') {
            setValue(el, el.max);
            await wait();
            setValue(el, el.min);
          } else if (el.tagName === 'SELECT') {
            for (const o of [...el.options]) {
              setValue(el, o.value);
              await wait();
            }
          } else if (el.type === 'text') setValue(el, el.value.startsWith('#') ? '#aa3355' : 'x');
          await wait();
        }
        await wait();
        return { n, failed: Boolean(document.querySelector('.stage-failed')), empty: !document.querySelector('.stage-view')?.children.length, code: document.querySelector('.play .code code').textContent };
      });
      check(`${c.name} survives`, !result.failed, `${result.n} controls`);
      check(`${c.name} code has no leftovers`, !/\{\.\.\.props\}|undefined|\[object/.test(result.code), result.code.slice(0, 200));
      const opens = (result.code.match(/</g) ?? []).length;
      check(`${c.name} code has an element`, opens > 0 && result.code.includes(`<${c.name}`));
    }
    await p.context().close();
  });

  await run('search', async () => {
    const p = await fresh('/');
    await p.keyboard.press('Control+k');
    await p.waitForTimeout(500);
    check('suggestions show', (await p.getByRole('option').count()) >= 8, String(await p.getByRole('option').count()));
    await p.keyboard.type('buton');
    await p.waitForTimeout(250);
    check('a typo still finds it', (await p.getByRole('option').first().textContent()).startsWith('Button'));
    await p.keyboard.press('Enter');
    await p.waitForURL('**/components/button');
    check('Enter opens the page', true);
    await p.getByRole('button', { name: 'Search' }).click();
    await p.keyboard.type('onValueChange slider');
    await p.waitForTimeout(250);
    check('props are found', (await p.locator('.pw-command').getByRole('option').first().textContent()).includes('Slider'));
    await p.keyboard.press('Escape');
    await p.waitForTimeout(100);
    check('Escape closes search', (await p.getByRole('combobox', { name: 'Search Pillow UI' }).count()) === 0);
    check('focus returns', (await p.evaluate(() => document.activeElement?.className)) === 'search-open');
    await p.context().close();
  });

  await run('client navigation', async () => {
    const p = await fresh('/components/button');
    for (const name of ['Dial', 'Contour', 'CommandMenu']) {
      await p.locator('.side').getByRole('link', { name, exact: true }).click();
      await p.waitForTimeout(350);
      check(`navigates to ${name}`, (await p.locator('h1').textContent()) === name);
      check(`title for ${name}`, (await p.title()).startsWith(`${name} component`), await p.title());
      const code = await p.locator('.play .code code').textContent();
      check(`playground for ${name}`, code.includes(`<${name}`), code.slice(0, 80));
    }
    await p.goBack();
    await p.waitForTimeout(300);
    check('back works', (await p.locator('h1').textContent()) === 'Contour');
    await p.context().close();
  });

  await run('look', async () => {
    const p = await fresh('/');
    await p.locator('.presets').getByRole('button', { name: 'Plum' }).click();
    check('preset recolors', (await p.evaluate(() => getComputedStyle(document.body).getPropertyValue('--pw-base').trim())) === '#2f2238');
    await p.reload({ waitUntil: 'commit' });
    await p.waitForSelector('.hero');
    check('stays after a reload', (await p.evaluate(() => document.documentElement.style.getPropertyValue('--pw-base'))) === '#2f2238');
    await p.waitForTimeout(400);
    await p.getByRole('button', { name: 'Switch between light and dark' }).click();
    check('toggle puts the base away', (await p.evaluate(() => [document.documentElement.style.getPropertyValue('--pw-base'), document.documentElement.dataset.pwScheme].join())) === ',light');
    const dial = p.getByRole('slider', { name: 'Move the light' });
    const box = await dial.boundingBox();
    await p.mouse.move(box.x + box.width / 2, box.y + 8);
    await p.mouse.down();
    await p.mouse.move(box.x + box.width - 6, box.y + box.height / 2, { steps: 6 });
    await p.mouse.up();
    check('dragging to the right points the light right', (await dial.getAttribute('aria-valuenow')) === '90', await dial.getAttribute('aria-valuenow'));
    check('shadows follow the light', (await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--pw-light').trim())) === '90deg');
    await dial.focus();
    await p.keyboard.press('ArrowRight');
    check('dial works from the keyboard', (await dial.getAttribute('aria-valuenow')) === '95');
    await p.getByRole('button', { name: 'Draw another contour' }).click();
    await p.context().close();
  });

  await run('overlays', async () => {
    let p = await fresh('/components/menu');
    await p.locator('.stage-view').getByRole('button', { name: 'Project actions' }).first().click();
    await p.waitForTimeout(200);
    const trigger = await p.locator('.stage-view .pw-button').first().boundingBox();
    const menu = await p.locator('.pw-menu:popover-open').boundingBox();
    check('menu sits under its button', Math.abs(menu.x - trigger.x) < 2 && Math.abs(menu.y - trigger.y - trigger.height - 10) < 3, JSON.stringify([trigger, menu]));
    await p.keyboard.press('ArrowDown');
    check('menu moves', (await p.evaluate(() => document.activeElement.textContent)).startsWith('Duplicate'));
    await p.keyboard.press('Escape');
    check('menu gives focus back', (await p.evaluate(() => document.activeElement.textContent)) === 'Project actions');
    await p.context().close();
    p = await fresh('/components/dialog');
    await p.locator('.stage-view').getByRole('button', { name: 'Delete album' }).first().click();
    check('dialog is modal', await p.locator('dialog.pw-dialog[open]').first().evaluate((d) => d.matches(':modal')));
    await p.keyboard.press('Escape');
    await p.waitForTimeout(120);
    check('Escape closes the dialog', (await p.locator('dialog.pw-dialog[open]').count()) === 0);
    await p.locator('.stage-view').getByRole('button', { name: 'Delete album' }).first().click();
    await p.mouse.click(20, 20);
    await p.waitForTimeout(120);
    check('a click outside closes it', (await p.locator('dialog.pw-dialog[open]').count()) === 0);
    await p.context().close();
    p = await fresh('/components/tooltip');
    await p.locator('.stage-view').getByRole('button', { name: 'Copy link' }).first().hover();
    await p.waitForTimeout(600);
    check('tooltip shows on hover', (await p.locator('.pw-tooltip:popover-open').textContent()) === 'Copies the link to this page');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(100);
    check('Escape hides the tooltip', (await p.locator('.pw-tooltip:popover-open').count()) === 0);
    await p.context().close();
    p = await fresh('/components/toast');
    await p.getByRole('button', { name: 'Delete photo' }).click();
    await p.waitForTimeout(200);
    check('toast appears', (await p.locator('.pw-toaster:popover-open .pw-toast').count()) >= 1);
    await p.context().close();
  });

  await run('contour lab', async () => {
    const p = await fresh('/contours?seed=low-cove-84&pattern=ripples&levels=8');
    check('link restores the drawing', (await p.locator('.lab-canvas .pw-contour-art > svg').count()) >= 6 && (await p.getByLabel('Seed').inputValue()) === 'low-cove-84');
    const d1 = await p.locator('.lab-canvas path').first().getAttribute('d');
    await p.getByRole('button', { name: 'Draw another' }).click();
    await p.waitForTimeout(200);
    check('draw another changes it', d1 !== (await p.locator('.lab-canvas path').first().getAttribute('d')));
    const [svg] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Download SVG' }).click()]);
    const text = readFileSync(await svg.path(), 'utf8');
    check('SVG downloads', text.startsWith('<svg') && text.includes('feDropShadow'));
    const [png] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Download PNG' }).click()]);
    const bytes = readFileSync(await png.path());
    check('PNG downloads at twice the size', bytes.readUInt32BE(16) === 3200, String(bytes.readUInt32BE(16)));
    await p.locator('.lab-bar').getByText('Draw', { exact: true }).click();
    const box = await p.locator('.lab-canvas').boundingBox();
    const spot = (t) => [box.x + box.width * (0.36 + 0.26 * Math.cos(t)), box.y + box.height * (0.56 + 0.2 * Math.sin(t) * (1 + 0.25 * Math.cos(3 * t)))];
    await p.mouse.move(...spot(0));
    await p.mouse.down();
    for (let i = 1; i <= 40; i++) await p.mouse.move(...spot((i / 40) * 6.283));
    await p.mouse.up();
    await p.waitForTimeout(250);
    check('a drawn shape becomes contours', (await p.locator('.lab-canvas .pw-contour-art > svg').count()) >= 4);
    check('its code has the outline', (await p.locator('.lab-code .code code').textContent()).includes('const outline = [['));
    await p.locator('.lab-bar').getByText('Formula', { exact: true }).click();
    const formula = p.getByLabel('Height at x, y');
    await formula.fill('sin(r*9) * 2^x');
    await p.waitForTimeout(250);
    check('a formula draws', (await p.locator('.lab-canvas .pw-contour-art > svg').count()) >= 3);
    check('its code is JavaScript', (await p.locator('.lab-code .code code').textContent()).includes('Math.sin(Math.hypot(x, y)*9) * 2**x'), await p.locator('.lab-code .code code').textContent());
    await formula.fill('sin(r*9');
    check('a half-typed formula says what is missing', (await p.locator('.pw-field-hint[role=alert]').textContent()).includes('missing'));
    await formula.fill('alert(1)');
    check('nothing but math runs', (await p.locator('.pw-field-hint[role=alert]').textContent()).includes('understands'));
    await formula.fill('constructor(1)');
    check('no way to reach the prototype', (await p.locator('.pw-field-hint[role=alert]').textContent()).includes('understands'));
    await p.locator('.lab-bar').getByText('Image', { exact: true }).click();
    await p.locator('input[type=file]').setInputFiles(fileURLToPath(new URL('../../public/icon-512.png', import.meta.url)));
    await p.waitForTimeout(600);
    check('a picture becomes contours', (await p.locator('.lab-canvas .pw-contour-art > svg').count()) >= 2);
    await p.locator('input[type=file]').setInputFiles({ name: 'x.png', mimeType: 'image/png', buffer: Buffer.from('not a picture') });
    await p.waitForTimeout(300);
    check('a broken file is explained', await p.getByText('couldn’t be read as a picture').isVisible());
    await p.context().close();
  });

  await run('theme math', async () => {
    const p = await fresh('/404');
    for (const t of [...THEME_PRESETS, { name: 'mid', base: '#8f9bb0', accent: '#224488' }, { name: 'gray', base: '#eeeeee', accent: '#333333' }, { name: 'faint', base: '#f0eef2', accent: '#5a5560' }, { name: 'faint and dark', base: '#2a292d', accent: '#c9c4d4' }, { name: 'red', base: '#f3d9d9', accent: '#aa2222' }]) {
      const theme = createTheme(t);
      const seen = await p.evaluate(({ vars, scheme }) => {
        const el = document.createElement('div');
        el.setAttribute('data-pillow', '');
        el.setAttribute('data-pw-scheme', scheme);
        for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
        document.body.append(el);
        const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
        const out = {};
        for (const [name, v] of [['shade', '--pw-shade'], ['shine', '--pw-shine'], ['well', '--pw-well'], ['ink', '--pw-ink'], ['inkSoft', '--pw-ink-soft'], ['line', '--pw-line'], ['accentInk', '--pw-accent-ink'], ['success', '--pw-success'], ['warning', '--pw-warning'], ['danger', '--pw-danger'], ['info', '--pw-info']]) {
          el.style.color = `var(${v})`;
          canvas.fillStyle = getComputedStyle(el).color;
          canvas.fillRect(0, 0, 1, 1);
          out[name] = [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
        }
        el.remove();
        return out;
      }, theme);
      for (const [name, rgb] of Object.entries(seen)) {
        const mine = parseHex(theme.colors[name]).map((c) => Math.round(c * 255));
        const off = Math.max(...mine.map((c, i) => Math.abs(c - rgb[i])));
        check(`${t.name} ${name} matches the browser`, off <= 4, `off by ${off}: ${mine} against ${rgb}`);
      }
    }
    await p.context().close();
  });

  await run('layout', async () => {
    for (const [w, h] of [[1440, 900], [1920, 1080], [763, 906], [390, 844]]) {
      const p = await fresh('/', { viewport: { width: w, height: h } });
      const hero = await p.locator('.hero').boundingBox();
      check(`hero fills ${w}x${h}`, hero.x === 0 && hero.y === 0 && hero.width === w && hero.height >= h, JSON.stringify(hero));
      const heights = await p.locator('.showcase > *').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
      check(`showcase cards share a height at ${w}`, heights.length === 3 && new Set(heights).size === 1, heights.join(', '));
      if (w > 1100) {
        await p.goto(at + '/contours', { waitUntil: 'load' });
        const canvas = await p.locator('.lab-canvas').boundingBox();
        check(`lab fills ${w}`, canvas.x === 0 && canvas.width === w && canvas.height >= h, JSON.stringify(canvas));
        await p.goto(at + '/studio', { waitUntil: 'load' });
        const studio = await p.locator('.studio').boundingBox();
        check(`studio fills ${w}`, studio.x === 0 && studio.width === w, JSON.stringify(studio));
      }
      await p.context().close();
    }
  });

  await run('board', async () => {
    const p = await fresh('/components');
    check('every component is on the board', (await p.locator('.spec').count()) === 39, String(await p.locator('.spec').count()));
    const clipped = await p.evaluate(() => [...document.querySelectorAll('.spec-scene')].filter((s) => s.scrollWidth > s.clientWidth + 1 && !s.querySelector('.scene-fill')).map((s) => s.parentElement.querySelector('h3').textContent));
    check('nothing is cut off', clipped.length === 0, clipped.join(', '));
    await p.getByRole('slider', { name: 'Temperature' }).focus();
    await p.keyboard.press('ArrowUp');
    check('the dial on the board turns', (await p.getByRole('slider', { name: 'Temperature' }).getAttribute('aria-valuenow')) === '21.5');
    await p.getByLabel('Find a component').fill('dropdwon');
    await p.waitForTimeout(250);
    const found = await p.locator('.spec h3').allTextContents();
    check('the board can be searched, typos and all', found.length > 0 && found.includes('Menu'), found.join(', '));
    await p.getByRole('button', { name: 'Clear' }).click();
    await p.waitForTimeout(150);
    await p.locator('.board-nav').getByRole('link', { name: 'Navigation' }).click();
    await p.waitForTimeout(400);
    const top = await p.locator('#navigation h2').evaluate((e) => e.getBoundingClientRect().top);
    check('categories jump to their place, clear of the bar', top > 130 && top < 420, String(top));
    await p.locator('.scene-theme').filter({ hasText: 'Orchid' }).getByRole('button').click();
    check('a theme can be used from the board', (await p.evaluate(() => document.documentElement.style.getPropertyValue('--pw-base'))) === '#f4e4f1');
    await p.locator('.spec h3').getByRole('link', { name: 'Dial', exact: true }).click();
    await p.waitForURL('**/components/dial');
    await p.waitForTimeout(400);
    check('names lead to the pages', (await p.locator('h1').allTextContents()).join() === 'Dial', (await p.locator('h1').allTextContents()).join());
    await p.context().close();
  });

  await run('without scripts', async () => {
    const p = await fresh('/components/tabs', { javaScriptEnabled: false });
    check('content without scripts', (await p.locator('h1').textContent()) === 'Tabs' && (await p.locator('.props-table tbody tr').count()) > 4);
    await p.context().close();
  });

  await run('touch', async () => {
    const p = await fresh('/components/button', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
    const small = await p.evaluate(() =>
      [...document.querySelectorAll('a, button, input, select, [role=slider]')]
        .filter((e) => !e.closest('[inert], .pw-sr, .prose p, .prose li, .footer') && e.checkVisibility() && !e.matches('.pw-sr, .skip, input[type=radio], input[type=checkbox]'))
        .map((e) => [e, e.getBoundingClientRect()])
        .filter(([, r]) => r.width > 0 && (r.height < 24 || r.width < 24))
        .map(([e, r]) => `${e.tagName}.${e.className} ${Math.round(r.width)}x${Math.round(r.height)}`),
    );
    check('no target is under 24px', small.length === 0, small.slice(0, 4).join(' | '));
    check('dock is in reach', (await p.locator('.mobile-dock').boundingBox()).y > 700);
    await p.context().close();
  });
});

console.log(`${pass} passed, ${fails.length} failed`);
for (const f of fails) console.log(' x', f);
process.exitCode = fails.length ? 1 : 0;
