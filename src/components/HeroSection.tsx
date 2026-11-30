import { Fragment, useLayoutEffect, useRef } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { useInView, useSpring } from 'motion/react';
import * as m from 'motion/react-m';
import type { EquipmentItem } from '../data/equipment';
import { MagneticButton, MagneticLink, pointerOffset } from '../motion/PointerEffects';
import { useMotionPreferences } from '../motion/SiteMotion';
import { gsap } from '../motion/scroll';
import './HeroSection.css';

interface HeroSectionProps {
  equipment: EquipmentItem;
  onInspect: () => void;
}

const headline = 'Break the corporate stranglehold on your rig.';
const sellingPoints = ['No Corporate Markup', 'Direct Shop Pricing', 'Direct Parts & Repair'];

export function HeroSection({ equipment, onInspect }: HeroSectionProps) {
  const { desktop } = useMotionPreferences();
  const section = useRef<HTMLElement>(null);
  const visible = useInView(section);
  const lightX = useSpring(0, { stiffness: 60, damping: 20 });
  const lightY = useSpring(0, { stiffness: 60, damping: 20 });
  const rotateX = useSpring(0, { stiffness: 175, damping: 27 });
  const rotateY = useSpring(0, { stiffness: 175, damping: 27 });

  useLayoutEffect(() => {
    const hero = section.current;
    if (!desktop || !hero) {
      [lightX, lightY, rotateX, rotateY].forEach((value) => value.jump(0));
      return;
    }

    const depth = gsap.context(() => {
      const scrollTrigger = { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.35 };
      gsap.to('.hero-atmosphere', { y: 48, ease: 'none', scrollTrigger });
      gsap.to('.hero-stage-depth', { y: 27, ease: 'none', scrollTrigger });
    }, hero);
    return () => depth.revert();
  }, [desktop, lightX, lightY, rotateX, rotateY]);

  function followLight(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return;
    const { x, y } = pointerOffset(event);
    lightX.set(x * 82);
    lightY.set(y * 46);
  }

  function tiltStage(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return;
    const { x, y } = pointerOffset(event);
    rotateX.set(-y * 4.5);
    rotateY.set(x * 6);
  }

  function resetLight() {
    lightX.set(0);
    lightY.set(0);
  }

  function resetStage() {
    rotateX.set(0);
    rotateY.set(0);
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
            A few giant corporations have owned this market for too long—inflating machine prices, locking you into
            overpriced parts, and treating independent contractors like an afterthought. RFE supplies spray foam
            equipment direct from our family-owned shop: dependable performance, honest pricing, and real technicians
            who answer the phone.
          </p>
          <div className="hero-actions">
            <MagneticLink className="button button--primary" href="#equipment">
              Explore Equipment <ArrowDownRight size={19} aria-hidden="true" />
            </MagneticLink>
            <MagneticLink className="button button--outline-light" href="#quote-form">
              Talk to the Shop <ArrowRight size={17} aria-hidden="true" />
            </MagneticLink>
          </div>
          <ul className="hero-selling-points" role="list">
            {sellingPoints.map((point) => <li key={point}><Check size={14} aria-hidden="true" />{point}</li>)}
          </ul>
        </div>

        <figure
          className="hero-stage"
          onPointerMove={desktop ? tiltStage : undefined}
          onPointerLeave={desktop ? resetStage : undefined}
          onPointerCancel={desktop ? resetStage : undefined}
        >
          <div className="hero-stage-depth">
            <m.div className="hero-scene" style={desktop ? { rotateX, rotateY } : undefined}>
              <div className="hero-studio" aria-hidden="true" />
              <div className="hero-orbit" aria-hidden="true" />
              <div className="hero-floor-grid" aria-hidden="true" />
              <div className="hero-machine">
                <img
                  className="hero-machine-image"
                  src={equipment.image}
                  alt={equipment.imageAlt}
                  width={491}
                  height={532}
                  fetchPriority="high"
                />
              </div>
            </m.div>
          </div>
          <div className="hero-stage-frame" aria-hidden="true" />
          <figcaption className="hero-placard">
            <div>
              <p className="hero-placard-category">Featured equipment</p>
              <p className="hero-placard-name">{equipment.name}</p>
            </div>
            <MagneticButton type="button" onClick={onInspect} className="hero-spec-button" aria-label="View specs for the RH500" aria-haspopup="dialog">
              <span>View specs</span> <ArrowUpRight size={17} aria-hidden="true" />
            </MagneticButton>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
