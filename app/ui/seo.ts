export const SITE: string = import.meta.env.VITE_SITE_URL ?? 'https://pillow-ui.netlify.app';

interface Seo {
  title: string;
  description: string;
  path: string;
  image?: string;
  /** The Markdown version of the page, for assistants. */
  markdown?: string;
  jsonLd?: object[];
}

/** The tags every page needs, so none of them goes without a title, a description or a canonical address. */
export function seo({ title, description, path, image = 'home', markdown, jsonLd = [] }: Seo) {
  const full = path === '/' ? title : `${title} | Pillow UI`;
  const url = `${SITE}${path}`;
  return [
    { title: full },
    { name: 'description', content: description },
    { tagName: 'link' as const, rel: 'canonical', href: url },
    ...(markdown ? [{ tagName: 'link' as const, rel: 'alternate', type: 'text/markdown', href: `${SITE}${markdown}` }] : []),
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'Pillow UI' },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { property: 'og:image', content: `${SITE}/og/${image}.png` },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: 'Soft relief in pale gray, with the name Pillow UI' },
    { name: 'twitter:card', content: 'summary_large_image' },
    ...jsonLd.map((data) => ({ 'script:ld+json': { '@context': 'https://schema.org', ...data } })),
  ];
}

export const crumbs = (...items: [name: string, path: string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
});
