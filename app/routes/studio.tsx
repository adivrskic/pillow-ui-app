import { Alert, Avatar, Badge, Button, Checkbox, Chip, ColorField, Contour, Dial, List, Meter, NumberField, Progress, Ring, SegmentedControl, Select, Slider, Surface, Switch, Tabs, TextField } from '@adivrskic/pillow';
import { createTheme, readableAccent, THEME_PRESETS } from '@adivrskic/pillow/theme';
import { Bot, Link2, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Code, copyText } from '../ui/Code.tsx';
import { DEFAULT_LOOK, resetLook, setLook, useShownLook } from '../ui/look.ts';
import { crumbs, seo, SITE } from '../ui/seo.ts';
import type { Route } from './+types/studio';

export const meta: Route.MetaFunction = () =>
  seo({
    title: 'Theme studio',
    description: 'Make a neumorphic theme: pick a base and an accent, move the light, check every contrast ratio against WCAG AA and copy the CSS.',
    path: '/studio',
    image: 'studio',
    jsonLd: [crumbs(['Studio', '/studio']), { '@type': 'WebApplication', name: 'Pillow UI theme studio', applicationCategory: 'DesignApplication', operatingSystem: 'Any', url: `${SITE}/studio`, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }],
  });

const numbers = ['light', 'depth', 'soft', 'intensity', 'radius'] as const;

