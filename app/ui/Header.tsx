import { Dock, IconButton, Kbd } from '@adivrskic/pillow';
import { BookOpen, Component, Mountain, Search, SlidersHorizontal, SunMoon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { GitHub, Logo, REPO } from './brand.tsx';
import { toggleScheme } from './look.ts';
import { useSearch } from './Search.tsx';

export const places = [
  { to: '/docs', label: 'Docs', icon: <BookOpen /> },
  { to: '/components', label: 'Components', icon: <Component /> },
  { to: '/contours', label: 'Contours', icon: <Mountain /> },
  { to: '/studio', label: 'Studio', icon: <SlidersHorizontal /> },
];

export function Header() {
  const search = useSearch();
  const mark = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setScrolled(!e!.isIntersecting));
    observer.observe(mark.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <>
    <div ref={mark} className="header-mark" />
    <header className="header" data-scrolled={scrolled ? '' : undefined}>
      <div className="header-in">
        <Link to="/" className="brand" aria-label="Pillow UI, home">
          <Logo />
          <span>Pillow</span>
        </Link>
        <nav aria-label="Sections" className="nav">
          {places.map((p) => (
            <NavLink key={p.to} to={p.to}>
              {p.label}
            </NavLink>
          ))}
        </nav>
        <div className="header-end">
          <button type="button" className="search-open" onClick={search.open} aria-keyshortcuts="Control+K Meta+K">
            <Search size={17} aria-hidden="true" />
            <span>Search</span>
            <Kbd aria-hidden="true">Ctrl K</Kbd>
          </button>
          <IconButton label="Switch between light and dark" icon={<SunMoon />} variant="quiet" onClick={toggleScheme} />
          <IconButton label="Source on GitHub" icon={<GitHub />} variant="quiet" href={REPO} className="wide-only" />
        </div>
      </div>
    </header>
    </>
  );
}

export function MobileDock() {
  const { pathname } = useLocation();
  return (
    <Dock
      className="mobile-dock"
      label="Sections"
      showLabels
      items={places.map((p) => ({
        label: p.label,
        icon: p.icon,
        current: pathname === p.to || pathname.startsWith(`${p.to}/`),
        render: <Link to={p.to} />,
      }))}
    />
  );
}
