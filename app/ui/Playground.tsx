import { Button, ColorField, Dial, IconButton, Popover, SegmentedControl, Slider, Theme } from '@adivrskic/pillow';
import type { ComponentInfo } from '@adivrskic/pillow/ai';
import { examples } from '@adivrskic/pillow/examples';
import { Bot, Link2, RotateCcw, SunMedium } from 'lucide-react';
import { Component, useDeferredValue, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Code, copyText } from './Code.tsx';
import { Control } from './Control.tsx';
import { useShownLook } from './look.ts';
import { controlsOf, codeFor, fromQuery, promptFor, propsOf, startOf, toQuery, type Values } from './playground.ts';
import { SITE } from './seo.ts';

/** A value that breaks the demo shouldn't take the page with it. */
class Guard extends Component<{ children: ReactNode; onReset: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="stage-failed">
        <p>These values don’t work together.</p>
        <Button
          onClick={() => {
            this.setState({ failed: false });
            this.props.onReset();
          }}
        >
          Reset the demo
        </Button>
      </div>
    );
  }
}

interface Stage {
  base?: string;
  light?: number;
  depth?: number;
  soft?: number;
}

const widths = { Phone: 340, Tablet: 560, Full: undefined } as const;

export function Playground({ info }: { info: ComponentInfo }) {
  const start = useMemo(() => startOf(info), [info]);
  const controls = useMemo(() => controlsOf(info), [info]);
  const [values, setValues] = useState<Values>(start);
  const [stage, setStage] = useState<Stage>({});
  const [width, setWidth] = useState<keyof typeof widths>('Full');
  const [touched, setTouched] = useState(false);
  const Demo = examples[info.slug]!['Playground']!;
  const look = useShownLook();

  // The address can carry values. They're read once the page is interactive, so the HTML stays the same for everyone.
  useEffect(() => {
    const given = fromQuery(info, new URLSearchParams(location.search));
    if (Object.keys(given).length) setValues({ ...start, ...given });
  }, [info, start]);

  useEffect(() => {
    if (!touched) return;
    const query = toQuery(info, values);
    history.replaceState(history.state, '', `${location.pathname}${query ? `?${query}` : ''}${location.hash}`);
  }, [touched, info, values]);

  const set = (name: string, value: unknown) => {
    setTouched(true);
    setValues((v) => ({ ...v, [name]: value }));
  };
  const reset = () => {
    setTouched(true);
    setValues(start);
    setStage({});
    setWidth('Full');
  };
  const shown = useDeferredValue(values);
  const code = useMemo(() => codeFor(info, shown), [info, shown]);
  const dressed = Object.values(stage).some((v) => v !== undefined);
  // Sliders read their limits on mount, so a change to those starts the demo over.
  const mountKey = `${String(shown['min'])}/${String(shown['max'])}/${String(shown['multiline'])}`;

  return (
    <section className="play" aria-label={`${info.name} playground`}>
      <div className="play-main">
        <Theme className="stage" {...stage}>
          <div className="stage-tools">
            <SegmentedControl size="sm" label="Width of the preview" options={Object.keys(widths)} value={width} onValueChange={(v) => setWidth(v as keyof typeof widths)} />
            <Popover label="Light and material" align="end" trigger={<IconButton size="sm" label="Light and material" icon={<SunMedium />} pressed={dressed} />}>
              <div className="stage-panel">
                <Dial endless label="Light" size={104} min={-180} max={180} step={5} value={stage.light ?? look.light} onValueChange={(light) => setStage({ ...stage, light })} format={(v) => `${v}°`} />
                <ColorField block size="sm" label="Base" value={stage.base ?? look.base} onValueChange={(base) => setStage({ ...stage, base })} />
                <Slider block label="Depth" min={0} max={2} step={0.05} value={stage.depth ?? look.depth} onValueChange={(depth) => setStage({ ...stage, depth })} showValue />
                <Slider block label="Softness" min={0.2} max={2} step={0.05} value={stage.soft ?? look.soft} onValueChange={(soft) => setStage({ ...stage, soft })} showValue />
              </div>
            </Popover>
            <IconButton size="sm" label="Reset the demo" icon={<RotateCcw />} onClick={reset} />
          </div>
          <div className="stage-view" style={{ maxWidth: widths[width] }}>
            <Guard onReset={reset}>
              <Demo key={mountKey} {...propsOf(shown)} />
            </Guard>
          </div>
        </Theme>
        <Code code={code} label={`Code for the ${info.name}`} />
        <div className="actions">
          <Button size="sm" variant="quiet" icon={<Bot />} onClick={() => void copyText(promptFor(info, values, SITE), 'Prompt copied')}>
            Copy prompt
          </Button>
          <Button size="sm" variant="quiet" icon={<Link2 />} onClick={() => void copyText(`${location.origin}${location.pathname}${toQuery(info, values) ? `?${toQuery(info, values)}` : ''}`, 'Link copied')}>
            Copy link to this setup
          </Button>
        </div>
      </div>
      <form className="play-controls" aria-label="Props" onSubmit={(event) => event.preventDefault()}>
        {controls.map((p) => (
          <Control key={p.name} prop={p} value={values[p.name]} onChange={(v) => set(p.name, v)} />
        ))}
        {!controls.length && <p className="soft">This one has nothing to set.</p>}
      </form>
    </section>
  );
}
