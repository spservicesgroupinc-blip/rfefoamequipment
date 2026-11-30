import { useLayoutEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowUpRight, CalendarClock, Gauge, Siren, Wrench } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SERVICE_CAPABILITIES, SERVICE_TYPE_OPTIONS } from '../data/equipment';
import { generateReferenceCode, getResponseWindow, hasValidationErrors, validateServiceForm } from '../utils/rfeLogic';
import type { ServiceFormErrors, ServiceFormInput } from '../utils/rfeLogic';
import { focusInvalidRequestField, focusRequestElement, RequestField, RequestPanel, RequestSummary } from './RequestFields';
import type { RequestDraft } from './RequestFields';

interface PreparedServiceTicket {
  ticketId: string;
  model: string;
  serviceType: string;
  urgency: ServiceFormInput['urgency'];
}

interface ServiceRequestSectionProps {
  selection: { model: string } | null;
}

const emptyService: ServiceFormInput = {
  name: '',
  phone: '',
  email: '',
  model: '',
  serviceType: SERVICE_TYPE_OPTIONS[0],
  urgency: 'standard',
  issue: '',
};

const capabilityIcons: Record<string, LucideIcon> = {
  emergency: Siren,
  proportioner: Gauge,
  rebuild: Wrench,
  preventive: CalendarClock,
};

const urgencyOptions = [
  { value: 'standard', label: 'Standard' },
  { value: 'urgent', label: 'Urgent · Rig down' },
] as const;

