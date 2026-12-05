import { ArrowUpRight } from 'lucide-react';
import { COMPARISONS, formatPrice } from '../data/comparisons';
import './CompareSection.css';

interface CompareSectionProps {
  onOpenComparison: (slug: string) => void;
}

export function CompareSection({ onOpenComparison }: CompareSectionProps) {
  return (
    <section className="compare-section section-space" id="compare" aria-labelledby="compare-heading" tabIndex={-1}>
      <div className="page-shell">
        <h2 className="section-title" id="compare-heading">Compare prices with the big brands.</h2>
        <p className="section-intro">
          See prices and specs from RFE, Graco, and Carlisle.
        </p>

        <div className="compare-grid">
          {COMPARISONS.map((item) => (
            <article className="compare-tile" key={item.slug}>
              <div className="compare-tile-images">
                <figure>
                  <img src={item.rfe.image} alt={item.rfe.imageAlt} loading="lazy" decoding="async" />
                  <figcaption>RFE</figcaption>
                </figure>
                <figure>
                  <img src={item.competitor.image} alt={item.competitor.imageAlt} loading="lazy" decoding="async" />
                  <figcaption>{item.competitor.brand}</figcaption>
                </figure>
              </div>
              <p className="compare-tile-category">{item.category}</p>
              <h3>{item.title}</h3>
              <p className="compare-tile-prices">
                <strong>{formatPrice(item.rfe.price)}</strong>
                <s>{formatPrice(item.competitor.price)}</s>
              </p>
              <p className="compare-tile-save">Save {formatPrice(item.savings)} · {item.savingsPercent}% less</p>
              <button
                className="button button--dark"
                id={`compare-link-${item.slug}`}
                type="button"
                aria-label={`Compare specs for ${item.title}`}
                onClick={() => onOpenComparison(item.slug)}
              >
                Compare specs <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
