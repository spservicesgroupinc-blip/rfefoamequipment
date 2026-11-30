import { useState } from 'react';
import { ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { EQUIPMENT_CATALOG, EquipmentCategory, EquipmentItem } from '../data/equipment';
import { filterEquipment } from '../utils/rfeLogic';
import { ResilientImage } from './ResilientImage';

interface EquipmentShowcaseProps {
  onSelectForQuote: (item: EquipmentItem) => void;
  onInspectSpecs: (item: EquipmentItem) => void;
}

const FILTER_OPTIONS: { id: EquipmentCategory; label: string }[] = [
  { id: 'all', label: 'All Equipment' },
  { id: 'proportioners', label: 'Proportioners' },
  { id: 'guns', label: 'Spray Guns' },
  { id: 'pumps', label: 'Transfer Pumps' },
];

export function EquipmentShowcase({ onSelectForQuote, onInspectSpecs }: EquipmentShowcaseProps) {
  const [activeCategory, setActiveCategory] = useState<EquipmentCategory>('all');
  const filteredItems = filterEquipment(EQUIPMENT_CATALOG, activeCategory);

  return (
    <section id="equipment" className="bg-[#F6F6F7] text-[#0B0C0E] py-16 lg:py-24 border-b border-neutral-200 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-neutral-200">
          <div>
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#D91E26]">
              Sales Lineup
            </p>
            <h2 className="mt-1.5 font-display font-extrabold text-4xl sm:text-5xl tracking-tight text-[#0B0C0E] uppercase">
              Heavy-Duty Foam Equipment
            </h2>
            <p className="mt-2 text-base text-neutral-600 max-w-2xl">
              Hover any machine to inspect core performance ratings, or select a unit to load it straight
              into your quote request.
            </p>
          </div>

          {/* Functional Segmented Filter Controls */}
          <div
            role="group"
            aria-label="Filter equipment by category"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-neutral-200/80 rounded-sm self-start md:self-auto"
          >
            {FILTER_OPTIONS.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  aria-pressed={isActive}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91E26] ${
                    isActive
                      ? 'bg-[#0B0C0E] text-white'
                      : 'text-neutral-700 hover:text-[#0B0C0E] hover:bg-white/70'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Balanced 3-Column Showcase on Desktop; Focused Card when Filtered */}
        <div
          data-testid="equipment-grid"
          className={`mt-10 grid gap-6 ${
            filteredItems.length === 1
              ? 'grid-cols-1 max-w-2xl'
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {filteredItems.map((item) => {
            return (
              <article
                key={item.id}
                className="group relative bg-white border border-neutral-200 hover:border-[#0B0C0E] rounded-sm overflow-hidden flex flex-col justify-between transition-all duration-200 rfe-ease hover:-translate-y-1 hover:shadow-xl hover:shadow-black/8"
              >
                {/* Interactive Hover Stage */}
                <div className="relative">
                  <div className={`relative overflow-hidden ${item.stageBgClass} h-80`}>
                    <ResilientImage
                      src={item.image}
                      alt={item.imageAlt}
                      fallbackTitle={item.name}
                      className={`w-full h-full ${item.imageFitClass} transition-transform duration-300 rfe-ease group-hover:scale-105 group-focus-within:scale-105`}
                    />

                    {/* Subtle Diagonal Light Sweep on Hover */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rfe-card-sheen"
                    />

                    {/* Hover-Revealed Technical Spec Drawer */}
                    <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 group-focus-within:translate-y-0 transition-transform duration-200 rfe-ease bg-[#0B0C0E]/95 text-white p-4 border-t border-[#E5B43B]/40">
                      <p className="text-xs text-neutral-200 leading-snug mb-3">{item.hoverHighlight}</p>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-white/15 pt-2.5">
                        {item.specs.slice(0, 2).map((spec) => (
                          <div key={spec.label}>
                            <span className="block text-[11px] text-neutral-400">{spec.label}</span>
                            <span className="font-mono text-xs font-semibold tabular-nums text-[#E5B43B]">
                              {spec.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Copy & Actions */}
                <div className="p-6 flex flex-col flex-1 justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-neutral-500 font-medium">
                      <span>{item.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-neutral-700">{item.modelCode}</span>
                    </div>

                    <h3 className="mt-1.5 font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#0B0C0E] uppercase">
                      {item.name}
                    </h3>

                    <p className="mt-2.5 text-sm text-neutral-600 leading-relaxed">{item.summary}</p>

                    {/* Clean Unboxed Spec Row always scannable */}
                    <dl className="mt-5 pt-4 border-t border-neutral-200 grid grid-cols-2 gap-3">
                      {item.specs.slice(0, 2).map((spec) => (
                        <div key={spec.label}>
                          <dt className="text-xs text-neutral-500">{spec.label}</dt>
                          <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#0B0C0E]">
                            {spec.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectForQuote(item)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-white bg-[#D91E26] hover:bg-[#B5161D] transition-colors duration-150 rounded-sm whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D91E26]"
                    >
                      Quote This Unit
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onInspectSpecs(item)}
                      aria-label={`Inspect full specs for ${item.name}`}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#0B0C0E] bg-neutral-100 hover:bg-neutral-200 transition-colors duration-150 rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0C0E]"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                      Specs
                    </button>
                  </div>
                </div>

                {/* Hover Bottom Signal Bar */}
                <span
                  aria-hidden="true"
                  className="block h-[3px] w-full bg-[#D91E26] origin-left scale-x-0 group-hover:scale-x-100 group-focus-within:scale-x-100 transition-transform duration-200 rfe-ease"
                />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
