import { FormEvent, RefObject, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Wrench } from 'lucide-react';
import { SERVICE_CAPABILITIES, SERVICE_TYPE_OPTIONS } from '../data/equipment';
import {
  ServiceFormErrors,
  ServiceFormInput,
  generateReferenceCode,
  getResponseWindow,
  hasValidationErrors,
  validateServiceForm,
} from '../utils/rfeLogic';

export interface SubmittedServiceTicket {
  ticketId: string;
  name: string;
  phone: string;
  email: string;
  model: string;
  serviceType: string;
  urgency: 'standard' | 'urgent';
  issue: string;
  responseWindow: string;
}

interface ServiceRequestSectionProps {
  prefilledModel: string;
  serviceSequence: number;
  onServiceSubmitted: (ticket: SubmittedServiceTicket) => void;
  submittedTickets: SubmittedServiceTicket[];
  serviceNameInputRef: RefObject<HTMLInputElement | null>;
}

export function ServiceRequestSection({
  prefilledModel,
  serviceSequence,
  onServiceSubmitted,
  submittedTickets,
  serviceNameInputRef,
}: ServiceRequestSectionProps) {
  const [form, setForm] = useState<ServiceFormInput>({
    name: '',
    phone: '',
    email: '',
    model: prefilledModel || '',
    serviceType: SERVICE_TYPE_OPTIONS[0],
    urgency: 'standard',
    issue: '',
  });
  const [errors, setErrors] = useState<ServiceFormErrors>({});
  const [latestTicket, setLatestTicket] = useState<SubmittedServiceTicket | null>(null);

  useEffect(() => {
    if (prefilledModel) {
      setForm((prev) => ({ ...prev, model: prefilledModel }));
      setLatestTicket(null);
      setErrors((prev) => ({ ...prev, model: undefined }));
    }
  }, [prefilledModel]);

  const handleCapabilitySelect = (serviceTypeValue: string) => {
    setForm((prev) => ({ ...prev, serviceType: serviceTypeValue }));
    setLatestTicket(null);
    setErrors((prev) => ({ ...prev, serviceType: undefined }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateServiceForm(form);
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    const ticket: SubmittedServiceTicket = {
      ticketId: generateReferenceCode('RFE-S', serviceSequence),
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      model: form.model.trim(),
      serviceType: form.serviceType,
      urgency: form.urgency,
      issue: form.issue.trim(),
      responseWindow: getResponseWindow(form.urgency),
    };

    setErrors({});
    setLatestTicket(ticket);
    onServiceSubmitted(ticket);
  };

  const handleNewTicket = () => {
    setLatestTicket(null);
    setForm({
      name: '',
      phone: '',
      email: '',
      model: '',
      serviceType: SERVICE_TYPE_OPTIONS[0],
      urgency: 'standard',
      issue: '',
    });
    setErrors({});
  };

  return (
    <section id="service" className="bg-[#F6F6F7] text-[#0B0C0E] py-16 lg:py-24 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Interactive Service Capability Cards */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#D91E26]">
                Repair &amp; Field Dispatch
              </p>
              <h2 className="mt-1.5 font-display font-extrabold text-4xl sm:text-5xl tracking-tight text-[#0B0C0E] uppercase">
                Equipment Service &amp; Repair
              </h2>
              <p className="mt-2.5 text-base text-neutral-600 leading-relaxed">
                Select a service type below to pre-fill your repair ticket. Our technicians service RFE
                proportioners, air-purge guns, transfer pumps, and complete commercial spray trailers.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {SERVICE_CAPABILITIES.map((cap) => {
                const isSelected = form.serviceType === cap.serviceTypeValue;
                return (
                  <button
                    key={cap.id}
                    type="button"
                    onClick={() => handleCapabilitySelect(cap.serviceTypeValue)}
                    aria-pressed={isSelected}
                    className={`group relative w-full text-left p-5 rounded-sm border transition-all duration-200 rfe-ease cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91E26] ${
                      isSelected
                        ? 'bg-[#0B0C0E] text-white border-[#0B0C0E] -translate-y-0.5'
                        : 'bg-white text-[#0B0C0E] border-neutral-200 hover:border-[#0B0C0E] hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-display font-bold text-xl tracking-tight uppercase">
                        {cap.title}
                      </h3>
                      <span
                        className={`font-mono text-xs font-medium tabular-nums shrink-0 ${
                          isSelected ? 'text-[#E5B43B]' : 'text-[#D91E26]'
                        }`}
                      >
                        {cap.turnaround}
                      </span>
                    </div>
                    <p
                      className={`mt-1.5 text-sm leading-relaxed ${
                        isSelected ? 'text-neutral-300' : 'text-neutral-600'
                      }`}
                    >
                      {cap.description}
                    </p>
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0 left-0 right-0 h-[2px] bg-[#D91E26] origin-left transition-transform duration-200 rfe-ease ${
                        isSelected ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Session Ticket Ledger when user has submitted tickets */}
            {submittedTickets.length > 0 && (
              <div
                data-testid="submitted-tickets-list"
                className="bg-white border border-neutral-200 rounded-sm p-5"
              >
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-neutral-200">
                  <h3 className="font-display font-bold text-lg uppercase text-[#0B0C0E]">
                    Submitted Service Tickets
                  </h3>
                  <span className="font-mono text-xs tabular-nums text-neutral-600">
                    {submittedTickets.length} {submittedTickets.length === 1 ? 'ticket' : 'tickets'}
                  </span>
                </div>
                <ul className="mt-3 divide-y divide-neutral-100">
                  {submittedTickets.map((ticket) => (
                    <li key={ticket.ticketId} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                      <div className="min-w-0">
                        <p className="font-mono font-semibold text-[#0B0C0E]">{ticket.ticketId}</p>
                        <p className="text-neutral-600 truncate">
                          {ticket.model} · {ticket.serviceType}
                        </p>
                      </div>
                      <span
                        className={`font-mono font-semibold uppercase shrink-0 ${
                          ticket.urgency === 'urgent' ? 'text-[#D91E26]' : 'text-neutral-700'
                        }`}
                      >
                        {ticket.urgency === 'urgent' ? 'Urgent' : 'Standard'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Column: Service Request Form */}
          <div id="service-form" className="lg:col-span-7 scroll-mt-24">
            <div className="bg-white border border-neutral-200 rounded-sm p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-neutral-200">
                <div>
                  <h3 className="font-display font-bold text-3xl tracking-tight text-[#0B0C0E] uppercase">
                    Submit a Service Request
                  </h3>
                  <p className="mt-1 text-sm text-neutral-600">
                    Tell our technicians what machine needs attention and how fast you need to get back online.
                  </p>
                </div>
                <Wrench className="w-6 h-6 text-[#D91E26] shrink-0 mt-1" aria-hidden="true" />
              </div>

              {latestTicket ? (
                <div
                  data-testid="service-confirmation"
                  className="mt-6 space-y-5 bg-[#0B0C0E] text-white border border-neutral-800 rounded-sm p-6"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-mono text-emerald-400 uppercase tracking-wider">
                        Service Ticket Logged
                      </p>
                      <h4 className="mt-0.5 font-display font-bold text-3xl uppercase">
                        Ticket {latestTicket.ticketId}
                      </h4>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/10 text-sm">
                    <div>
                      <dt className="text-xs text-neutral-400">Equipment Model</dt>
                      <dd className="mt-0.5 font-semibold text-white">{latestTicket.model}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-neutral-400">Service Type</dt>
                      <dd className="mt-0.5 font-semibold text-[#E5B43B]">{latestTicket.serviceType}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-neutral-400">Priority Level</dt>
                      <dd className="mt-0.5 font-mono text-xs font-semibold uppercase text-white">
                        {latestTicket.urgency === 'urgent' ? 'Urgent — Rig Down' : 'Standard Shop Queue'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-neutral-400">Expected Response</dt>
                      <dd className="mt-0.5 text-xs text-neutral-200 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#E5B43B] shrink-0" aria-hidden="true" />
                        <span>{latestTicket.responseWindow}</span>
                      </dd>
                    </div>
                  </dl>

                  <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs text-neutral-300">
                      Confirmation sent for <span className="text-white font-medium">{latestTicket.email}</span>
                    </p>
                    <button
                      type="button"
                      onClick={handleNewTicket}
                      className="px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-white bg-[#D91E26] hover:bg-[#B5161D] rounded-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B43B]"
                    >
                      Submit Another Request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="service-name" className="block text-xs font-semibold text-neutral-800 mb-1.5">
                        Contact Name *
                      </label>
                      <input
                        ref={serviceNameInputRef}
                        id="service-name"
                        name="name"
                        type="text"
                        placeholder="e.g. Derek Walsh"
                        value={form.name}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, name: e.target.value }));
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'service-name-error' : undefined}
                        className={`w-full px-3.5 py-2.5 text-sm bg-[#F8F8F9] text-[#0B0C0E] placeholder:text-neutral-400 border rounded-sm transition-colors focus:outline-none focus:bg-white focus:border-[#0B0C0E] ${
                          errors.name ? 'border-[#D91E26]' : 'border-neutral-300 hover:border-neutral-400'
                        }`}
                      />
                      {errors.name && (
                        <p id="service-name-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-[#D91E26]">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.name}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="service-phone" className="block text-xs font-semibold text-neutral-800 mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        id="service-phone"
                        name="phone"
                        type="tel"
                        placeholder="(555) 309-4421"
                        value={form.phone}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, phone: e.target.value }));
                          if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'service-phone-error' : undefined}
                        className={`w-full px-3.5 py-2.5 text-sm bg-[#F8F8F9] text-[#0B0C0E] placeholder:text-neutral-400 border rounded-sm transition-colors focus:outline-none focus:bg-white focus:border-[#0B0C0E] ${
                          errors.phone ? 'border-[#D91E26]' : 'border-neutral-300 hover:border-neutral-400'
                        }`}
                      />
                      {errors.phone && (
                        <p id="service-phone-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-[#D91E26]">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.phone}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="service-email" className="block text-xs font-semibold text-neutral-800 mb-1.5">
                        Email Address *
                      </label>
                      <input
                        id="service-email"
                        name="email"
                        type="email"
                        placeholder="crew@insulationpros.com"
                        value={form.email}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, email: e.target.value }));
                          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'service-email-error' : undefined}
                        className={`w-full px-3.5 py-2.5 text-sm bg-[#F8F8F9] text-[#0B0C0E] placeholder:text-neutral-400 border rounded-sm transition-colors focus:outline-none focus:bg-white focus:border-[#0B0C0E] ${
                          errors.email ? 'border-[#D91E26]' : 'border-neutral-300 hover:border-neutral-400'
                        }`}
                      />
                      {errors.email && (
                        <p id="service-email-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-[#D91E26]">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.email}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="service-model" className="block text-xs font-semibold text-neutral-800 mb-1.5">
                        Equipment Model *
                      </label>
                      <input
                        id="service-model"
                        name="model"
                        type="text"
                        placeholder="e.g. RH500 Hydraulic Machine, Air-Purge Gun"
                        value={form.model}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, model: e.target.value }));
                          if (errors.model) setErrors((prev) => ({ ...prev, model: undefined }));
                        }}
                        aria-invalid={Boolean(errors.model)}
                        aria-describedby={errors.model ? 'service-model-error' : undefined}
                        className={`w-full px-3.5 py-2.5 text-sm bg-[#F8F8F9] text-[#0B0C0E] placeholder:text-neutral-400 border rounded-sm transition-colors focus:outline-none focus:bg-white focus:border-[#0B0C0E] ${
                          errors.model ? 'border-[#D91E26]' : 'border-neutral-300 hover:border-neutral-400'
                        }`}
                      />
                      {errors.model && (
                        <p id="service-model-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-[#D91E26]">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.model}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                    <div>
                      <label htmlFor="service-type" className="block text-xs font-semibold text-neutral-800 mb-1.5">
                        Service Type *
                      </label>
                      <select
                        id="service-type"
                        name="serviceType"
                        value={form.serviceType}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, serviceType: e.target.value }));
                          if (errors.serviceType) setErrors((prev) => ({ ...prev, serviceType: undefined }));
                        }}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F9] text-[#0B0C0E] border border-neutral-300 hover:border-neutral-400 rounded-sm transition-colors focus:outline-none focus:bg-white focus:border-[#0B0C0E]"
                      >
                        {SERVICE_TYPE_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold text-neutral-800 mb-1.5">
                        Dispatch Urgency
                      </span>
                      <div
                        role="group"
                        aria-label="Dispatch urgency"
                        className="grid grid-cols-2 gap-1 p-1 bg-neutral-200/80 rounded-sm"
                      >
                        <button
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, urgency: 'standard' }))}
                          aria-pressed={form.urgency === 'standard'}
                          className={`py-2 px-3 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0C0E] ${
                            form.urgency === 'standard'
                              ? 'bg-[#0B0C0E] text-white'
                              : 'text-neutral-700 hover:text-[#0B0C0E]'
                          }`}
                        >
                          Standard
                        </button>
                        <button
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, urgency: 'urgent' }))}
                          aria-pressed={form.urgency === 'urgent'}
                          className={`py-2 px-3 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91E26] ${
                            form.urgency === 'urgent'
                              ? 'bg-[#D91E26] text-white'
                              : 'text-neutral-700 hover:text-[#0B0C0E]'
                          }`}
                        >
                          Urgent — Rig Down
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="service-issue" className="block text-xs font-semibold text-neutral-800 mb-1.5">
                      Issue Description &amp; Symptoms *
                    </label>
                    <textarea
                      id="service-issue"
                      name="issue"
                      rows={4}
                      placeholder="Describe pressure readings, error codes, leaking seals, or maintenance needed..."
                      value={form.issue}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, issue: e.target.value }));
                        if (errors.issue) setErrors((prev) => ({ ...prev, issue: undefined }));
                      }}
                      aria-invalid={Boolean(errors.issue)}
                      aria-describedby={errors.issue ? 'service-issue-error' : undefined}
                      className={`w-full px-3.5 py-2.5 text-sm bg-[#F8F8F9] text-[#0B0C0E] placeholder:text-neutral-400 border rounded-sm transition-colors focus:outline-none focus:bg-white focus:border-[#0B0C0E] resize-none ${
                        errors.issue ? 'border-[#D91E26]' : 'border-neutral-300 hover:border-neutral-400'
                      }`}
                    />
                    {errors.issue && (
                      <p id="service-issue-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-[#D91E26]">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.issue}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                    <p className="text-xs text-neutral-600">{getResponseWindow(form.urgency)}</p>
                    <button
                      type="submit"
                      className="px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-white bg-[#0B0C0E] hover:bg-[#D91E26] active:translate-y-px transition-colors duration-150 rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D91E26]"
                    >
                      Submit Service Request
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
