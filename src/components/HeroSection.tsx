import { Fragment, useLayoutEffect, useRef } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useInView, useSpring } from 'motion/react';
import * as m from 'motion/react-m';
import type { EquipmentItem } from '../data/equipment';
import { AnimatedMetric } from '../motion/AnimatedMetric';
import { MagneticButton, MagneticLink, pointerOffset } from '../motion/PointerEffects';
import { useMotionPreferences } from '../motion/SiteMotion';
import { gsap } from '../motion/scroll';
import './HeroSection.css';

interface HeroSectionProps {
  equipment: EquipmentItem;
  onInspect: () => void;
}

const headline = ['Built for your', 'bottom line.'];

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
          <p className="section-kicker hero-kicker">Family-owned spray foam equipment</p>
          <h1 id="hero-title" aria-label={headline.join(' ')}>
            {headline.map((line, lineIndex) => (
              <Fragment key={line}>
                {lineIndex > 0 && ' '}
                <span className="hero-title-line" aria-hidden="true">
                  {line.split(' ').map((word, wordIndex) => (
                    <Fragment key={word}>
                      {wordIndex > 0 && ' '}
                      <span className="hero-word-window">
                        <span className="hero-word" style={{ '--word-index': lineIndex * 3 + wordIndex } as CSSProperties}>{word}</span>
                      </span>
                    </Fragment>
                  ))}
                </span>
              </Fragment>
            ))}
          </h1>
          <p className="hero-intro">
            Buy commercial hydraulic proportioners direct. Get a clear price, OEM parts on the shelf,
            and repair support from the shop that sold you the rig.
          </p>
          <div className="hero-actions">
            <MagneticLink className="button button--primary" href="#equipment">
              Explore equipment <ArrowDownRight size={19} aria-hidden="true" />
            </MagneticLink>
            <MagneticLink className="button button--outline-light" href="#quote-form">
              Request pricing <ArrowRight size={17} aria-hidden="true" />
            </MagneticLink>
          </div>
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
              <p className="hero-placard-category">{equipment.categoryLabel}</p>
              <p className="hero-placard-name">
                <span>{equipment.name}</span>
                <span className="hero-placard-compact-name">{equipment.name.split(' ')[0]}</span>
              </p>
            </div>
            <MagneticButton type="button" onClick={onInspect} className="hero-spec-button" aria-label="View specs for the RH500" aria-haspopup="dialog">
              <span>View specs</span> <ArrowUpRight size={17} aria-hidden="true" />
            </MagneticButton>
          </figcaption>
        </figure>
      </div>

      <div className="hero-spec-bar">
        <dl className="page-shell hero-spec-grid" aria-label="RH500 performance">
          {equipment.specs.slice(0, 3).map((spec) => (
            <div className="hero-spec" key={spec.label}>
              <dt>{spec.label}</dt>
              <dd><AnimatedMetric value={spec.value} /></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
