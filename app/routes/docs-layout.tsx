import { manifest } from '@adivrskic/pillow/ai';
import { NavLink, Outlet } from 'react-router';
import { guides } from '../../scripts/paths.ts';
import type { Route } from './+types/docs-layout';

export function loader() {
  const groups: Record<string, { name: string; slug: string }[]> = {};
  for (const { category, name, slug } of manifest.components) (groups[category] ??= []).push({ name, slug });
  return { guides, groups };
}

export default function DocsLayout({ loaderData }: Route.ComponentProps) {
  return (
    <div className="wrap docs">
      <nav className="side" aria-label="Documentation">
        <div>
          <h2>Guides</h2>
          {loaderData.guides.map((g) => (
            <NavLink key={g.file} to={g.slug ? `/docs/${g.slug}` : '/docs'} end>
              {g.title}
            </NavLink>
          ))}
        </div>
        {Object.entries(loaderData.groups).map(([category, list]) => (
          <div key={category}>
            <h2>{category}</h2>
            {list.map((c) => (
              <NavLink key={c.slug} to={`/components/${c.slug}`} end>
                {c.name}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
