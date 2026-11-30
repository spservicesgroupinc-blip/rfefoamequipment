import test from 'node:test';
import assert from 'node:assert/strict';
import { EQUIPMENT_CATALOG } from '../data/equipment';
import {
  filterEquipment,
  generateReferenceCode,
  getResponseWindow,
  hasValidationErrors,
  isValidEmail,
  isValidPhone,
  validateQuoteForm,
  validateServiceForm,
} from './rfeLogic';

test('email and phone validators accept valid formats and reject malformed input', () => {
  assert.equal(isValidEmail('contractor@foamspray.com'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidPhone('(555) 234-8910'), true);
  assert.equal(isValidPhone('12345'), false);
});

test('validateQuoteForm flags missing required inputs and accepts email or phone contact', () => {
  const emptyErrors = validateQuoteForm({
    name: '',
    contact: '',
    equipment: '',
    notes: '',
  });
  assert.equal(hasValidationErrors(emptyErrors), true);
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.contact);
  assert.ok(emptyErrors.equipment);

  const validPhoneErrors = validateQuoteForm({
    name: 'Mike Russell',
    contact: '555-842-1190',
    equipment: 'RH500 Hydraulic Proportioner',
    notes: 'Need 210ft heated hose.',
  });
  assert.equal(hasValidationErrors(validPhoneErrors), false);

  const validEmailErrors = validateQuoteForm({
    name: 'Sarah Chen',
    contact: 'sarah@apexinsulation.com',
    equipment: 'RFE Air-Purge Spray Gun',
    notes: '',
  });
  assert.equal(hasValidationErrors(validEmailErrors), false);
});

test('validateServiceForm validates all required repair fields including issue length', () => {
  const shortIssueErrors = validateServiceForm({
    name: 'Tom Baker',
    phone: '555-309-4421',
    email: 'tom@rigpros.com',
    model: 'RH500',
    serviceType: 'Emergency Breakdown Dispatch',
    urgency: 'urgent',
    issue: 'Broken',
  });
  assert.equal(hasValidationErrors(shortIssueErrors), true);
  assert.ok(shortIssueErrors.issue);

  const cleanErrors = validateServiceForm({
    name: 'Tom Baker',
    phone: '555-309-4421',
    email: 'tom@rigpros.com',
    model: 'RH500 Hydraulic Machine',
    serviceType: 'Emergency Breakdown Dispatch',
    urgency: 'urgent',
    issue: 'A-side pressure drops by 400 PSI when spraying closed-cell foam.',
  });
  assert.equal(hasValidationErrors(cleanErrors), false);
});

test('filterEquipment returns all units or only matching category', () => {
  assert.equal(filterEquipment(EQUIPMENT_CATALOG, 'all').length, 3);
  assert.equal(filterEquipment(EQUIPMENT_CATALOG, 'proportioners').length, 1);
  assert.equal(filterEquipment(EQUIPMENT_CATALOG, 'guns')[0]?.id, 'air-purge-gun');
  assert.equal(filterEquipment(EQUIPMENT_CATALOG, 'pumps')[0]?.id, 'transfer-pump');
});

test('reference code and response window helpers return deterministic values', () => {
  assert.equal(generateReferenceCode('RFE-Q', 42), 'RFE-Q-1042');
  assert.equal(generateReferenceCode('RFE-S', 7), 'RFE-S-1007');
  assert.match(getResponseWindow('urgent'), /2 business hours/i);
  assert.match(getResponseWindow('standard'), /1 business day/i);
});
