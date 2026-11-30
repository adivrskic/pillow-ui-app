import { CommandMenu, Kbd, type CommandItem } from '@adivrskic/pillow';
import { randomSeed } from '@adivrskic/pillow/contour';
import { BookOpen, Braces, Component, Dices, SquareCode, SunMoon, type LucideIcon } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { toggleScheme } from './look.ts';

export interface Entry {
  id: string;
  kind: string;
  title: string;
  detail: string;
  path: string;
  keywords?: string[];
  text?: string;
  weight?: number;
}

const kinds: Record<string, [group: string, icon: LucideIcon]> = {
  component: ['Components', Component],
  guide: ['Guides', BookOpen],
  example: ['Examples', SquareCode],
  prop: ['Props', Braces],
};

let loading: Promise<Entry[]> | undefined;
/** The index is only fetched when someone is about to search. */
export const loadIndex = () =>
  (loading ??= fetch('/search.json')
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<Entry[]>;
    })
    .catch((error: unknown) => {
      loading = undefined;
      throw error;
    }));

const Context = createContext({ open: () => {} });
export const useSearch = () => useContext(Context);

const suggested = ['p-components', 'p-contours', 'p-studio', 'g-getting-started', 'g-ai', 'contour', 'button', 'theme', 'do-scheme', 'do-contour'];

export function SearchProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open || entries.length) return;
    let live = true;
    loadIndex().then(
      (e) => live && (setEntries(e), setFailed(false)),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [open, entries.length]);

  const items = useMemo<CommandItem[]>(
    () => [
      ...entries.map((e) => {
        const [group, Icon] = kinds[e.kind] ?? kinds['guide']!;
        return { ...e, group, icon: <Icon size={18} />, onSelect: () => navigate(e.path) };
      }),
      { id: 'do-scheme', title: 'Switch between light and dark', group: 'Do something', icon: <SunMoon size={18} />, keywords: ['theme', 'mode', 'night'], onSelect: toggleScheme },
      { id: 'do-contour', title: 'Draw a random contour', group: 'Do something', icon: <Dices size={18} />, keywords: ['generate', 'new', 'seed'], onSelect: () => navigate(`/contours?seed=${randomSeed()}`) },
    ],
    [entries, navigate],
  );
  const show = useCallback(() => setOpen(true), []);
  const context = useMemo(() => ({ open: show }), [show]);
  return (
    <Context.Provider value={context}>
      {children}
      <CommandMenu
        open={open}
        onOpenChange={setOpen}
        items={items}
        suggested={suggested}
        label="Search Pillow UI"
        placeholder="Components, props, guides"
        empty={failed ? 'The search index didn’t load. Check your connection and open search again.' : 'Nothing matches that. Try fewer or shorter words.'}
        footer={
          <>
            <Kbd>↑</Kbd> <Kbd>↓</Kbd> to move, <Kbd>Enter</Kbd> to open, <Kbd>Esc</Kbd> to close
          </>
        }
      />
    </Context.Provider>
  );
}
