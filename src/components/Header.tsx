import { BRAND_ASSETS } from '../data/equipment';
import { ResilientImage } from './ResilientImage';

interface HeaderProps {
  onQuoteClick: () => void;
}

export function Header({ onQuoteClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#0D0D0D]/95 backdrop-blur-sm border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Official RFE Foam Equipment Logo */}
        <a
          href="#top"
          aria-label="RFE Foam Equipment home"
          className="inline-flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B43B] rounded-sm"
        >
          <ResilientImage
            src={BRAND_ASSETS.logoBanner}
            alt="RFE Foam Equipment — Innovative Equipment Solutions"
            fallbackTitle="RFE Foam Equipment"
            className="h-11 sm:h-14 w-auto object-contain block"
          />
        </a>

        {/* Zone 2: Simple Single-Line Navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-8 text-sm font-medium text-neutral-300">
          <a
            href="#equipment"
            className="relative py-1 whitespace-nowrap shrink-0 hover:text-white transition-colors duration-150 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:bg-[#D91E26] after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B43B] rounded-sm"
          >
            Equipment
          </a>
          <a
            href="#durability"
            className="relative py-1 whitespace-nowrap shrink-0 hover:text-white transition-colors duration-150 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:bg-[#D91E26] after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B43B] rounded-sm"
          >
            Durability
          </a>
          <a
            href="#service"
            className="relative py-1 whitespace-nowrap shrink-0 hover:text-white transition-colors duration-150 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:bg-[#D91E26] after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B43B] rounded-sm"
          >
            Service
          </a>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onQuoteClick}
            className="px-3.5 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#D91E26] hover:bg-[#B5161D] active:translate-y-px transition-colors duration-150 rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0C0E] focus-visible:ring-[#E5B43B]"
          >
            Request Quote
          </button>
        </div>
      </div>
    </header>
  );
}
