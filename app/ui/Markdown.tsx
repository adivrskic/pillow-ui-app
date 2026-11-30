import { type ReactNode } from 'react';
import { Link } from 'react-router';
import { Code } from './Code.tsx';

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[`'’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Headings of level two, for the contents beside the page. */
export const headingsOf = (md: string) =>
  [...md.replace(/```[\s\S]*?```/g, '').matchAll(/^## (.+)$/gm)].map((m) => ({ id: slugify(m[1]!), title: m[1]!.replace(/`/g, '') }));

export function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let at = 0;
  for (const m of text.matchAll(/`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g)) {
    if (m.index > at) out.push(text.slice(at, m.index));
    const key = m.index;
    if (m[1]) out.push(<code key={key}>{m[1]}</code>);
    else if (m[4]) out.push(<strong key={key}>{m[4]}</strong>);
    else if (m[3]!.startsWith('/') && !/\.\w+$/.test(m[3]!)) out.push(<Link key={key} to={m[3]!}>{inline(m[2]!)}</Link>);
    else out.push(<a key={key} href={m[3]}>{inline(m[2]!)}</a>);
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}

const cells = (row: string) =>
  row
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, '|'));

export function Table({ head, label = 'Table', className = '', children }: { head: string[]; label?: string; className?: string; children: ReactNode }) {
  return (
    <div className={`table ${className}`} tabIndex={0} role="group" aria-label={label}>
      <table>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

/** The small part of Markdown the guides are written in. They're ours, so nothing is sanitized or needs to be. */
export function Markdown({ source }: { source: string }) {
  const out: ReactNode[] = [];
  const lines = source.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const key = i;
    if (!line.trim()) continue;
    const fence = /^```(\w*)/.exec(line);
    if (fence) {
      const body: string[] = [];
      while (++i < lines.length && !lines[i]!.startsWith('```')) body.push(lines[i]!);
      out.push(<Code key={key} code={body.join('\n')} language={fence[1] || 'sh'} />);
      continue;
    }
    const heading = /^(#{1,4}) (.+)$/.exec(line);
    if (heading) {
      const id = slugify(heading[2]!);
      const kids = inline(heading[2]!);
      out.push(heading[1] === '#' ? <h1 key={key}>{kids}</h1> : heading[1] === '##' ? <h2 key={key} id={id}>{kids}</h2> : <h3 key={key} id={id}>{kids}</h3>);
      continue;
    }
    if (line.startsWith('|')) {
      const rows = [line];
      while (lines[i + 1]?.startsWith('|')) rows.push(lines[++i]!);
      const [head, , ...body] = rows;
      out.push(
        <Table key={key} head={cells(head!)}>
          {body.map((r, n) => (
            <tr key={n}>
              {cells(r).map((c, k) => (
                <td key={k}>{inline(c)}</td>
              ))}
            </tr>
          ))}
        </Table>,
      );
      continue;
    }
    const bullet = /^(?:- |\d+\. )/;
    if (bullet.test(line)) {
      const items = [line];
      while (lines[i + 1] && bullet.test(lines[i + 1]!)) items.push(lines[++i]!);
      const body = items.map((t, n) => <li key={n}>{inline(t.replace(bullet, ''))}</li>);
      out.push(line.startsWith('-') ? <ul key={key}>{body}</ul> : <ol key={key}>{body}</ol>);
      continue;
    }
    const text = [line];
    while (lines[i + 1]?.trim() && !/^(#|\||```|- |\d+\. )/.test(lines[i + 1]!)) text.push(lines[++i]!);
    out.push(<p key={key}>{inline(text.join(' '))}</p>);
  }
  return <>{out}</>;
}
