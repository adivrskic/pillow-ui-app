import { Button, Contour, Dial, IconButton, Tabs, TextField } from '@adivrskic/pillow';
import { manifest } from '@adivrskic/pillow/ai';
import { randomSeed } from '@adivrskic/pillow/contour';
import { THEME_PRESETS } from '@adivrskic/pillow/theme';
import { Dices } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import { Link } from 'react-router';
import { REPO } from '../ui/brand.tsx';
import { Code } from '../ui/Code.tsx';
import { setLook, useLook } from '../ui/look.ts';
import { seo, SITE } from '../ui/seo.ts';
import { FitnessStatistics, MusicPlayer, Thermostat } from '../ui/showcase.tsx';
import type { Route } from './+types/home';

export function loader() {
  const groups: Record<string, { name: string; slug: string }[]> = {};
  for (const { category, name, slug } of manifest.components) (groups[category] ??= []).push({ name, slug });
  return { count: manifest.components.length, version: manifest.version, groups };
}

export const meta: Route.MetaFunction = ({ loaderData }) =>
  seo({
    title: 'Pillow UI: neumorphic React components',
    description: `${loaderData?.count ?? ''} soft, accessible React components lit by one light source. Generated contours, a theme studio with contrast checks, and an MCP server for AI assistants.`,
    path: '/',
    jsonLd: [
      { '@type': 'WebSite', name: 'Pillow UI', url: `${SITE}/` },
      { '@type': 'SoftwareSourceCode', name: '@adivrskic/pillow', description: 'Neumorphic React component library', codeRepository: REPO, programmingLanguage: 'TypeScript', runtimePlatform: 'React', license: 'https://opensource.org/license/isc-license-txt', version: loaderData?.version, author: { '@type': 'Person', name: 'Adi Vrskic' } },
    ],
  });

export default function Home({ loaderData }: Route.ComponentProps) {
  const look = useLook();
  const [seed, setSeed] = useState('quiet-reef-731');
  const [word, setWord] = useState('soft dune');
  const drawn = useDeferredValue(word);
  return (
    <>
      <section className="sheet hero">
        <Contour className="sheet-art" seed={seed} pattern="islands" levels={7} width={1600} height={1000} detail={0.3} tint={0} depth={1.15} />
        <div className="sheet-body">
          <h1>A soft component library for React, lit by one light</h1>
          <p className="lead">
            Pillow UI has {loaderData.count} neumorphic components. One base color and one light angle draw every shadow, so two values restyle all of it.
          </p>
          <div className="actions">
            <Button variant="solid" tone="accent" size="lg" render={<Link to="/docs" />}>
              Get started
            </Button>
            <Button size="lg" render={<Link to="/components" />}>
              Browse components
            </Button>
          </div>
        </div>
        <div className="hero-tools">
          <Dial endless label="Move the light" size={132} min={-180} max={180} step={5} value={look.light} onValueChange={(light) => setLook({ light })} format={(v) => `${v}°`} />
          <IconButton label="Draw another contour" icon={<Dices />} onClick={() => setSeed(randomSeed())} />
        </div>
      </section>

      <section className="wrap band">
        <h2>Pick a base, and everything follows</h2>
        <p className="lead">These three screens work. Change the material underneath them, and the shadows, text and highlights are worked out again.</p>
        <div className="presets" role="group" aria-label="Base color">
          {THEME_PRESETS.map((p) => (
            <button key={p.name} type="button" className="preset" aria-pressed={(look.base ?? THEME_PRESETS[0]!.base) === p.base} onClick={() => setLook({ base: p.base, accent: p.accent })}>
              <span className="preset-swatch" style={{ background: `linear-gradient(135deg, ${p.base} 49%, ${p.accent} 51%)` }} />
              {p.name}
            </button>
          ))}
        </div>
        <div className="showcase">
          <FitnessStatistics />
          <Thermostat />
          <MusicPlayer />
        </div>
      </section>

      <section className="wrap band split">
        <div>
          <h2>Draw relief from a word</h2>
          <p className="lead">The contour engine turns any text into terrain, and the same text always gives the same one. It renders on the server and takes your own outlines, formulas and images too.</p>
          <TextField label="Type anything" value={word} onValueChange={setWord} maxLength={40} clearable />
          <div className="actions">
            <Button render={<Link to="/contours" />}>Open the contour lab</Button>
          </div>
        </div>
        <Contour seed={drawn || 'pillow'} pattern="terrain" levels={7} mode="raised" detail={0.25} width={900} height={640} />
      </section>

      <section className="wrap band split">
        <div>
          <h2>Assistants can read it, use it and check their work</h2>
          <p className="lead">
            An MCP server gives them every prop and example, draws contours, builds themes that pass contrast, and reviews the code they write. It needs no account and stores nothing.
          </p>
          <div className="actions">
            <Button render={<Link to="/docs/ai" />}>See the AI tools</Button>
          </div>
        </div>
        <Tabs
          label="Connect an assistant"
          items={[
            { value: 'claude', label: 'Claude Code', content: <Code language="sh" code="claude mcp add pillow-ui -- npx -y @adivrskic/pillow mcp" /> },
            { value: 'cursor', label: 'Cursor', content: <Code language="json" code={JSON.stringify({ mcpServers: { 'pillow-ui': { command: 'npx', args: ['-y', '@adivrskic/pillow', 'mcp'] } } }, null, 2)} /> },
            { value: 'remote', label: 'Remote', content: <Code language="sh" code={`${SITE}/mcp`} /> },
          ]}
        />
      </section>

      <section className="wrap band">
        <h2>All {loaderData.count} components</h2>
        <div className="index">
          {Object.entries(loaderData.groups).map(([category, list]) => (
            <div key={category}>
              <h3>{category}</h3>
              <ul>
                {list.map((c) => (
                  <li key={c.slug}>
                    <Link to={`/components/${c.slug}`}>{c.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap band split">
        <div>
          <h2>Add it to a project</h2>
          <p className="lead">It needs React 18.2 or later and has no other dependencies. A Button on its own is under 1 KB, and the whole library is 19 KB of JavaScript and 9 KB of CSS, compressed.</p>
        </div>
        <div className="stack">
          <Code language="sh" code="npm install @adivrskic/pillow" />
          <Code code={`import '@adivrskic/pillow/styles.css';\nimport { Button, Surface } from '@adivrskic/pillow';\n\n<Surface>\n  <Button variant="solid">Save changes</Button>\n</Surface>`} />
        </div>
      </section>
    </>
  );
}