export default function Studio() {
  const look = useShownLook();
  const theme = useMemo(() => createTheme(look), [look]);
  const [relief, setRelief] = useState(true);

  // A shared link carries the theme in the address.
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const change: Record<string, string | number> = {};
    for (const key of ['base', 'accent']) {
      const value = query.get(key);
      if (value && /^[0-9a-f]{6}$/i.test(value)) change[key] = `#${value}`;
    }
    for (const key of numbers) {
      const raw = query.get(key);
      if (raw !== null && Number.isFinite(Number(raw))) change[key] = Number(raw);
    }
    if (Object.keys(change).length) {
      const { input } = createTheme(change);
      setLook(Object.fromEntries(Object.keys(change).map((k) => [k, input[k as keyof typeof input]])));
    }
  }, []);

  const changed = numbers.filter((k) => look[k] !== DEFAULT_LOOK[k]);
  const jsx = `<Theme base="${theme.input.base}" accent="${theme.input.accent}"${changed.map((k) => ` ${k}={${look[k]}}`).join('')}>\n  {children}\n</Theme>`;
  const link = () => {
    const query = new URLSearchParams({ base: theme.input.base.slice(1), accent: theme.input.accent.slice(1) });
    for (const k of changed) query.set(k, String(look[k]));
    return `${location.origin}/studio?${query}`;
  };
  const prompt = `Theme my Pillow UI app like this. Put the CSS in the global stylesheet after '@adivrskic/pillow/styles.css', and don't set colors on single components.\n\n\`\`\`css\n${theme.css}\`\`\`\n\nMore about theming: ${SITE}/docs/theming.md\n`;
  const weakAccent = theme.checks.some((c) => !c.pass && c.id.includes('accent'));
  const weakBase = theme.checks.some((c) => !c.pass && !c.id.includes('accent'));
  const better = weakAccent ? readableAccent(theme.input.accent, theme.input.base) : '';

  return (
    <div className="studio">
      <form className="studio-panel" aria-label="Theme" onSubmit={(event) => event.preventDefault()}>
        <div>
          <h1>Theme studio</h1>
          <p className="soft">What you change here restyles this whole site, and stays in this browser until you reset it.</p>
        </div>
        <div className="swatches" role="group" aria-label="Presets">
          {THEME_PRESETS.map((p) => (
            <button key={p.name} type="button" className="swatch" aria-pressed={look.base === p.base && look.accent === p.accent} onClick={() => setLook({ base: p.base, accent: p.accent })}>
              <span style={{ background: `linear-gradient(135deg, ${p.base} 49%, ${p.accent} 51%)` }} />
              {p.name}
            </button>
          ))}
        </div>
        <Dial endless label="Light" size={176} min={-180} max={180} step={5} value={look.light} onValueChange={(light) => setLook({ light })} format={(v) => `${v}°`} />
        <div className="studio-fields">
          <ColorField block label="Base" value={theme.input.base} onValueChange={(base) => setLook({ base })} />
          <ColorField block label="Accent" value={theme.input.accent} onValueChange={(accent) => setLook({ accent, base: theme.input.base })} />
        </div>
        <Slider block label="Depth" min={0} max={2} step={0.05} showValue value={look.depth} onValueChange={(depth) => setLook({ depth })} />
        <Slider block label="Softness" min={0.2} max={2} step={0.05} showValue value={look.soft} onValueChange={(soft) => setLook({ soft })} />
        <Slider block label="Intensity" min={0} max={1.8} step={0.05} showValue value={look.intensity} onValueChange={(intensity) => setLook({ intensity })} />
        <Slider block label="Corner radius" min={0} max={40} showValue value={look.radius} onValueChange={(radius) => setLook({ radius })} format={(v) => `${v}px`} />
        <div className="actions">
          <Button icon={<RotateCcw />} onClick={resetLook}>
            Reset
          </Button>
          <Button icon={<Link2 />} onClick={() => void copyText(link(), 'Link copied')}>
            Copy link
          </Button>
        </div>
      </form>

      <div className="studio-board">
        <section className="studio-hero" aria-label="Preview">
          {relief && <Contour className="scene-fill" seed="wide-crest-512" pattern="islands" levels={7} width={1500} height={760} tint={0.4} />}
          <div className="studio-hero-body">
            <p className="studio-title">Survey the land before you build</p>
            <p className="lead">Quiet text, main text and two buttons, on the surface you just made.</p>
            <div className="actions">
              <Button size="lg" variant="solid" tone="accent">Start a survey</Button>
              <Button size="lg" pressed={relief} onClick={() => setRelief(!relief)}>Relief</Button>
            </div>
          </div>
        </section>
        <Surface padding="lg" className="st-a">
          <Ring label="Weekly goal" value={73} size={196} thickness={0.36} glow />
          <div className="board-meters">
            <Meter label="Relax" value={82} size={104} glow />
            <Meter label="Cardio" value={38} size={104} tone="success" />
            <Meter label="Stretch" value={64} size={104} tone="warning" />
          </div>
        </Surface>
        <Surface padding="lg" className="st-b">
          <TextField block label="Name" defaultValue="North field" />
          <Select block label="Pilot" options={['Mara Ilves', 'Theo Brandt', 'Sana Qureshi']} />
          <SegmentedControl block label="Range" options={['Day', 'Week', 'Month']} />
          <Slider block label="Altitude" showValue defaultValue={60} format={(v) => `${v} m`} />
          <NumberField label="Passes" defaultValue={4} min={1} max={12} />
          <Progress label="Survey" value={48} showLabel glow />
        </Surface>
        <Surface padding="lg" className="st-c">
          <Switch labelSide="start" label="Follow the terrain" defaultChecked />
          <Switch labelSide="start" label="Night flight" />
          <Checkbox label="Return when the battery is low" defaultChecked />
          <div className="chips">
            <Chip selected onClick={() => {}}>Relief</Chip>
            <Chip selected={false} onClick={() => {}}>Water</Chip>
            <Badge tone="success" dot>Connected</Badge>
          </div>
          <List variant="flat" label="Team" items={[{ start: <Avatar name="Mara Ilves" status="online" />, title: 'Mara Ilves', text: 'Field survey', current: true }, { start: <Avatar name="Theo Brandt" status="away" />, title: 'Theo Brandt', text: 'Cartography' }]} />
        </Surface>

        <section className="st-d" aria-labelledby="contrast">
          <h2 id="contrast">Contrast</h2>
          {weakAccent && (
            <Alert tone="warning" heading="The accent is hard to read on this base" actions={<Button size="sm" onClick={() => setLook({ accent: better, base: theme.input.base })}>Use {better}</Button>}>
              The nearest shade of the same color that works is one step away.
            </Alert>
          )}
          {weakBase && (
            <Alert tone="warning" heading="The base sits too close to the middle">
              A mid-tone leaves no room for dark text or pale text. Make it lighter or darker.
            </Alert>
          )}
          <ul className="checks">
            {theme.checks.map((c) => (
              <li key={c.id}>
                <span>{c.label}</span>
                <span className="num">{c.ratio.toFixed(2)}:1</span>
                <Badge variant="pressed" tone={c.pass ? 'success' : 'danger'}>
                  {c.pass ? 'Passes' : `Needs ${c.needs}:1`}
                </Badge>
              </li>
            ))}
          </ul>
        </section>

        <section className="st-e" aria-labelledby="use-it">
          <h2 id="use-it">Use it</h2>
          <Tabs
            label="Format"
            items={[
              { value: 'css', label: 'CSS', content: <Code code={theme.css} language="css" /> },
              { value: 'react', label: 'React', content: <Code code={`import { Theme } from '@adivrskic/pillow';\n\n${jsx}`} /> },
              { value: 'json', label: 'JSON', content: <Code code={JSON.stringify(theme.input, null, 2)} language="json" /> },
            ]}
          />
          <div className="actions">
            <Button icon={<Bot />} variant="quiet" size="sm" onClick={() => void copyText(prompt, 'Prompt copied')}>
              Copy prompt
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
