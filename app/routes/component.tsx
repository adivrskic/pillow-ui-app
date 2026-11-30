import { Button, Card, Kbd } from '@adivrskic/pillow';
import { componentMarkdown, manifest } from '@adivrskic/pillow/ai';
import { Copy, FileText } from 'lucide-react';
import { useMemo } from 'react';
import { data, Link } from 'react-router';
import { GitHub, REPO } from '../ui/brand.tsx';
import { Code, copyText } from '../ui/Code.tsx';
import { Example } from '../ui/Example.tsx';
import { inline, Table } from '../ui/Markdown.tsx';
import { Playground } from '../ui/Playground.tsx';
import { crumbs, seo, SITE } from '../ui/seo.ts';
import { Toc } from '../ui/Toc.tsx';
import type { Route } from './+types/component';

export function loader({ params }: Route.LoaderArgs) {
  const i = manifest.components.findIndex((c) => c.slug === params.slug);
  const info = manifest.components[i];
  if (!info) throw data(null, { status: 404 });
  const brief = (slug: string) => {
    const c = manifest.components.find((x) => x.slug === slug)!;
    return { slug, name: c.name, summary: c.summary };
  };
  return { info, markdown: componentMarkdown(info, manifest), related: info.related.map(brief) };
}

export const meta: Route.MetaFunction = ({ loaderData }) => {
  if (!loaderData) return [];
  const { info } = loaderData;
  const path = `/components/${info.slug}`;
  return seo({
    title: `${info.name} component`,
    description: `${info.summary} Neumorphic React component with a live playground, ${info.props.length} documented props and examples to copy.`,
    path,
    image: 'components',
    markdown: `${path}.md`,
    jsonLd: [crumbs(['Components', '/components'], [info.name, path]), { '@type': 'TechArticle', headline: `${info.name} component`, description: info.summary, url: `${SITE}${path}`, about: { '@type': 'SoftwareSourceCode', name: '@adivrskic/pillow', programmingLanguage: 'TypeScript', codeRepository: REPO } }],
  });
};

export default function ComponentPage({ loaderData: { info, markdown, related } }: Route.ComponentProps) {
  const toc = useMemo(
    () => [
      { id: 'playground', title: 'Playground' },
      ...(info.examples.length ? [{ id: 'examples', title: 'Examples' }] : []),
      { id: 'guidance', title: 'When to use it' },
      { id: 'props', title: 'Props' },
      { id: 'accessibility', title: 'Accessibility' },
    ],
    [info],
  );
  return (
    <>
      <article className="component" key={info.slug}>
        <header className="component-head">
          <h1>{info.name}</h1>
          <p className="lead">{info.summary}</p>
          <div className="actions">
            <Button size="sm" variant="quiet" icon={<Copy />} onClick={() => void copyText(markdown, 'Page copied')}>
              Copy page as Markdown
            </Button>
            <Button size="sm" variant="quiet" icon={<FileText />} href={`/components/${info.slug}.md`}>
              View Markdown
            </Button>
            <Button size="sm" variant="quiet" icon={<GitHub />} href={`${REPO}/tree/main/src/components/${info.slug}`}>
              Source
            </Button>
          </div>
        </header>

        <div id="playground">
          <Playground info={info} />
        </div>

        {info.examples.length > 0 && (
          <section id="examples" className="block-section">
            <h2>Examples</h2>
            {info.examples.map((e) => (
              <Example key={e.id} slug={info.slug} info={e} />
            ))}
          </section>
        )}

        <section id="guidance" className="prose block-section">
          <h2>When to use it</h2>
          <ul>
            {info.guidance.map((g) => (
              <li key={g}>{inline(g)}</li>
            ))}
          </ul>
        </section>

        <section id="props" className="block-section">
          <h2>Props</h2>
          <Table label="Props" className="props-table" head={['Prop', 'Type', 'Default', 'What it does']}>
            {info.props.map((p) => (
              <tr key={p.name}>
                <td>
                  <code>{p.name}</code>
                  {p.required && <span className="required">required</span>}
                </td>
                <td>
                  <code className="type">{p.type}</code>
                </td>
                <td>{p.default !== undefined ? <code>{p.default}</code> : null}</td>
                <td>{inline(p.description)}</td>
              </tr>
            ))}
          </Table>
          {info.inherits && (
            <p className="soft">
              It also accepts the attributes of <code>{info.inherits}</code>, such as <code>id</code>, <code>className</code> and <code>style</code>.
            </p>
          )}
          {info.types.map((t) => (
            <Code key={t.name} code={t.code} language="ts" label={`The type ${t.name}`} />
          ))}
        </section>

        <section id="accessibility" className="prose block-section">
          <h2>Accessibility</h2>
          <ul>
            {info.accessibility.map((a) => (
              <li key={a}>{inline(a)}</li>
            ))}
          </ul>
          {info.keyboard && (
            <dl className="keys">
              {info.keyboard.map(([keys, does]) => (
                <div key={keys}>
                  <dt>
                    <Kbd>{keys}</Kbd>
                  </dt>
                  <dd>{does}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        <section className="block-section" aria-label="Related components">
          <div className="grid-3">
            {related.map((r) => (
              <Card key={r.slug} headingLevel={2} heading={r.name} text={r.summary} render={<Link to={`/components/${r.slug}`} />} />
            ))}
          </div>
        </section>
      </article>
      <Toc key={`toc-${info.slug}`} items={toc} />
    </>
  );
}
