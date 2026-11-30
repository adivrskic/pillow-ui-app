import { Alert, Button, Contour, SegmentedControl, Select, Slider, TextField, toast } from '@adivrskic/pillow';
import { CONTOUR_PATTERNS, createContourSvg, createRandom, randomSeed, type ContourField, type ContourPattern } from '@adivrskic/pillow/contour';
import { Bot, Dices, Download, Image as ImageIcon, Link2, Undo2 } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router';
import { Code, copyText } from '../ui/Code.tsx';
import { fieldFromImage, parseFormula, tidyOutline } from '../ui/formula.ts';
import { useShownLook } from '../ui/look.ts';
import { crumbs, seo, SITE } from '../ui/seo.ts';
import type { Route } from './+types/contours';

export const meta: Route.MetaFunction = () =>
  seo({
    title: 'Contour lab',
    description: 'Draw topographic relief for a hero, a cover or a background: random from a seed, from your own outline, a formula or an image. Copy the React code or download SVG and PNG.',
    path: '/contours',
    image: 'contours',
    jsonLd: [crumbs(['Contours', '/contours']), { '@type': 'WebApplication', name: 'Pillow UI contour lab', applicationCategory: 'DesignApplication', operatingSystem: 'Any', url: `${SITE}/contours`, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }],
  });

const sources = ['Random', 'Draw', 'Formula', 'Image'] as const;
type Source = (typeof sources)[number];
const shapes: Record<string, [number, number]> = { Full: [1600, 900], Wide: [1200, 675], Banner: [1600, 480], Square: [1000, 1000], Tall: [800, 1100] };

const START = { pattern: 'islands' as ContourPattern, seed: 'pale-reef-418', levels: 8, scale: 1, detail: 0.35, rotate: 0, mode: 'carved' as 'carved' | 'raised', depth: 1, soft: 1, tint: 0.5 };
type Settings = typeof START;
const sliders: [keyof Settings & ('levels' | 'scale' | 'detail' | 'rotate' | 'depth' | 'soft' | 'tint'), string, number, number, number][] = [
  ['levels', 'Levels', 1, 12, 1],
  ['scale', 'Scale', 0.4, 3, 0.05],
  ['detail', 'Roughness', 0, 1, 0.05],
  ['rotate', 'Turn', -180, 180, 5],
  ['depth', 'Depth', 0, 3, 0.05],
  ['soft', 'Softness', 0.2, 4, 0.1],
  ['tint', 'Tint', 0, 2, 0.05],
];
const formulas = ['sin(x*3) * cos(y*3) + x*0.4', 'sin(r*8 - atan2(y,x)*2)', 'max(abs(x), abs(y))', 'sin(x*4 + sin(y*3)*1.5)'];

