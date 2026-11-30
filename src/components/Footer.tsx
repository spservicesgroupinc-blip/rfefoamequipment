import { BRAND_ASSETS } from '../data/equipment';
import { ResilientImage } from './ResilientImage';

export function Footer() {
  return (
    <footer className="bg-[#0D0D0D] text-neutral-400 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <a
            href="#top"
            aria-label="Back to top — RFE Foam Equipment"
            className="inline-flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B43B] rounded-sm"
          >
            <ResilientImage
              src={BRAND_ASSETS.logoBanner}
              alt="RFE Foam Equipment — Innovative Equipment Solutions"
              fallbackTitle="RFE Foam Equipment"
              className="h-14 sm:h-16 w-auto object-contain block"
            />
          </a>
          <p className="text-xs text-neutral-400">
            Commercial Spray Foam Sales &amp; Service
            <br />
            <span className="font-mono text-neutral-300">www.rfefoamequipment.com</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-neutral-300">
          <a href="#quote-form" className="hover:text-white transition-colors whitespace-nowrap">
            Equipment Quote
          </a>
          <a href="#equipment" className="hover:text-white transition-colors whitespace-nowrap">
            Sales Lineup
          </a>
          <a href="#service" className="hover:text-white transition-colors whitespace-nowrap">
            Service &amp; Repair
          </a>
          <span className="text-neutral-500 whitespace-nowrap">
            © {new Date().getFullYear()} RFE Foam Equipment
          </span>
        </div>
      </div>
    </footer>
  );
}
