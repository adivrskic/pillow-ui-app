import { useEffect, useState } from 'react';

/** The sections of the page, with the one being read marked. */
export function Toc({ items }: { items: { id: string; title: string }[] }) {
  const [current, setCurrent] = useState(items[0]?.id);
  useEffect(() => {
    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id));
        const first = items.find((i) => seen.has(i.id));
        if (first) setCurrent(first.id);
      },
      { rootMargin: '-80px 0px -60% 0px' },
    );
    for (const { id } of items) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [items]);
  if (items.length < 2) return null;
  return (
    <nav className="toc" aria-label="On this page">
      {items.map((i) => (
        <a key={i.id} href={`#${i.id}`} aria-current={i.id === current ? 'true' : undefined}>
          {i.title}
        </a>
      ))}
    </nav>
  );
}
