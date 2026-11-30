/** Just enough highlighting for the languages in these pages. No dependency. */
export type Token = [kind: '' | 'k' | 's' | 'c' | 't' | 'n', text: string];

const KEYWORDS = new Set('import from export function return const let if else new default type interface typeof async await true false null undefined'.split(' '));

const grammar: Record<string, RegExp> = {
  tsx: /(?<c>\/\/[^\n]*|\/\*[\s\S]*?\*\/|\{\/\*[\s\S]*?\*\/\})|(?<s>'[^'\n]*'|"[^"\n]*"|`[^`]*`)|(?<t><\/?[A-Za-z][\w.]*|\/?>)|(?<n>[+-]?\d+(?:\.\d+)?)|(?<k>[A-Za-z_$][\w$]*)/g,
  css: /(?<c>\/\*[\s\S]*?\*\/)|(?<t>--[\w-]+|[.#:@][a-z][\w-]*)|(?<s>"[^"]*"|#[0-9a-fA-F]{3,8})|(?<n>-?\d+(?:\.\d+)?(?:deg|px|rem|%)?)/g,
  sh: /(?<c>#[^\n]*)|(?<s>"[^"]*"|'[^']*')|(?<t>^[\w.-]+)|(?<n>--?[a-z][\w-]*)/gm,
  json: /(?<t>"[^"]*"(?=\s*:))|(?<s>"[^"]*")|(?<n>-?\d+(?:\.\d+)?)/g,
};
grammar['ts'] = grammar['tsx']!;

export function highlight(code: string, language: string): Token[] {
  const pattern = grammar[language];
  if (!pattern) return [['', code]];
  const tokens: Token[] = [];
  let at = 0;
  for (const match of code.matchAll(pattern)) {
    let kind = (Object.entries(match.groups ?? {}).find(([, v]) => v !== undefined)?.[0] ?? '') as Token[0];
    // Every word is caught, so that "from" inside another word isn't. Only some of them are colored.
    if (kind === 'k' && !KEYWORDS.has(match[0])) kind = '';
    if (match.index > at) tokens.push(['', code.slice(at, match.index)]);
    tokens.push([kind, match[0]]);
    at = match.index + match[0].length;
  }
  if (at < code.length) tokens.push(['', code.slice(at)]);
  return tokens;
}
