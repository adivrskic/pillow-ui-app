import { CONTOUR_PATTERNS } from '@adivrskic/pillow/contour';
import { search } from '@adivrskic/pillow/search';
import { createTheme, THEME_PRESETS } from '@adivrskic/pillow/theme';
import { resetLook, setLook } from './look.ts';
import { loadIndex } from './Search.tsx';

/**
 * Tools for an assistant that is working in the page with the visitor (WebMCP). Browsers without it skip
 * all of this. They only do what a visitor can do here, and change nothing but the look of the page.
 */
interface ModelContext {
  registerTool(tool: object, options?: { signal?: AbortSignal }): unknown;
}

export function registerBrowserTools() {
  const context = (document as { modelContext?: ModelContext }).modelContext;
  if (!context?.registerTool) return;
  const controller = new AbortController();
  const add = (tool: object) => {
    try {
      // Registering can fail by throwing or by rejecting, and neither is the visitor's problem.
      Promise.resolve(context.registerTool(tool, { signal: controller.signal })).catch(() => {});
    } catch {
      // The same tool may still be there from an earlier visit to the page.
    }
  };
  add({
    name: 'search_pillow_docs',
    title: 'Search the docs',
    description: 'Finds components, props, examples and guides on this site.',
    inputSchema: { type: 'object', properties: { query: { type: 'string', maxLength: 120 } }, required: ['query'] },
    annotations: { readOnlyHint: true },
    execute: async ({ query }: { query: string }) =>
      search(await loadIndex(), String(query), 8)
        .map((e) => `${e.title}: ${e.detail} (${location.origin}${e.path})`)
        .join('\n') || 'Nothing matched.',
  });
  add({
    name: 'open_page',
    title: 'Open a page',
    description: 'Goes to a page on this site, such as /components/button or /contours?seed=pale-reef-418&pattern=ripples.',
    inputSchema: { type: 'object', properties: { path: { type: 'string', maxLength: 300 } }, required: ['path'] },
    execute: async ({ path }: { path: string }) => {
      if (!/^\/(?!\/)[A-Za-z0-9/_#?=&.-]{0,300}$/.test(String(path))) return 'That isn’t a path on this site.';
      location.assign(path);
      return `Opened ${path}`;
    },
  });
  add({
    name: 'set_theme',
    title: 'Change how the site looks',
    description: `Recolors and relights every component on the page. Presets: ${THEME_PRESETS.map((p) => p.name).join(', ')}. Use reset to go back.`,
    inputSchema: {
      type: 'object',
      properties: {
        preset: { type: 'string', enum: THEME_PRESETS.map((p) => p.name) },
        base: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
        accent: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
        light: { type: 'number', minimum: -180, maximum: 180 },
        reset: { type: 'boolean' },
      },
    },
    execute: async (args: { preset?: string; base?: string; accent?: string; light?: number; reset?: boolean }) => {
      if (args.reset) {
        resetLook();
        return 'Back to the default look.';
      }
      const preset = THEME_PRESETS.find((p) => p.name === args.preset);
      const theme = createTheme({ base: args.base ?? preset?.base, accent: args.accent ?? preset?.accent, light: args.light });
      setLook({ base: theme.input.base, accent: theme.input.accent, light: theme.input.light });
      return theme.pass ? 'Applied. Every contrast check passes.' : `Applied, but these fail: ${theme.checks.filter((c) => !c.pass).map((c) => c.label).join(', ')}.`;
    },
  });
  add({
    name: 'draw_contour',
    title: 'Draw a contour',
    description: 'Opens the contour lab with a drawing made from a seed.',
    inputSchema: { type: 'object', properties: { seed: { type: 'string', maxLength: 60 }, pattern: { type: 'string', enum: [...CONTOUR_PATTERNS] } } },
    execute: async ({ seed, pattern }: { seed?: string; pattern?: string }) => {
      const query = new URLSearchParams({ ...(seed ? { seed } : {}), ...(pattern ? { pattern } : {}) });
      location.assign(`/contours?${query}`);
      return 'Opened the contour lab.';
    },
  });
  return () => controller.abort();
}
