import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { BRAND_ASSETS, DURABILITY_PILLARS } from '../data/equipment';
import { ResilientImage } from './ResilientImage';

interface DurabilitySectionProps {
  onBookServiceClick: () => void;
}

export function DurabilitySection({ onBookServiceClick }: DurabilitySectionProps) {
  const [activePillarIndex, setActivePillarIndex] = useState<number>(0);

  return (
    <section id="durability" className="bg-[#0B0C0E] text-white py-16 lg:py-24 border-b border-white/10 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Authentic Jobsite Field Poster (Unclipped 2:3 Frame) */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="group relative aspect-[2/3] w-full max-w-md mx-auto lg:max-w-none rounded-sm overflow-hidden border border-white/15 bg-[#0F1114]">
              <ResilientImage
                src={BRAND_ASSETS.jobsitePoster}
                alt="RFE Foam Equipment proportioner operating inside wood frame construction jobsite"
                fallbackTitle="Built for the Jobsite"
                className="w-full h-full object-contain object-center transition-transform duration-500 rfe-ease group-hover:scale-[1.02]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rfe-card-sheen"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-[#D91E26] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200 rfe-ease"
              />
            </div>
          </div>

          {/* Right Column: Industrial Durability Narrative + Interactive Pillars */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-7">
            <div>
              <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#E5B43B]">
                Field-Proven Engineering
              </p>
              <h2 className="mt-2 font-display font-extrabold text-4xl sm:text-5xl tracking-tight text-white uppercase leading-[1.02]">
                Industrial Durability Without the Downtime
              </h2>
              <p className="mt-3 text-base text-neutral-300 max-w-2xl leading-relaxed">
                Every idle hour on a wood-frame or commercial roof pour costs crews money. RFE builds
                straightforward, serviceable foam equipment and keeps parts on the shelf when you need them.
              </p>
            </div>

            {/* Interactive Hover/Focus Durability Pillars */}
            <div className="space-y-3">
              {DURABILITY_PILLARS.map((pillar, index) => {
                const isActive = activePillarIndex === index;
                return (
                  <button
                    key={pillar.number}
                    type="button"
                    onMouseEnter={() => setActivePillarIndex(index)}
                    onFocus={() => setActivePillarIndex(index)}
                    onClick={() => setActivePillarIndex(index)}
                    aria-pressed={isActive}
                    className={`group relative w-full text-left p-5 rounded-sm border transition-all duration-200 rfe-ease cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B43B] ${
                      isActive
                        ? 'bg-[#171A20] border-white/30 -translate-y-0.5'
                        : 'bg-[#121418] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <h3 className="font-display font-bold text-2xl tracking-tight text-white uppercase">
                        <span className="font-mono text-base text-[#D91E26] mr-2.5">{pillar.number}</span>
                        {pillar.title}
                      </h3>
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#E5B43B]">
                        {pillar.metric}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-neutral-300 leading-relaxed">{pillar.detail}</p>

                    <p
                      className={`mt-2.5 text-xs font-medium transition-opacity duration-200 ${
                        isActive ? 'text-white opacity-100' : 'text-neutral-400 opacity-80'
                      }`}
                    >
                      {pillar.guarantee}
                    </p>

                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0 left-0 right-0 h-[2px] bg-[#D91E26] origin-left transition-transform duration-200 rfe-ease ${
                        isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onBookServiceClick}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white bg-[#D91E26] hover:bg-[#B5161D] transition-colors duration-150 rounded-sm whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0C0E] focus-visible:ring-[#E5B43B]"
              >
                Schedule Shop or Field Service
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