export function ServiceRequestSection({ selection }: ServiceRequestSectionProps) {
  const [draft, setDraft] = useState<RequestDraft<ServiceFormInput>>({ form: emptyService, reference: null, isPrepared: false });
  const [errors, setErrors] = useState<ServiceFormErrors>({});
  const [preparedTickets, setPreparedTickets] = useState<PreparedServiceTicket[]>([]);
  const { form, reference, isPrepared } = draft;

  useLayoutEffect(() => {
    if (!selection) return;
    setDraft((current) => ({
      form: { ...(current.isPrepared ? emptyService : current.form), model: selection.model },
      reference: current.isPrepared ? null : current.reference,
      isPrepared: false,
    }));
    setErrors((current) => ({ ...current, model: undefined }));
    return focusRequestElement('service-name', 'service-form');
  }, [selection]);

  function updateField<Field extends keyof ServiceFormInput>(field: Field, value: ServiceFormInput[Field]) {
    setDraft((current) => ({ ...current, form: { ...current.form, [field]: value } }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function selectCapability(serviceType: string) {
    setDraft((current) => ({
      form: { ...(current.isPrepared ? emptyService : current.form), serviceType },
      reference: current.isPrepared ? null : current.reference,
      isPrepared: false,
    }));
    setErrors((current) => ({ ...current, serviceType: undefined }));
    focusRequestElement('service-name', 'service-form');
  }

  function prepareService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateServiceForm(form);
    setErrors(nextErrors);
    if (hasValidationErrors(nextErrors)) {
      focusInvalidRequestField(event.currentTarget);
      return;
    }

    const updatedForm = {
      ...form,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      model: form.model.trim(),
      issue: form.issue.trim(),
    };
    const ticketId = reference ?? generateReferenceCode('RFE-S', preparedTickets.length + 1);
    const ticket = { ticketId, model: updatedForm.model, serviceType: updatedForm.serviceType, urgency: updatedForm.urgency };
    setPreparedTickets((current) => [ticket, ...current.filter((entry) => entry.ticketId !== ticketId)]);
    setDraft({ form: updatedForm, reference: ticketId, isPrepared: true });
    focusRequestElement('service-summary-title');
  }

  function editService() {
    setDraft((current) => ({ ...current, isPrepared: false }));
    focusRequestElement('service-name', 'service-form');
  }

  function resetService() {
    setDraft({ form: emptyService, reference: null, isPrepared: false });
    setErrors({});
    focusRequestElement('service-name', 'service-form');
  }

  return (
    <section id="service" className="service-request-section section-space" aria-labelledby="service-section-title">
      <div className="page-shell request-layout">
        <div className="request-intro">
          <p className="section-kicker">Service &amp; repair</p>
          <h2 id="service-section-title" className="section-title">Get back to work.</h2>
          <p className="section-intro">
            If your rig is down or due for maintenance, tell us what you run and what you’re seeing.
            We handle diagnostics, calibration, and gun and pump rebuilds.
          </p>

          <div className="service-options" role="group" aria-label="Service categories">
            {SERVICE_CAPABILITIES.map((capability) => {
              const Icon = capabilityIcons[capability.id] ?? Wrench;
              return (
                <button key={capability.id} type="button" className="service-option" aria-controls="service-form"
                  aria-pressed={form.serviceType === capability.serviceTypeValue}
                  onClick={() => selectCapability(capability.serviceTypeValue)}>
                  <span className="service-option-icon"><Icon size={19} strokeWidth={1.7} aria-hidden="true" /></span>
                  <span className="service-option-content">
                    <strong>{capability.title}</strong>
                    <span className="service-option-description">{capability.description}</span>
                    <span className="service-option-time">{capability.turnaround}</span>
                  </span>
                  <ArrowUpRight size={17} className="service-option-arrow" aria-hidden="true" />
                </button>
              );
            })}
          </div>

          {preparedTickets.length > 0 && (
            <div className="service-history" data-testid="submitted-tickets-list">
              <h3>Requests prepared this session</h3>
              <ul>
                {preparedTickets.map((ticket) => (
                  <li key={ticket.ticketId}>
                    <div>
                      <strong>{ticket.ticketId}</strong>
                      <p>{ticket.model} · {ticket.serviceType}</p>
                    </div>
                    <span>{ticket.urgency === 'urgent' ? 'Urgent' : 'Standard'}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <RequestPanel id="service-form" title="Service request" icon={Wrench}>
          {isPrepared && reference ? (
            <RequestSummary kind="service" reference={reference} onEdit={editService} onReset={resetService}
              details={[
                ['Contact name', form.name],
                ['Phone', form.phone],
                ['Email', form.email],
                ['Equipment model', form.model],
                ['Service type', form.serviceType],
                ['Priority', form.urgency === 'urgent' ? 'Urgent · Rig down' : 'Standard'],
                ['Issue description', form.issue],
              ]}
            />
          ) : (
            <form onSubmit={prepareService} aria-labelledby="service-form-title" noValidate className="request-form">
              <RequestField id="service-name" label="Contact name" error={errors.name}>
                {(attributes) => (
                  <input {...attributes} name="name" autoComplete="name" value={form.name}
                    onChange={(event) => updateField('name', event.target.value)} />
                )}
              </RequestField>
              <RequestField id="service-phone" label="Phone number" error={errors.phone}>
                {(attributes) => (
                  <input {...attributes} name="phone" type="tel" autoComplete="tel" value={form.phone}
                    onChange={(event) => updateField('phone', event.target.value)} />
                )}
              </RequestField>
              <RequestField id="service-email" label="Email address" error={errors.email}>
                {(attributes) => (
                  <input {...attributes} name="email" type="email" autoComplete="email" value={form.email}
                    onChange={(event) => updateField('email', event.target.value)} />
                )}
              </RequestField>
              <RequestField id="service-model" label="Equipment model" error={errors.model}>
                {(attributes) => (
                  <input {...attributes} name="model" value={form.model}
                    placeholder="e.g. RH500"
                    onChange={(event) => updateField('model', event.target.value)} />
                )}
              </RequestField>
              <RequestField id="service-type" label="Service type" error={errors.serviceType} wide>
                {(attributes) => (
                  <select {...attributes} name="serviceType" value={form.serviceType}
                    onChange={(event) => updateField('serviceType', event.target.value)}>
                    {SERVICE_TYPE_OPTIONS.map((option) => <option key={option}>{option}</option>)}
                  </select>
                )}
              </RequestField>
              <fieldset className="request-urgency" aria-describedby="service-response-window">
                <legend>Dispatch urgency</legend>
                <div className="request-urgency-options">
                  {urgencyOptions.map((option) => (
                    <label key={option.value}>
                      <input type="radio" name="urgency" value={option.value} checked={form.urgency === option.value}
                        onChange={() => updateField('urgency', option.value)} />
                      {option.label}
                    </label>
                  ))}
                </div>
                <p id="service-response-window" aria-live="polite">
                  After contacting RFE, expect a {getResponseWindow(form.urgency).toLowerCase()}.
                </p>
              </fieldset>
              <RequestField id="service-issue" label="Issue description" error={errors.issue} wide>
                {(attributes) => (
                  <textarea {...attributes} name="issue" rows={4} value={form.issue}
                    placeholder="Include error codes, leaks, or maintenance needed"
                    onChange={(event) => updateField('issue', event.target.value)} />
                )}
              </RequestField>
              <div className="request-form-actions">
                <button className="button button--primary" type="submit">
                  Prepare service request <ArrowUpRight size={17} aria-hidden="true" />
                </button>
                <p>Creates a summary you can copy and share with RFE.</p>
              </div>
            </form>
          )}
        </RequestPanel>
      </div>
    </section>
  );
}
