import { useEffect } from 'react';
import { ArrowUpRight, Check, Wrench, X } from 'lucide-react';
import { EquipmentItem } from '../data/equipment';
import { ResilientImage } from './ResilientImage';

interface EquipmentSpecModalProps {
  item: EquipmentItem | null;
  onClose: () => void;
  onQuoteItem: (item: EquipmentItem) => void;
  onServiceItem: (item: EquipmentItem) => void;
}

export function EquipmentSpecModal({
  item,
  onClose,
  onQuoteItem,
  onServiceItem,
}: EquipmentSpecModalProps) {
  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="spec-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#14161A] text-white border border-white/15 rounded-sm shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-white/10">
          <div>
            <p className="text-xs font-mono text-[#E5B43B] tracking-wider uppercase">
              {item.categoryLabel} · {item.modelCode}
            </p>
            <h3
              id="spec-modal-title"
              className="mt-1 font-display font-extrabold text-3xl tracking-tight text-white uppercase"
            >
              {item.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close specifications"
            className="p-2 text-neutral-400 hover:text-white hover:bg-white/10 rounded-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B43B]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className={`md:col-span-5 ${item.stageBgClass} flex items-center justify-center min-h-[260px]`}>
            <ResilientImage
              src={item.image}
              alt={item.imageAlt}
              fallbackTitle={item.name}
              className={`w-full h-full max-h-96 ${item.imageFitClass}`}
            />
          </div>

          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">{item.summary}</p>

              {/* Spec Table */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                {item.specs.map((spec) => (
                  <div key={spec.label} className="bg-[#0B0C0E] border border-white/10 rounded-sm p-3.5">
                    <span className="block text-xs text-neutral-400">{spec.label}</span>
                    <span className="mt-1 block font-mono text-sm font-semibold tabular-nums text-white">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Engineering Highlights */}
              <div>
                <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#E5B43B] mb-3">
                  Field Durability Features
                </h4>
                <ul className="space-y-2 text-sm text-neutral-200">
                  {item.durabilityPoints.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#D91E26] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-5 border-t border-white/10 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onQuoteItem(item)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold uppercase tracking-wide text-white bg-[#D91E26] hover:bg-[#B5161D] transition-colors rounded-sm whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B43B]"
              >
                Quote This Machine
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onServiceItem(item)}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 transition-colors rounded-sm whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B43B]"
              >
                <Wrench className="w-4 h-4" aria-hidden="true" />
                Book Service
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
