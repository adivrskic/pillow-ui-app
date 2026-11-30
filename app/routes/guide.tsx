import { Button } from '@adivrskic/pillow';
import { Copy, FileText } from 'lucide-react';
import { useMemo } from 'react';
import { data } from 'react-router';
import { guideMarkdown } from '../../scripts/files.ts';
import { guides } from '../../scripts/paths.ts';
import { copyText } from '../ui/Code.tsx';
import { headingsOf, Markdown } from '../ui/Markdown.tsx';
import { crumbs, seo, SITE } from '../ui/seo.ts';
import { Toc } from '../ui/Toc.tsx';
import type { Route } from './+types/guide';

export function loader({ params }: Route.LoaderArgs) {
  const guide = guides.find((g) => g.slug === (params.guide ?? ''));
  if (!guide) throw data(null, { status: 404 });
  const source = guideMarkdown(guide.file);
  const intro = source.split('\n').find((l) => l && !l.startsWith('#')) ?? '';
  return { ...guide, path: guide.slug ? `/docs/${guide.slug}` : '/docs', source, intro: intro.replace(/[`*]|\[([^\]]+)\]\([^)]+\)/g, '$1') };
}

export const meta: Route.MetaFunction = ({ loaderData }) =>
  loaderData
    ? seo({
        title: loaderData.title,
        description: loaderData.intro,
        path: loaderData.path,
        image: 'docs',
        markdown: `${loaderData.path}.md`,
        jsonLd: [crumbs(['Docs', '/docs'], ...(loaderData.slug ? [[loaderData.title, loaderData.path] as [string, string]] : [])), { '@type': 'TechArticle', headline: loaderData.title, description: loaderData.intro, url: `${SITE}${loaderData.path}` }],
      })
    : [];

export default function Guide({ loaderData }: Route.ComponentProps) {
  const toc = useMemo(() => headingsOf(loaderData.source), [loaderData.source]);
  return (
    <>
      <article className="prose">
        <Markdown source={loaderData.source} />
        <div className="actions page-tools">
          <Button size="sm" variant="quiet" icon={<Copy />} onClick={() => void copyText(loaderData.source, 'Page copied')}>
            Copy page as Markdown
          </Button>
          <Button size="sm" variant="quiet" icon={<FileText />} href={`${loaderData.path}.md`}>
            View Markdown
          </Button>
        </div>
      </article>
      <Toc key={`toc-${loaderData.path}`} items={toc} />
    </>
  );
}
