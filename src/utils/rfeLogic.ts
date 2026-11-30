import { EQUIPMENT_CATALOG, EquipmentCategory, EquipmentItem } from '../data/equipment';

export interface QuoteFormInput {
  name: string;
  contact: string;
  equipment: string;
  notes: string;
}

export interface QuoteFormErrors {
  name?: string;
  contact?: string;
  equipment?: string;
}

export interface ServiceFormInput {
  name: string;
  phone: string;
  email: string;
  model: string;
  serviceType: string;
  urgency: 'standard' | 'urgent';
  issue: string;
}

export interface ServiceFormErrors {
  name?: string;
  phone?: string;
  email?: string;
  model?: string;
  serviceType?: string;
  issue?: string;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function validateQuoteForm(input: QuoteFormInput): QuoteFormErrors {
  const errors: QuoteFormErrors = {};
  const trimmedName = input.name.trim();
  const trimmedContact = input.contact.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Enter your name or company contact.';
  }

  if (!trimmedContact) {
    errors.contact = 'Enter a phone number or email address.';
  } else if (!isValidEmail(trimmedContact) && !isValidPhone(trimmedContact)) {
    errors.contact = 'Enter a valid email address or 10-digit phone number.';
  }

  if (!input.equipment.trim()) {
    errors.equipment = 'Select the equipment you need quoted.';
  }

  return errors;
}

export function validateServiceForm(input: ServiceFormInput): ServiceFormErrors {
  const errors: ServiceFormErrors = {};

  if (input.name.trim().length < 2) {
    errors.name = 'Enter your contact name.';
  }

  if (!isValidPhone(input.phone)) {
    errors.phone = 'Enter a valid 10-digit phone number.';
  }

  if (!isValidEmail(input.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (input.model.trim().length < 2) {
    errors.model = 'Specify your machine or gun model.';
  }

  if (!input.serviceType.trim()) {
    errors.serviceType = 'Select a service category.';
  }

  if (input.issue.trim().length < 10) {
    errors.issue = 'Describe the issue or maintenance needed (at least 10 characters).';
  }

  return errors;
}

export function hasValidationErrors(errors: QuoteFormErrors | ServiceFormErrors): boolean {
  return Object.values(errors).some(Boolean);
}

export function filterEquipment(
  items: EquipmentItem[],
  category: EquipmentCategory
): EquipmentItem[] {
  if (category === 'all') {
    return items;
  }
  return items.filter((item) => item.category === category);
}

export function getResponseWindow(urgency: 'standard' | 'urgent'): string {
  return urgency === 'urgent'
    ? 'Priority tech callback within 2 business hours'
    : 'Service coordinator response within 1 business day';
}

export function generateReferenceCode(prefix: 'RFE-Q' | 'RFE-S', sequence: number): string {
  const padded = String(1000 + (sequence % 9000)).padStart(4, '0');
  return `${prefix}-${padded}`;
}

export function getEquipmentById(id: string): EquipmentItem | undefined {
  return EQUIPMENT_CATALOG.find((item) => item.id === id);
}
