import { Button } from '@adivrskic/pillow';
import { examples } from '@adivrskic/pillow/examples';
import { useId, useState } from 'react';
import type { ExampleInfo } from '@adivrskic/pillow/ai';
import { Code } from './Code.tsx';
import { inline } from './Markdown.tsx';

export function Example({ slug, info }: { slug: string; info: ExampleInfo }) {
  const [shown, setShown] = useState(false);
  const id = useId();
  const Demo = examples[slug]![info.id]!;
  return (
    <div className="example" id={info.id}>
      <div className="example-head">
        <div>
          <h3>{info.title}</h3>
          {info.description && <p className="soft">{inline(info.description)}</p>}
        </div>
        <Button size="sm" variant="quiet" aria-expanded={shown} aria-controls={shown ? id : undefined} onClick={() => setShown(!shown)}>
          {shown ? 'Hide code' : 'Show code'}
        </Button>
      </div>
      <div className="stage stage-small">
        <div className="stage-view">
          <Demo />
        </div>
      </div>
      {shown && (
        <div id={id}>
          <Code code={info.code} label={`Code for ${info.title}`} />
        </div>
      )}
    </div>
  );
}
