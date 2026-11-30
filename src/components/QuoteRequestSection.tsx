import { useLayoutEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowUpRight, FileText } from 'lucide-react';
import { QUOTE_EQUIPMENT_OPTIONS } from '../data/equipment';
import { generateReferenceCode, hasValidationErrors, validateQuoteForm } from '../utils/rfeLogic';
import type { QuoteFormErrors, QuoteFormInput } from '../utils/rfeLogic';
import { focusInvalidRequestField, focusRequestElement, RequestField, RequestPanel, RequestSummary } from './RequestFields';
import type { RequestDraft } from './RequestFields';

interface QuoteRequestSectionProps {
  selection: { option: string } | null;
}

const emptyQuote: QuoteFormInput = {
  name: '',
  contact: '',
  equipment: QUOTE_EQUIPMENT_OPTIONS[0],
  notes: '',
};

export function QuoteRequestSection({ selection }: QuoteRequestSectionProps) {
  const [draft, setDraft] = useState<RequestDraft<QuoteFormInput>>({ form: emptyQuote, reference: null, isPrepared: false });
  const [errors, setErrors] = useState<QuoteFormErrors>({});
  const [nextSequence, setNextSequence] = useState(1);
  const { form, reference, isPrepared } = draft;

  useLayoutEffect(() => {
    if (!selection) return;
    setDraft((current) => ({
      form: { ...(current.isPrepared ? emptyQuote : current.form), equipment: selection.option },
      reference: current.isPrepared ? null : current.reference,
      isPrepared: false,
    }));
    setErrors((current) => ({ ...current, equipment: undefined }));
    return focusRequestElement('quote-name', 'quote-form');
  }, [selection]);

  function updateField(field: keyof QuoteFormInput, value: string) {
    setDraft((current) => ({ ...current, form: { ...current.form, [field]: value } }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function prepareQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateQuoteForm(form);
    setErrors(nextErrors);
    if (hasValidationErrors(nextErrors)) {
      focusInvalidRequestField(event.currentTarget);
      return;
    }

    setDraft({
      form: { name: form.name.trim(), contact: form.contact.trim(), equipment: form.equipment, notes: form.notes.trim() },
      reference: reference ?? generateReferenceCode('RFE-Q', nextSequence),
      isPrepared: true,
    });
    if (!reference) setNextSequence((current) => current + 1);
    focusRequestElement('quote-summary-title');
  }

  function editQuote() {
    setDraft((current) => ({ ...current, isPrepared: false }));
    focusRequestElement('quote-name', 'quote-form');
  }

  function resetQuote() {
    setDraft({ form: { ...emptyQuote, equipment: selection?.option ?? emptyQuote.equipment }, reference: null, isPrepared: false });
    setErrors({});
    focusRequestElement('quote-name', 'quote-form');
  }

  const quoteDetails: [string, string][] = [
    ['Name or company', form.name],
    ['Phone or email', form.contact],
    ['Equipment', form.equipment],
  ];
  if (form.notes) quoteDetails.push(['Project details', form.notes]);

  return (
    <section className="quote-request-section section-space" aria-labelledby="quote-section-title">
      <div className="page-shell request-layout">
        <div className="request-intro">
          <p className="section-kicker">Direct equipment sales</p>
          <h2 id="quote-section-title" className="section-title">Price your next setup.</h2>
          <p className="section-intro">
            Replacing a gun or adding a second rig? Tell us what your crew runs and what you need next.
            Include hose length and voltage if you know them.
          </p>
          <p className="quote-sales-note">Commercial financing is available.</p>
        </div>

        <RequestPanel id="quote-form" title="Request a quote" icon={FileText}>
          {isPrepared && reference ? (
            <RequestSummary kind="quote" reference={reference} details={quoteDetails} onEdit={editQuote} onReset={resetQuote} />
          ) : (
            <form onSubmit={prepareQuote} aria-labelledby="quote-form-title" noValidate className="request-form">
              <RequestField id="quote-name" label="Name or company" error={errors.name}>
                {(attributes) => (
                  <input {...attributes} name="name" autoComplete="name" value={form.name}
                    onChange={(event) => updateField('name', event.target.value)} />
                )}
              </RequestField>
              <RequestField id="quote-contact" label="Phone or email" error={errors.contact}>
                {(attributes) => (
                  <input {...attributes} name="contact" value={form.contact}
                    onChange={(event) => updateField('contact', event.target.value)} />
                )}
              </RequestField>
              <RequestField id="quote-equipment" label="Equipment needed" error={errors.equipment} wide>
                {(attributes) => (
                  <select {...attributes} name="equipment" value={form.equipment}
                    onChange={(event) => updateField('equipment', event.target.value)}>
                    {QUOTE_EQUIPMENT_OPTIONS.map((option) => <option key={option}>{option}</option>)}
                  </select>
                )}
              </RequestField>
              <RequestField id="quote-notes" label="Project details" optional wide>
                {(attributes) => (
                  <textarea {...attributes} name="notes" rows={3} value={form.notes}
                    placeholder="Hose length, voltage, or rig details"
                    onChange={(event) => updateField('notes', event.target.value)} />
                )}
              </RequestField>
              <div className="request-form-actions">
                <button className="button button--primary" type="submit">
                  Prepare quote request <ArrowUpRight size={17} aria-hidden="true" />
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
