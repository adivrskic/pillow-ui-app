import { Contour, TextField } from '@adivrskic/pillow';
import { manifest } from '@adivrskic/pillow/ai';
import { search } from '@adivrskic/pillow/search';
import { Search } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { crumbs, seo, SITE } from '../ui/seo.ts';
import { specimens } from '../ui/specimens.tsx';
import type { Route } from './+types/components';

export function loader() {
  return manifest.components.map(({ name, slug, category, summary, keywords, guidance }) => ({ name, slug, title: name, category, summary, keywords, text: `${summary} ${guidance.join(' ')}` }));
}

export const meta: Route.MetaFunction = ({ loaderData }) =>
  seo({
    title: 'Components',
    description: `All ${loaderData?.length ?? ''} Pillow UI components on one board, live: neumorphic buttons, dials, sliders, cards, contours, dialogs and more for React.`,
    path: '/components',
    image: 'components',
    jsonLd: [
      crumbs(['Components', '/components']),
      { '@type': 'ItemList', itemListElement: (loaderData ?? []).map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: `${SITE}/components/${c.slug}` })) },
    ],
  });

type Entry = Route.ComponentProps['loaderData'][number];

const about: Record<string, string> = {
  Surfaces: 'What everything else is made of.',
  Actions: 'Things that happen when they are pressed.',
  Inputs: 'Ways to set a value.',
  Display: 'Ways to show one.',
  Navigation: 'Ways to get around.',
  Overlays: 'Things that open above the page.',
  Feedback: 'Things that tell people what happened.',
};

function Tile({ entry, plain }: { entry: Entry; plain?: boolean }) {
  const { cols, rows = 1, tile = 'raised', scene: Scene } = specimens[entry.slug]!;
  return (
    <li className="spec" data-tile={tile} style={{ '--cols': plain ? Math.max(4, Math.min(6, cols)) : cols, '--rows': plain ? Math.min(rows, 2) : rows } as React.CSSProperties}>
      <div className="spec-scene">
        <Scene />
      </div>
      <div className="spec-name">
        <h3>
          <Link to={`/components/${entry.slug}`}>{entry.name}</Link>
        </h3>
        <p>{entry.summary}</p>
      </div>
    </li>
  );
}

export default function Components({ loaderData }: Route.ComponentProps) {
  const [query, setQuery] = useState('');
  const typed = useDeferredValue(query);
  const [current, setCurrent] = useState('');
  const groups = useMemo(() => {
    const order = Object.keys(specimens);
    const map = new Map<string, Entry[]>();
    for (const c of loaderData) map.set(c.category, [...(map.get(c.category) ?? []), c]);
    for (const list of map.values()) list.sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
    return [...map];
  }, [loaderData]);
  const found = useMemo(() => (typed.trim() ? search(loaderData, typed, 60) : null), [loaderData, typed]);

  useEffect(() => {
    if (found) return;
    const observer = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)), { rootMargin: '-30% 0px -65% 0px' });
    document.querySelectorAll('.board').forEach((b) => observer.observe(b));
    return () => observer.disconnect();
  }, [found]);

  return (
    <>
      <section className="band-hero">
        <Contour className="band-art" pattern="ridges" seed="ridge" detail={0} levels={6} soft={2} depth={3} tint={0} scale={1.1} width={1600} height={720} />
        <div className="band-body">
          <h1>Components</h1>
          <p className="lead">{loaderData.length} of them, laid out as one board. Everything on it works, so turn the dial, flip the switches and open the menus.</p>
        </div>
      </section>

      <div className="board-bar">
        <TextField type="search" aria-label="Find a component" placeholder="Name or what it does" start={<Search />} clearable value={query} onValueChange={setQuery} />
        <nav aria-label="Categories" className="board-nav">
          {groups.map(([name]) => (
            <a key={name} href={`#${name.toLowerCase()}`} aria-current={!found && current === name.toLowerCase() ? 'true' : undefined} onClick={() => setQuery('')}>
              {name}
            </a>
          ))}
        </nav>
      </div>

      <p className="pw-sr" role="status">
        {found ? `${found.length} found` : ''}
      </p>

      {found ? (
        <section className="board">
          <div className="board-head">
            <h2>{found.length ? `${found.length} found` : 'Nothing found'}</h2>
            <p>{found.length ? 'The closest come first.' : 'No component does that yet. Try another word.'}</p>
          </div>
          <ul className="board-grid">
            {found.map((c) => (
              <Tile key={c.slug} entry={c} plain />
            ))}
          </ul>
        </section>
      ) : (
        groups.map(([name, list]) => (
          <section key={name} className="board" id={name.toLowerCase()}>
            <div className="board-head">
              <h2>{name}</h2>
              <p>{about[name]}</p>
            </div>
            <ul className="board-grid">
              {list.map((c) => (
                <Tile key={c.slug} entry={c} />
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}
