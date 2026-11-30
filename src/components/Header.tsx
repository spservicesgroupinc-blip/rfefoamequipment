import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const navigation = [
  { href: '#equipment', label: 'Equipment' },
  { href: '#compare', label: 'Compare' },
  { href: '#our-story', label: 'Our story' },
  { href: '#durability', label: 'Durability' },
  { href: '#service', label: 'Service & repair' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstMenuLink = useRef<HTMLAnchorElement>(null);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (menuOpen) firstMenuLink.current?.focus();
  }, [menuOpen]);

  return (
    <header
      className="site-header"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) closeMenu();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && menuOpen) {
          closeMenu();
          menuButton.current?.focus();
        }
      }}
    >
      <div className="page-shell header-inner">
        <a className="header-brand" href="#top" aria-label="RFE Foam Equipment home" onClick={closeMenu}>
          <BrandLogo />
        </a>

        <nav id="primary-navigation" className="header-nav" aria-label="Primary" data-open={menuOpen}>
          {navigation.map(({ href, label }, index) => (
            <a key={href} href={href} ref={index === 0 ? firstMenuLink : undefined} onClick={closeMenu}>{label}</a>
          ))}
        </nav>

        <div className="header-actions">
          <a className="button button--primary header-quote" href="#quote-form" onClick={closeMenu}>
            Request a quote <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
            ref={menuButton}
          >
            {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
