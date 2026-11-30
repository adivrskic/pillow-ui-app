import type { ComponentInfo, PropInfo } from '@adivrskic/pillow/ai';

export type Values = Record<string, unknown>;

const SKIP = new Set(['value', 'defaultValue', 'checked', 'defaultChecked', 'page', 'defaultPage', 'pressed', 'selected', 'open', 'href', 'name']);

/** The props worth a control: the ones the notes start with, and every other choice or switch. */
export const controlsOf = (c: ComponentInfo): PropInfo[] => {
  const start = c.playground ?? {};
  return c.props.filter((p) => p.name in start || (!SKIP.has(p.name) && (p.control === 'select' || p.control === 'boolean')));
};

const defaultOf = (p: PropInfo): unknown => {
  if (p.default === undefined) return p.control === 'boolean' ? false : undefined;
  if (p.control === 'boolean') return p.default === 'true';
  if (p.control === 'number' || p.options?.every((o) => /^-?\d+$/.test(o))) return Number(p.default);
  return p.default;
};

export const startOf = (c: ComponentInfo): Values => ({
  ...Object.fromEntries(controlsOf(c).map((p) => [p.name, defaultOf(p)])),
  ...c.playground,
});

/** What the component receives: empty text counts as not given. */
export const propsOf = (values: Values): Values => Object.fromEntries(Object.entries(values).filter(([, v]) => v !== '' && v !== undefined));

/** Values from the address bar, read the way each prop's control would give them. */
export function fromQuery(c: ComponentInfo, query: URLSearchParams): Values {
  const out: Values = {};
  for (const p of controlsOf(c)) {
    const raw = query.get(p.name);
    if (raw === null) continue;
    if (p.control === 'boolean') out[p.name] = raw === 'true';
    else if (p.control === 'number') {
      const n = Number(raw);
      if (Number.isFinite(n)) out[p.name] = n;
    } else if (p.control === 'select') {
      if (p.options?.includes(raw)) out[p.name] = /^-?\d+$/.test(raw) ? Number(raw) : raw;
    } else out[p.name] = raw.slice(0, 300);
  }
  return out;
}

export function toQuery(c: ComponentInfo, values: Values): string {
  const start = startOf(c);
  const query = new URLSearchParams();
  for (const p of controlsOf(c)) if (values[p.name] !== start[p.name] && values[p.name] !== undefined) query.set(p.name, String(values[p.name]));
  return query.toString();
}

const attribute = (name: string, value: unknown) => {
  if (value === true) return name;
  if (typeof value === 'string') return /["\n\\{}]/.test(value) ? `${name}={${JSON.stringify(value)}}` : `${name}="${value}"`;
  return `${name}={${JSON.stringify(value)}}`;
};

/** Splits `a="1" b={{ c: 2 }}` at the spaces between attributes, leaving those inside quotes and braces alone. */
function splitAttributes(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let quote = '';
  let part = '';
  for (const c of text) {
    if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'" || c === '`') quote = c;
    else if (c === '{') depth++;
    else if (c === '}') depth--;
    else if (/\s/.test(c) && !depth) {
      if (part) out.push(part);
      part = '';
      continue;
    }
    part += c;
  }
  return part ? [...out, part] : out;
}

/** The code for what's on screen, with everything that equals its default left out. */
export function codeFor(c: ComponentInfo, values: Values): string {
  const given = controlsOf(c)
    .filter((p) => p.name !== 'children' && values[p.name] !== undefined && values[p.name] !== '' && values[p.name] !== defaultOf(p))
    .map((p) => [p.name, values[p.name]] as const);
  const text = typeof values['children'] === 'string' ? values['children'] : '';
  let source = c.playgroundSource;
  const at = source.indexOf('{...props}');
  if (at < 0) return source;
  const open = source.lastIndexOf(`<${c.name}`, at);
  let before = source.slice(open, at);
  // A later attribute wins, so the ones it replaces aren't worth showing.
  for (const [name] of given) before = before.replace(new RegExp(`\\s${name}=(?:"[^"]*"|\\{[^{}]*\\})`), '');
  const attributes = given.map(([name, value]) => attribute(name, value));
  const indent = /\n( *)[^\n]*$/.exec(before)?.[1];
  const inlineLength = before.trim().length + attributes.join(' ').length;
  let after = source.slice(at + '{...props}'.length);
  let written: string;
  if (indent !== undefined) written = attributes.length ? attributes.join(`\n${indent}`) : '';
  else if (inlineLength > 62) {
    const own = splitAttributes(before.slice(c.name.length + 1));
    before = `<${c.name}`;
    written = `\n  ${[...own, ...attributes].join('\n  ')}\n`;
  }
  else written = attributes.join(' ');
  let head = before.trimEnd() + (written ? (written.startsWith('\n') ? written : indent !== undefined ? `\n${indent}${written}` : ` ${written}`) : '');
  if (text && /^\s*\/>/.test(after)) after = after.replace(/^\s*\/>/, `>${text.length > 40 || head.includes('\n') ? `\n  ${text}\n` : text}</${c.name}>`);
  else if (/^\s*\/>/.test(after) && head.endsWith('\n')) after = after.trimStart();
  source = source.slice(0, open) + head + after;
  // A component that only returns the element is shown as the element.
  const simple = /^([\s\S]*?)\n\nexport function Playground\(\) \{\n {2}return (?:\(\n([\s\S]*?)\n {2}\)|([\s\S]*?));\n\}\n*$/.exec(source);
  if (simple) {
    const body = simple[2] !== undefined ? simple[2].replace(/^ {4}/gm, '') : simple[3]!;
    return `${simple[1]}\n\n${body}\n`;
  }
  return source.replace('export function Playground', 'export function Example');
}

export function promptFor(c: ComponentInfo, values: Values, site: string): string {
  return `Add this ${c.name} from Pillow UI (@adivrskic/pillow) to my project. Keep its props, and import '@adivrskic/pillow/styles.css' once if it isn't yet.

\`\`\`tsx
${codeFor(c, values).trim()}
\`\`\`

All props and examples: ${site}/components/${c.slug}.md
Colors are never props here. They come from <Theme base accent> or the --pw-* custom properties.
`;
}
