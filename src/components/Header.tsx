import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { MagneticLink, SelectionIndicator } from '../motion/PointerEffects';
import { useMediaQuery } from '../motion/SiteMotion';
import { BrandLogo } from './BrandLogo';

const navigation = [
  { href: '#equipment', label: 'Equipment' },
  { href: '#compare', label: 'Compare' },
  { href: '#our-story', label: 'Our story' },
  { href: '#durability', label: 'Durability' },
  { href: '#service', label: 'Service & repair' },
];

function useActiveNavigation(headerRef: RefObject<HTMLElement | null>) {
  const [active, setActive] = useState<string>();

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const sections = navigation.flatMap(({ href }) => {
      const section = document.getElementById(href.slice(1));
      return section ? [{ href, section }] : [];
    });
    let observer: IntersectionObserver;

    const observe = () => {
      observer?.disconnect();
      const line = Math.min(header.offsetHeight + 72, window.innerHeight - 1);
      const inBand = new Set<Element>();
      observer = new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) inBand.add(target);
          else inBand.delete(target);
        }
        setActive(sections.find(({ section }) => inBand.has(section))?.href);
      }, { rootMargin: `-${line}px 0px -${window.innerHeight - line - 1}px 0px` });
      sections.forEach(({ section }) => observer.observe(section));
    };

    observe();
    window.addEventListener('resize', observe);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', observe);
    };
  }, [headerRef]);

  return active;
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const compact = useMediaQuery('(max-width: 54rem)');
  const header = useRef<HTMLElement>(null);
  const active = useActiveNavigation(header);
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstMenuLink = useRef<HTMLAnchorElement>(null);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;
    if (!compact) {
      setMenuOpen(false);
      return;
    }

    firstMenuLink.current?.focus({ preventScroll: true });
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMenuOpen(false);
    }
    document.addEventListener('pointerdown', dismissOutside);
    return () => document.removeEventListener('pointerdown', dismissOutside);
  }, [compact, menuOpen]);

  return (
    <header
      ref={header}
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

        <nav id="primary-navigation" className="header-nav" aria-label="Primary" data-open={compact && menuOpen} inert={compact && !menuOpen}>
          {navigation.map(({ href, label }, index) => (
            <a key={href} href={href} ref={index === 0 ? firstMenuLink : undefined} onClick={closeMenu}
              aria-current={active === href ? 'location' : undefined}>
              {label}
              {active === href && <SelectionIndicator id="active-navigation" className="header-nav-indicator" />}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <MagneticLink className="button button--primary header-quote" href="#quote-form" onClick={closeMenu}>
            Request a quote <ArrowUpRight size={16} aria-hidden="true" />
          </MagneticLink>
          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
            ref={menuButton}
          >
            <Menu className="menu-icon-open" size={22} aria-hidden="true" />
            <X className="menu-icon-close" size={22} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
