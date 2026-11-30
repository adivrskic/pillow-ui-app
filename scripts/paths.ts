import { manifest } from '@adivrskic/pillow/ai';

export const guides = [
  { slug: '', file: 'getting-started', title: 'Getting started', keywords: ['install', 'npm', 'setup', 'vite', 'next', 'quick start', 'yarn', 'pnpm'] },
  { slug: 'theming', file: 'theming', title: 'Theming', keywords: ['dark mode', 'colors', 'tokens', 'css variables', 'customize'] },
  { slug: 'contours', file: 'contours', title: 'Contours', keywords: ['topographic', 'generative', 'background'] },
  { slug: 'accessibility', file: 'accessibility', title: 'Accessibility', keywords: ['a11y', 'wcag', 'screen reader', 'keyboard'] },
  { slug: 'ai', file: 'ai', title: 'AI tools', keywords: ['mcp', 'llms', 'claude', 'cursor', 'agent', 'assistant', 'skill', 'webmcp'] },
  { slug: 'migration', file: 'migration', title: 'Migration', keywords: ['upgrade', 'version 1', 'v1', 'bgColor'] },
  { slug: 'changelog', file: 'changelog', title: 'Changelog', keywords: ['releases', 'versions', 'latest updates'] },
];

export const pages = ['/', '/components', '/contours', '/studio', ...guides.map((g) => (g.slug ? `/docs/${g.slug}` : '/docs'))];
export const componentPages = manifest.components.map((c) => `/components/${c.slug}`);

/** Every address that becomes an HTML file. */
export const paths = [...pages, ...componentPages, '/404'];
