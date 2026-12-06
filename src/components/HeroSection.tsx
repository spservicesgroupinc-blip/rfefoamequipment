import { Fragment, useRef } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { ArrowDownRight, Check } from 'lucide-react';
import { useInView, useSpring } from 'motion/react';
import * as m from 'motion/react-m';
import { MagneticLink, pointerOffset } from '../motion/PointerEffects';
import { useMotionPreferences } from '../motion/SiteMotion';
import { ProductSlideshow } from './ProductSlideshow';
import './HeroSection.css';

interface HeroSectionProps {
  slideshowSuspended: boolean;
}

const headline = 'Break the corporate stranglehold on your rig.';
const sellingPoints = ['No Corporate Markup', 'Direct Shop Pricing', 'Direct Parts & Repair'];

const heroProducts = [
  {
    id: 'r10',
    name: 'R10 Air Proportioner',
    image: '/assets/landing/r10-workshop.webp',
    imageAlt: 'Blue RFE R10 Air Proportioner standing under a workshop light',
  },
  {
    id: 'air-purge-gun',
    name: 'ProForce Air Purge Gun',
    image: '/assets/landing/proforce-workshop.webp',
    imageAlt: 'Black RFE ProForce Air Purge Gun on a lit workbench',
  },
];

export function HeroSection({ slideshowSuspended }: HeroSectionProps) {
  const { desktop } = useMotionPreferences();
  const section = useRef<HTMLElement>(null);
  const visible = useInView(section);
  const lightX = useSpring(0, { stiffness: 60, damping: 20 });
  const lightY = useSpring(0, { stiffness: 60, damping: 20 });

  function followLight(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return;
    const { x, y } = pointerOffset(event);
    lightX.set(x * 82);
    lightY.set(y * 46);
  }

  function resetLight() {
    lightX.set(0);
    lightY.set(0);
  }

  return (
    <section
      className="hero"
      aria-labelledby="hero-title"
      ref={section}
      onPointerMove={desktop ? followLight : undefined}
      onPointerLeave={desktop ? resetLight : undefined}
      onPointerCancel={desktop ? resetLight : undefined}
    >
      <div className="hero-atmosphere" aria-hidden="true" data-active={desktop && visible}>
        <div className="hero-ambient-drift" />
        <m.div className="hero-spotlight" style={desktop ? { x: lightX, y: lightY } : undefined} />
      </div>
      <div className="page-shell hero-body">
        <div className="hero-copy">
          <p className="section-kicker hero-kicker">SPRAY FOAM EQUIPMENT · FAMILY-OWNED</p>
          <h1 id="hero-title" aria-label={headline}>
            {headline.split(' ').map((word, index) => (
              <Fragment key={word}>
                {index > 0 && ' '}
                <span className="hero-word-window" aria-hidden="true">
                  <span className="hero-word" style={{ '--word-index': index } as CSSProperties}>{word}</span>
                </span>
              </Fragment>
            ))}
          </h1>
          <p className="hero-intro">
            Shop spray foam machines, guns, and pumps direct from our family-owned shop, with parts and repair support.
          </p>
          <div className="hero-actions">
            <MagneticLink className="button button--primary" href="#equipment">
              Explore equipment <ArrowDownRight size={17} aria-hidden="true" />
            </MagneticLink>
            <MagneticLink className="button button--outline-light" href="#compare">
              Compare prices <ArrowDownRight size={17} aria-hidden="true" />
            </MagneticLink>
          </div>
          <ul className="hero-selling-points" role="list">
            {sellingPoints.map((point) => <li key={point}><Check size={14} aria-hidden="true" />{point}</li>)}
          </ul>
        </div>

        <ProductSlideshow
          label="Featured equipment"
          className="hero-stage"
          eager
          suspended={slideshowSuspended}
          products={heroProducts}
          renderCaption={(product) => (
            <figcaption className="hero-placard">
              <span key={product.id}>{product.name}</span>
            </figcaption>
          )}
        />
      </div>
    </section>
  );
}
