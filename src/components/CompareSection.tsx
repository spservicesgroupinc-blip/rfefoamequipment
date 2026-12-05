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
        <p className="section-intro">Compare upfront equipment prices.</p>

        <div className="compare-grid">
          {COMPARISONS.map((item) => (
            <article className="compare-tile" key={item.slug}>
              <h3>{item.title}</h3>
              <div className="compare-tile-costs">
                <div className="compare-tile-products">
                  <figure>
                    {item.rfe.image ? (
                      <img src={item.rfe.image} alt={item.rfe.imageAlt ?? ''} loading="lazy" decoding="async" />
                    ) : (
                      <div className="compare-tile-model">{item.rfe.model}</div>
                    )}
                    <figcaption>
                      <span>RFE price</span>
                      <strong>{formatPrice(item.rfe.price)}</strong>
                      {item.priceBasis && <span>{item.priceBasis}</span>}
                    </figcaption>
                  </figure>
                  <figure>
                    <img src={item.competitor.image} alt={item.competitor.imageAlt} loading="lazy" decoding="async" />
                    <figcaption>
                      <span>{item.competitor.brand} listed price</span>
                      <strong>{formatPrice(item.competitor.price)}</strong>
                      {item.priceBasis && <span>{item.priceBasis}</span>}
                    </figcaption>
                  </figure>
                </div>
                <p className="compare-tile-difference">
                  <span>Price difference</span>
                  <strong>{formatPrice(item.savings)} less with RFE</strong>
                </p>
              </div>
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
