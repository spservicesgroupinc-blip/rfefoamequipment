import type { PointerEvent } from 'react';
import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { EquipmentItem } from '../data/equipment';
import './HeroSection.css';

interface HeroSectionProps {
  equipment: EquipmentItem;
  onInspect: () => void;
}

function moveStage(event: PointerEvent<HTMLElement>) {
  if (
    event.pointerType !== 'mouse' ||
    !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches
  ) return;

  const stage = event.currentTarget;
  const bounds = stage.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  stage.style.setProperty('--stage-tilt-x', `${(-y * 12).toFixed(2)}deg`);
  stage.style.setProperty('--stage-tilt-y', `${(x * 15).toFixed(2)}deg`);
}

function resetStage(event: PointerEvent<HTMLElement>) {
  const { style } = event.currentTarget;
  style.removeProperty('--stage-tilt-x');
  style.removeProperty('--stage-tilt-y');
}

export function HeroSection({ equipment, onInspect }: HeroSectionProps) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="page-shell hero-body">
        <div className="hero-copy">
          <p className="section-kicker">Family-owned spray foam equipment</p>
          <h1 id="hero-title">
            <span>Built for your</span>{' '}
            <span>bottom line.</span>
          </h1>
          <p className="hero-intro">
            Buy commercial hydraulic proportioners direct. Get a clear price, OEM parts on the shelf,
            and repair support from the shop that sold you the rig.
          </p>
          <div className="hero-actions">
            <a className="button button--primary" href="#equipment">
              Explore equipment <ArrowDownRight size={19} aria-hidden="true" />
            </a>
            <a className="button button--outline-light" href="#quote-form">
              Request pricing <ArrowRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>

        <figure className="hero-stage" onPointerMove={moveStage} onPointerLeave={resetStage}>
          <div className="hero-scene">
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
            <button type="button" onClick={onInspect} className="hero-spec-button" aria-label="View specs for the RH500">
              <span>View specs</span> <ArrowUpRight size={17} aria-hidden="true" />
            </button>
          </figcaption>
        </figure>
      </div>

      <div className="hero-spec-bar">
        <dl className="page-shell hero-spec-grid" aria-label="RH500 performance">
          {equipment.specs.slice(0, 3).map((spec) => (
            <div className="hero-spec" key={spec.label}>
              <dt>{spec.label}</dt>
              <dd>{spec.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