const save = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export default function Contours() {
  const look = useShownLook();
  const [source, setSource] = useState<Source>('Random');
  const [shape, setShape] = useState('Full');
  const [set, setSettings] = useState(START);
  const [outline, setOutline] = useState<[number, number][]>();
  const [stroke, setStroke] = useState<[number, number][]>();
  const [formula, setFormula] = useState(formulas[0]!);
  const [image, setImage] = useState<{ field: ContourField; width: number; height: number; name: string }>();
  const [problem, setProblem] = useState<string>();
  const picker = useRef<HTMLInputElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState<[number, number]>([1600, 900]);
  useEffect(() => {
    if (shape !== 'Full') return;
    const observer = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry!.contentRect;
      if (w && h) setFull([1600, Math.round((1600 * h) / w / 20) * 20]);
    });
    observer.observe(canvas.current!);
    return () => observer.disconnect();
  }, [shape]);
  const shown = useDeferredValue(set);
  const change = (part: Partial<Settings>) => setSettings((s) => ({ ...s, ...part }));

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const next: Record<string, unknown> = {};
    const pattern = query.get('pattern');
    if (CONTOUR_PATTERNS.includes(pattern as ContourPattern)) next['pattern'] = pattern;
    const seed = query.get('seed');
    if (seed) next['seed'] = seed.slice(0, 60);
    if (query.get('mode') === 'raised') next['mode'] = 'raised';
    for (const [key, , lo, hi] of sliders) {
      const n = Number(query.get(key) ?? NaN);
      if (n >= lo && n <= hi) next[key] = n;
    }
    if (Object.keys(next).length) setSettings((s) => ({ ...s, ...next }));
  }, []);

  const compiled = useMemo(() => {
    try {
      return { field: parseFormula(formula), error: undefined };
    } catch (error) {
      return { field: undefined, error: (error as Error).message };
    }
  }, [formula]);
  // While a formula is half typed, the last one that worked stays on screen.
  const lastField = useRef(compiled.field);
  if (compiled.field) lastField.current = compiled.field;

  // Full is as wide as the window, so what's on screen is what comes out. The server doesn't know the window, so
  // it starts from 16 by 9.
  const fill = source !== 'Image' && shape === 'Full';
  const [width, height] = source === 'Image' && image ? [image.width, image.height] : fill ? full : shapes[shape]!;
  const custom = source === 'Draw' ? { outline } : source === 'Formula' ? { field: lastField.current } : source === 'Image' ? { field: image?.field } : {};
  const drawing = source === 'Draw' && !outline;

  const props = useMemo(() => {
    const lines: string[] = [];
    const add = (name: keyof Settings, value: unknown) => {
      const fallback = { pattern: 'islands', seed: 'pillow', levels: 5, scale: 1, detail: 0.35, rotate: 0, mode: 'carved', depth: 1, soft: 1, tint: 0.5 }[name];
      if (value !== fallback) lines.push(typeof value === 'string' ? `${name}=${/["{}\\]/.test(value) ? `{${JSON.stringify(value)}}` : `"${value}"`}` : `${name}={${String(value)}}`);
    };
    if (source === 'Random') {
      add('pattern', set.pattern);
      add('seed', set.seed);
      add('detail', set.detail);
      add('rotate', set.rotate);
    }
    if (source === 'Draw') lines.push('outline={outline}');
    if (source === 'Formula') lines.push('field={height}');
    if (source !== 'Draw') add('scale', set.scale);
    for (const k of ['levels', 'mode', 'depth', 'soft', 'tint'] as const) add(k, set[k]);
    lines.push(`width={${width}}`, `height={${height}}`);
    return lines;
  }, [source, set, width, height]);

  const js = (f: string) => f.replace(/\^/g, '**').replace(/([a-z]\w*)(?=\s*\()/gi, 'Math.$1').replace(/(^|[^\w.])pi\b/gi, '$1Math.PI').replace(/(^|[^\w.])r(?![\w(])/g, '$1Math.hypot(x, y)');
  const code = [
    `import { Contour } from '@adivrskic/pillow';`,
    '',
    ...(source === 'Draw' && outline ? [`const outline = ${JSON.stringify(outline)};`, ''] : []),
    ...(source === 'Formula' ? [`const height = (x, y) => ${js(formula)};`, ''] : []),
    '<Contour',
    ...props.map((p) => `  ${p}`),
    '/>',
  ].join('\n');

  const svg = () => {
    return createContourSvg({ ...set, ...custom, width, height, base: look.base, light: look.light, title: 'Contour' });
  };
  const png = async () => {
    const img = new Image();
    img.src = `data:image/svg+xml,${encodeURIComponent(svg())}`;
    try {
      await img.decode();
      const canvas = Object.assign(document.createElement('canvas'), { width: width * 2, height: height * 2 });
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => blob && save(blob, 'contour.png'), 'image/png');
    } catch {
      toast('The PNG couldn’t be made', { tone: 'danger', text: 'Download the SVG and export it from a drawing app.' });
    }
  };
  const link = () => {
    const query = new URLSearchParams({ pattern: set.pattern, seed: set.seed });
    for (const [key] of sliders) if (set[key] !== START[key]) query.set(key, String(set[key]));
    if (set.mode !== 'carved') query.set('mode', set.mode);
    return `${location.origin}/contours?${query}`;
  };
  const surprise = () => {
    const random = createRandom(Math.random());
    const pick = <T,>(list: readonly T[]) => list[Math.floor(random() * list.length)]!;
    change({ seed: randomSeed(), pattern: pick(CONTOUR_PATTERNS), levels: 4 + Math.floor(random() * 5), detail: Math.round(random() * 12) / 20, scale: 0.7 + Math.round(random() * 14) / 20, mode: pick(['carved', 'raised'] as const), soft: 0.6 + Math.round(random() * 14) / 10, depth: 0.7 + Math.round(random() * 12) / 20 });
  };

  const point = (event: PointerEvent<HTMLElement>): [number, number] => {
    const box = event.currentTarget.getBoundingClientRect();
    return [Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)), Math.max(0, Math.min(1, (event.clientY - box.top) / box.height))];
  };
  const finish = () => {
    if (!stroke) return;
    const tidy = tidyOutline(stroke);
    setStroke(undefined);
    if (tidy.length >= 8) {
      setOutline(tidy);
      setProblem(undefined);
    } else setProblem('That line was too short. Draw a closed shape in one go.');
  };
  const pick = async (file: File | undefined) => {
    if (!file) return;
    try {
      setImage({ ...(await fieldFromImage(file)), name: file.name });
      setProblem(undefined);
    } catch {
      setProblem('That file couldn’t be read as a picture. Try a PNG, JPEG or WebP.');
    }
  };

  return (
    <>
      <div className="lab">
        <div className="lab-stage" data-fill={fill ? '' : undefined}>
          <div
            ref={canvas}
            className="lab-canvas"
            data-drawing={source === 'Draw' ? '' : undefined}
            style={fill ? undefined : { aspectRatio: `${width} / ${height}`, '--wide': width / height } as React.CSSProperties}
            onPointerDown={(event) => {
              if (source !== 'Draw' || event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              setStroke([point(event)]);
            }}
            onPointerMove={(event) => {
              if (!stroke) return;
              const p = point(event);
              const last = stroke[stroke.length - 1]!;
              if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.004) setStroke([...stroke, p]);
            }}
            onPointerUp={finish}
            onPointerCancel={() => setStroke(undefined)}
          >
            {drawing || (source === 'Image' && !image) ? (
              <div className="lab-empty">
                {source === 'Draw' ? (
                  !stroke && <p>Draw a closed shape here in one stroke. Contours fill the inside.</p>
                ) : (
                  <>
                    <p>Light parts of the picture become high ground. It stays in your browser.</p>
                    <Button icon={<ImageIcon />} onClick={() => picker.current?.click()}>
                      Choose a picture
                    </Button>
                  </>
                )}
              </div>
            ) : (
              <Contour {...shown} {...custom} width={width} height={height} />
            )}
            {stroke && (
              <svg className="lab-stroke" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
                <polyline points={stroke.map((p) => p.join(',')).join(' ')} vectorEffect="non-scaling-stroke" />
              </svg>
            )}
          </div>
        </div>

        <div className="lab-title">
          <h1>Contour lab</h1>
          <div className="lab-bar">
            <SegmentedControl label="Where the contour comes from" options={sources} value={source} onValueChange={(v) => { setSource(v as Source); setProblem(undefined); }} />
            {source !== 'Image' && <SegmentedControl size="sm" label="Shape" options={Object.keys(shapes)} value={shape} onValueChange={setShape} />}
          </div>
          {problem && <Alert tone="warning" heading={problem} />}
        </div>

        <form className="lab-panel pw-raised" aria-label="Contour" onSubmit={(event) => event.preventDefault()}>
          {source === 'Random' && (
            <>
              <Select block label="Pattern" options={CONTOUR_PATTERNS.map((value) => ({ value, label: value[0]!.toUpperCase() + value.slice(1) }))} value={set.pattern} onValueChange={(v) => change({ pattern: v as ContourPattern })} />
              <TextField block label="Seed" hint="Any word. The same one always draws the same contour." value={set.seed} maxLength={60} onValueChange={(seed) => change({ seed })} />
            </>
          )}
          {source === 'Formula' && (
            <>
              <TextField block multiline rows={3} label="Height at x, y" hint="x and y run from -1 to 1, and r is the distance from the middle." error={compiled.error} value={formula} onValueChange={setFormula} spellCheck={false} />
              <Select block size="sm" label="Start from" placeholder="An example" options={formulas} value={formulas.includes(formula) ? formula : ''} onValueChange={setFormula} />
            </>
          )}
          <div className="control">
            <span className="control-name" aria-hidden="true">Direction</span>
            <SegmentedControl block size="sm" label="Direction" options={[{ value: 'carved', label: 'Carved in' }, { value: 'raised', label: 'Raised' }]} value={set.mode} onValueChange={(v) => change({ mode: v as 'carved' | 'raised' })} />
          </div>
          {sliders
            .filter(([key]) => source === 'Random' || (key !== 'detail' && (key !== 'rotate' || source !== 'Draw') && (key !== 'scale' || source !== 'Draw')))
            .map(([key, label, min, max, step]) => (
              <Slider key={key} block label={label} min={min} max={max} step={step} showValue value={set[key]} onValueChange={(v) => change({ [key]: v })} format={key === 'rotate' ? (v) => `${v}°` : undefined} />
            ))}
          <Button size="sm" variant="quiet" icon={<Undo2 />} onClick={() => setSettings((s) => ({ ...START, seed: s.seed, pattern: s.pattern }))}>
            Reset sliders
          </Button>
        </form>

        <div className="lab-actions">
          {source === 'Random' && (
            <>
              <Button size="lg" variant="solid" tone="accent" icon={<Dices />} onClick={() => change({ seed: randomSeed() })}>
                Draw another
              </Button>
              <Button size="lg" onClick={surprise}>Surprise me</Button>
            </>
          )}
          {source === 'Draw' && outline && (
            <Button size="lg" icon={<Undo2 />} onClick={() => setOutline(undefined)}>
              Start over
            </Button>
          )}
          {source === 'Image' && image && (
            <Button size="lg" icon={<ImageIcon />} onClick={() => picker.current?.click()}>
              Choose another picture
            </Button>
          )}
          <Button size="lg" icon={<Download />} disabled={drawing} onClick={() => save(new Blob([svg()], { type: 'image/svg+xml' }), 'contour.svg')}>
            Download SVG
          </Button>
          <Button size="lg" icon={<Download />} disabled={drawing} onClick={() => void png()}>
            Download PNG
          </Button>
        </div>
        <input ref={picker} type="file" accept="image/*" hidden onChange={(event) => { void pick(event.target.files?.[0]); event.target.value = ''; }} />
      </div>

      <section className="wide lab-code">
        <div>
          <h2>Use it</h2>
          <p className="lead">
            {source === 'Image' ? 'A contour from a picture is best used as a file. Download the SVG, or the PNG at twice the size.' : 'This is the code for what is on the canvas. It draws the same thing everywhere, on the server too.'} <Link to="/docs/contours">How contours work</Link>.
          </p>
        </div>
        {source !== 'Image' && (
          <div className="stack">
            <Code code={code} label="Code for this contour" />
            <div className="actions">
              <Button size="sm" variant="quiet" icon={<Bot />} onClick={() => void copyText(`Use this contour from Pillow UI (@adivrskic/pillow) as the background of my hero section. Put the content inside it as children and keep the text off the steep parts.\n\n\`\`\`tsx\n${code}\n\`\`\`\n\nProps: ${SITE}/components/contour.md\n`, 'Prompt copied')}>
                Copy prompt
              </Button>
              {source === 'Random' && (
                <Button size="sm" variant="quiet" icon={<Link2 />} onClick={() => void copyText(link(), 'Link copied')}>
                  Copy link to this contour
                </Button>
              )}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
