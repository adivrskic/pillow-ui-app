import { Link } from 'react-router';
import { REPO } from './brand.tsx';
import { places } from './Header.tsx';

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <p>Pillow UI is free to use under the ISC license.</p>
        <nav aria-label="Footer">
          {places.map((p) => (
            <Link key={p.to} to={p.to}>
              {p.label}
            </Link>
          ))}
          <Link to="/docs/ai">AI tools</Link>
          <Link to="/docs/changelog">Changelog</Link>
          <a href="/llms.txt">llms.txt</a>
          <a href={REPO}>GitHub</a>
          <a href="https://www.npmjs.com/package/@adivrskic/pillow">npm</a>
          <a href="https://www.linkedin.com/in/adi-vrskic-48758213b/">LinkedIn</a>
        </nav>
      </div>
    </footer>
  );
}
