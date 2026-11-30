import { IconButton, toast } from '@adivrskic/pillow';
import { Check, Copy } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { highlight } from './highlight.ts';

export async function copyText(text: string, done = 'Copied') {
  try {
    await navigator.clipboard.writeText(text);
    toast(done, { tone: 'success', duration: 2, id: 'copy' });
    return true;
  } catch {
    toast('Your browser didn’t allow copying', { tone: 'warning', text: 'Select the text and copy it by hand.', id: 'copy' });
    return false;
  }
}

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <IconButton
      size="sm"
      label={label}
      icon={done ? <Check /> : <Copy />}
      onClick={async () => {
        if (!(await copyText(text))) return;
        setDone(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setDone(false), 1600);
      }}
    />
  );
}

export function Code({ code, language = 'tsx', label }: { code: string; language?: string; label?: string }) {
  const text = code.replace(/\n+$/, '');
  const tokens = useMemo(() => highlight(text, language), [text, language]);
  return (
    <div className="code">
      <pre tabIndex={0} aria-label={label ?? 'Code'} role="group">
        <code>{tokens.map(([kind, part], i) => (kind ? <span key={i} className={`tok-${kind}`}>{part}</span> : part))}</code>
      </pre>
      <CopyButton text={text} label="Copy code" />
    </div>
  );
}
