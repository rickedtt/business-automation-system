import { createLead, Lead, LeadStatus } from './automation';

function seededLead(
  input: Parameters<typeof createLead>[0],
  createdAt: string,
  status: LeadStatus,
  overrides: Partial<Lead> = {},
) {
  const lead = createLead(input, new Date(createdAt));
  return { ...lead, status, ...overrides };
}

export const seedLeads: Lead[] = [
  seededLead({ name: 'Jordan Chen', email: 'jordan.chen@example.test', phone: '(512) 555-0142', contactPreference: 'Email', service: 'Drywall repair', details: 'Two palm-sized holes in the guest room wall need patching and paint matching.', urgency: 'Within 1–2 weeks', zip: '78704' }, '2026-08-30T13:22:00.000Z', 'New'),
  seededLead({ name: 'Alex Rivera', email: 'alex.rivera@example.test', phone: '(512) 555-0188', contactPreference: 'Phone', service: 'Door & trim repair', details: 'The back door drags on the threshold and the lower trim is starting to split.', urgency: 'This week', zip: '78745' }, '2026-08-29T16:10:00.000Z', 'Contacted', { estimatedValue: 425 }),
  seededLead({ name: 'Priya Shah', email: 'priya.shah@example.test', phone: '(512) 555-0116', contactPreference: 'Email', service: 'Fixture installation', details: 'Replace two dining room pendant lights with fixtures already purchased.', urgency: 'Flexible', zip: '78703' }, '2026-08-28T18:45:00.000Z', 'Estimate sent', { estimatedValue: 340 }),
  seededLead({ name: 'Marcus Green', email: 'marcus.green@example.test', phone: '(512) 555-0171', contactPreference: 'Phone', service: 'Furniture assembly', details: 'Assemble two wardrobes and anchor both safely to the bedroom wall.', urgency: 'Within 1–2 weeks', zip: '78751' }, '2026-08-27T15:30:00.000Z', 'Booked', { estimatedValue: 280, followUpDone: true }),
  seededLead({ name: 'Dana Brooks', email: 'dana.brooks@example.test', phone: '(512) 555-0139', contactPreference: 'Email', service: 'General home repair', details: 'A few small punch-list items including a loose railing and cabinet hinge.', urgency: 'Flexible', zip: '78702' }, '2026-08-25T14:05:00.000Z', 'Closed', { estimatedValue: 520, followUpDone: true }),
];
