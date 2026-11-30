import { FormEvent, RefObject, useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { BRAND_ASSETS, QUOTE_EQUIPMENT_OPTIONS } from '../data/equipment';
import {
  QuoteFormErrors,
  QuoteFormInput,
  generateReferenceCode,
  hasValidationErrors,
  validateQuoteForm,
} from '../utils/rfeLogic';
import { ResilientImage } from './ResilientImage';

export interface SubmittedQuote {
  referenceId: string;
  name: string;
  contact: string;
  equipment: string;
  notes: string;
}

interface HeroSectionProps {
  selectedEquipment: string;
  selectionNotice: string | null;
  onInspectRh500: () => void;
  onQuoteSubmitted: (quote: SubmittedQuote) => void;
  quoteSequence: number;
  nameInputRef: RefObject<HTMLInputElement | null>;
}

const DURABILITY_METRICS = [
  {
    value: '3,000 PSI',
    label: 'Continuous hydraulic operating pressure',
  },
  {
    value: '24-Hour',
    label: 'OEM parts shipping & shop bench triage',
  },
  {
    value: '100%',
    label: 'Full-load wet-tested before delivery',
  },
];

export function HeroSection({
  selectedEquipment,
  selectionNotice,
  onInspectRh500,
  onQuoteSubmitted,
  quoteSequence,
  nameInputRef,
}: HeroSectionProps) {
  const [form, setForm] = useState<QuoteFormInput>({
    name: '',
    contact: '',
    equipment: selectedEquipment || QUOTE_EQUIPMENT_OPTIONS[0],
    notes: '',
  });
  const [errors, setErrors] = useState<QuoteFormErrors>({});
  const [submittedQuote, setSubmittedQuote] = useState<SubmittedQuote | null>(null);

  useEffect(() => {
    if (selectedEquipment) {
      setForm((prev) => ({ ...prev, equipment: selectedEquipment }));
      setSubmittedQuote(null);
      setErrors((prev) => ({ ...prev, equipment: undefined }));
    }
  }, [selectedEquipment]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateQuoteForm(form);
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    const created: SubmittedQuote = {
      referenceId: generateReferenceCode('RFE-Q', quoteSequence),
      name: form.name.trim(),
      contact: form.contact.trim(),
      equipment: form.equipment.trim(),
      notes: form.notes.trim(),
    };

    setErrors({});
    setSubmittedQuote(created);
    onQuoteSubmitted(created);
  };

  const handleReset = () => {
    setSubmittedQuote(null);
    setForm({
      name: '',
      contact: '',
      equipment: selectedEquipment || QUOTE_EQUIPMENT_OPTIONS[0],
      notes: '',
    });
    setErrors({});
  };

  return (
    <section
      id="top"
      className="relative bg-[#0B0C0E] text-white border-b border-white/10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Industrial Durability Headline + Interactive RH500 Showcase */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <p className="text-sm font-medium text-[#E5B43B] tracking-wide">
                RFE Foam Equipment · Commercial Sales &amp; Field Service
              </p>

              <h1 className="font-display font-extrabold text-[clamp(2.35rem,5vw,4.3rem)] leading-[0.98] tracking-tight text-white uppercase">
                Built for the Jobsite.
                <br />
                Engineered to Never Quit.
              </h1>

              <p className="text-base sm:text-lg text-neutral-300 max-w-2xl leading-relaxed">
                Heavy-duty hydraulic proportioners, billet air-purge spray guns, and corrosion-proof transfer
                pumps backed by direct OEM parts and rapid technician repair.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href="#equipment"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 rounded-sm transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B43B]"
                >
                  Explore Equipment
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="#service"
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-neutral-300 hover:text-white transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B43B] rounded-sm"
                >
                  Book Rig Service
                </a>
              </div>
            </div>

            {/* Interactive Hoverable Hero Machine Showcase */}
            <div className="space-y-4">
              <button
                type="button"
                onClick={onInspectRh500}
                className="group relative w-full text-left overflow-hidden rounded-sm border border-white/15 bg-[#121417] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B43B]"
                aria-label="Inspect RH500 Hydraulic Machine specifications"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 items-stretch">
                  <div className="sm:col-span-5 relative h-64 sm:h-auto sm:min-h-[240px] overflow-hidden bg-[#0E0B08] flex items-center justify-center">
                    <ResilientImage
                      src={BRAND_ASSETS.rh500Hero}
                      alt="RFE RH500 Hydraulic Machine proportioner on heavy-duty pallet in industrial workshop"
                      fallbackTitle="RH500 Hydraulic Machine"
                      className="w-full h-full object-contain object-center transition-transform duration-300 rfe-ease group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rfe-card-sheen"
                    />
                  </div>
                  <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-between bg-[#14161A] group-hover:bg-[#191C22] transition-colors duration-200">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#E5B43B]">
                        <span>FLAGSHIP PROPORTIONER</span>
                        <span className="tabular-nums text-neutral-400 group-hover:text-white transition-colors">
                          RH500-HYD
                        </span>
                      </div>
                      <h2 className="mt-1.5 font-display font-bold text-2xl sm:text-3xl tracking-tight text-white uppercase">
                        RH500 Hydraulic Machine
                      </h2>
                      <p className="mt-2 text-sm text-neutral-300 leading-relaxed">
                        Digital touchscreen control head, dual mechanical gauges, and high-output horizontal
                        cylinders built for all-day commercial insulation runs.
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-medium">
                      <span className="font-mono tabular-nums text-neutral-300">
                        45 lb/min · 3,000 PSI · 310 ft Hose
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#E5B43B] group-hover:translate-x-1 transition-transform duration-200 whitespace-nowrap">
                        View Specs
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="block h-[3px] w-full bg-[#D91E26] origin-left scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100 transition-transform duration-200 rfe-ease"
                />
              </button>

              {/* 3 Hover-Responsive Durability Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {DURABILITY_METRICS.map((metric) => (
                  <div
                    key={metric.value}
                    className="group relative bg-[#14161A] border border-white/10 hover:border-white/25 rounded-sm p-4 transition-transform duration-200 rfe-ease hover:-translate-y-0.5"
                  >
                    <p className="font-mono font-semibold text-xl tabular-nums text-white group-hover:text-[#E5B43B] transition-colors duration-150">
                      {metric.value}
                    </p>
                    <p className="mt-1 text-xs text-neutral-300 leading-snug">{metric.label}</p>
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#D91E26] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200 rfe-ease"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Prominent Quote Request Form */}
          <div id="quote-form" className="lg:col-span-5 flex flex-col scroll-mt-24">
            <div className="h-full bg-[#14161A] border border-white/15 rounded-sm p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <h2 className="font-display font-bold text-3xl tracking-tight text-white uppercase">
                      Request an Equipment Quote
                    </h2>
                    <p className="mt-1 text-sm text-neutral-300">
                      Direct factory pricing on proportioners, guns, transfer pumps, and complete rigs.
                    </p>
                  </div>
                  <ShieldCheck className="w-6 h-6 text-[#E5B43B] shrink-0 mt-1" aria-hidden="true" />
                </div>

                {selectionNotice && !submittedQuote && (
                  <div
                    role="status"
                    className="mt-4 px-3.5 py-2.5 bg-[#D91E26]/15 border border-[#D91E26]/40 rounded-sm text-xs text-white"
                  >
                    {selectionNotice}
                  </div>
                )}

                {submittedQuote ? (
                  <div
                    data-testid="quote-confirmation"
                    className="mt-6 space-y-5 bg-[#0F1115] border border-emerald-500/40 rounded-sm p-5"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-mono text-emerald-400 uppercase tracking-wider">
                          Quote Request Received
                        </p>
                        <h3 className="mt-0.5 font-display font-bold text-2xl text-white uppercase">
                          Reference {submittedQuote.referenceId}
                        </h3>
                      </div>
                    </div>

                    <dl className="space-y-2.5 text-sm border-t border-white/10 pt-4">
                      <div className="flex justify-between gap-4">
                        <dt className="text-neutral-400">Contact</dt>
                        <dd className="text-white font-medium text-right">{submittedQuote.name}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-neutral-400">Reply To</dt>
                        <dd className="text-white font-mono text-xs text-right">{submittedQuote.contact}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-neutral-400">Equipment</dt>
                        <dd className="text-[#E5B43B] font-medium text-right">{submittedQuote.equipment}</dd>
                      </div>
                    </dl>

                    <p className="text-xs text-neutral-300 leading-relaxed">
                      An RFE equipment specialist will prepare itemized pricing and availability within 1
                      business day.
                    </p>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 rounded-sm transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B43B]"
                    >
                      Request Another Quote
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                    <div>
                      <label htmlFor="quote-name" className="block text-xs font-semibold text-neutral-200 mb-1.5">
                        Full Name or Company *
                      </label>
                      <input
                        ref={nameInputRef}
                        id="quote-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder="e.g. Jordan Miller — Apex Insulation"
                        value={form.name}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, name: e.target.value }));
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'quote-name-error' : undefined}
                        className={`w-full px-3.5 py-2.5 text-sm bg-[#0B0C0E] text-white placeholder:text-neutral-500 border rounded-sm transition-colors focus:outline-none focus:border-[#E5B43B] ${
                          errors.name ? 'border-[#D91E26]' : 'border-white/15 hover:border-white/30'
                        }`}
                      />
                      {errors.name && (
                        <p id="quote-name-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.name}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="quote-contact" className="block text-xs font-semibold text-neutral-200 mb-1.5">
                        Phone Number or Email *
                      </label>
                      <input
                        id="quote-contact"
                        name="contact"
                        type="text"
                        placeholder="(555) 234-8910 or name@company.com"
                        value={form.contact}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, contact: e.target.value }));
                          if (errors.contact) setErrors((prev) => ({ ...prev, contact: undefined }));
                        }}
                        aria-invalid={Boolean(errors.contact)}
                        aria-describedby={errors.contact ? 'quote-contact-error' : undefined}
                        className={`w-full px-3.5 py-2.5 text-sm bg-[#0B0C0E] text-white placeholder:text-neutral-500 border rounded-sm transition-colors focus:outline-none focus:border-[#E5B43B] ${
                          errors.contact ? 'border-[#D91E26]' : 'border-white/15 hover:border-white/30'
                        }`}
                      />
                      {errors.contact && (
                        <p id="quote-contact-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.contact}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="quote-equipment" className="block text-xs font-semibold text-neutral-200 mb-1.5">
                        Equipment Needed *
                      </label>
                      <select
                        id="quote-equipment"
                        name="equipment"
                        value={form.equipment}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, equipment: e.target.value }));
                          if (errors.equipment) setErrors((prev) => ({ ...prev, equipment: undefined }));
                        }}
                        aria-invalid={Boolean(errors.equipment)}
                        className={`w-full px-3.5 py-2.5 text-sm bg-[#0B0C0E] text-white border rounded-sm transition-colors focus:outline-none focus:border-[#E5B43B] ${
                          errors.equipment ? 'border-[#D91E26]' : 'border-white/15 hover:border-white/30'
                        }`}
                      >
                        {QUOTE_EQUIPMENT_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      {errors.equipment && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.equipment}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="quote-notes" className="block text-xs font-semibold text-neutral-200 mb-1.5">
                        Hose Length, Voltage, or Project Notes (Optional)
                      </label>
                      <textarea
                        id="quote-notes"
                        name="notes"
                        rows={3}
                        placeholder="e.g. 230V 3-phase trailer build, 210 ft heated hose, two transfer pumps..."
                        value={form.notes}
                        onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#0B0C0E] text-white placeholder:text-neutral-500 border border-white/15 hover:border-white/30 rounded-sm transition-colors focus:outline-none focus:border-[#E5B43B] resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 px-6 text-sm font-bold tracking-wide uppercase text-white bg-[#D91E26] hover:bg-[#B5161D] active:translate-y-px transition-colors duration-150 rounded-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#14161A] focus-visible:ring-[#E5B43B]"
                    >
                      Get Fast Quote
                    </button>
                  </form>
                )}
              </div>

              <p className="mt-5 pt-4 border-t border-white/10 text-xs text-neutral-400">
                No distributor markups · Direct equipment sales &amp; commercial financing options available.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
