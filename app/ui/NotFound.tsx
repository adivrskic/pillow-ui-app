import { Button, Contour } from '@adivrskic/pillow';
import { Link, useLocation } from 'react-router';
import { useSearch } from './Search.tsx';

export function NotFound() {
  const search = useSearch();
  const { pathname } = useLocation();
  return (
    <>
      <div className="sheet hero">
        <Contour className="sheet-art" pattern="ripples" seed="still-basin-404" levels={7} tint={0} />
        <div className="sheet-body">
          <h1>There’s nothing at this address</h1>
          <p className="lead">{pathname === '/404' ? 'The page may have moved in version 2.' : <>No page is called <code>{pathname}</code>. It may have moved in version 2.</>}</p>
          <div className="actions">
            <Button variant="solid" onClick={search.open}>Search the docs</Button>
            <Button render={<Link to="/components" />}>Browse components</Button>
          </div>
        </div>
      </div>
    </>
  );
}
