import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useInView } from 'motion/react';
import { EQUIPMENT_CATALOG } from '../data/equipment';
import type { EquipmentItem } from '../data/equipment';
import { useMotionPreferences } from '../motion/SiteMotion';
import { ResilientImage } from './ResilientImage';
import './ProductSlideshow.css';

const products = [...EQUIPMENT_CATALOG].sort((first, second) => Number(Boolean(second.featured)) - Number(Boolean(first.featured)));
const slideDuration = 6000;

interface ProductSlideshowProps {
  label: string;
  className: string;
  eager?: boolean;
  suspended?: boolean;
  renderStage?: (slides: ReactNode) => ReactNode;
  renderCaption: (product: EquipmentItem) => ReactNode;
}

export function ProductSlideshow({ label, className, eager, suspended, renderStage, renderCaption }: ProductSlideshowProps) {
  const { reduced } = useMotionPreferences();
  const frame = useRef<HTMLElement>(null);
  const inView = useInView(frame, { amount: 0.35 });
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [announcement, setAnnouncement] = useState('');
  const hasControls = products.length > 1;
  const rotating = hasControls && playing && !reduced && inView && pageVisible && !hovered && !suspended;

  useEffect(() => {
    function syncVisibility() {
      setPageVisible(document.visibilityState === 'visible');
    }

    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => document.removeEventListener('visibilitychange', syncVisibility);
  }, []);

  useEffect(() => {
    if (!rotating) return;

    const timer = window.setInterval(() => setActive((current) => (current + 1) % products.length), slideDuration);
    return () => window.clearInterval(timer);
  }, [rotating]);

  function step(direction: number) {
    const next = (active + direction + products.length) % products.length;
    setPlaying(false);
    setActive(next);
    setAnnouncement(`${products[next].name}, ${next + 1} of ${products.length}`);
  }

  const slides = products.map((product, index) => (
    <div
      key={product.id}
      className="product-slideshow-frame"
      data-product={product.id}
      data-current={index === active}
      aria-hidden={index !== active}
    >
      <ResilientImage
        src={product.image}
        alt={product.imageAlt}
        fallbackTitle={product.name}
        loading={eager && index === 0 ? 'eager' : 'lazy'}
        fetchPriority={eager && index === 0 ? 'high' : undefined}
      />
    </div>
  ));

  return (
    <figure
      className={`product-slideshow ${className}`}
      ref={frame}
      role="group"
      aria-roledescription="slideshow"
      aria-label={label}
      onFocusCapture={(event) => {
        if (event.target.matches(':focus-visible')) setPlaying(false);
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
    >
      {hasControls && (
        <div className="product-slideshow-controls">
          {!reduced && (
            <button
              className="product-slideshow-toggle"
              type="button"
              aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? 'Pause' : 'Play'}
            </button>
          )}
          <button type="button" aria-label="Previous product" onClick={() => step(-1)}>
            <ArrowLeft size={17} aria-hidden="true" />
          </button>
          <span aria-hidden="true">{active + 1} / {products.length}</span>
          <button type="button" aria-label="Next product" onClick={() => step(1)}>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      )}
      <span className="sr-only" role="status">{announcement}</span>
      {renderStage ? renderStage(slides) : slides}
      {renderCaption(products[active])}
    </figure>
  );
}
