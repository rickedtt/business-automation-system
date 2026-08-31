import { describe, expect, it } from 'vitest';
import { completeFollowUp, createLead, nextBusinessFollowUp, updateLeadStatus, validateRequest } from './automation';

const valid = { name: 'Taylor Morgan', email: 'taylor@example.test', phone: '(512) 555-0123', contactPreference: 'Email' as const, service: 'Drywall repair', details: 'A medium hole needs patching in the hallway.', urgency: 'This week', zip: '78704' };

describe('request validation', () => {
  it('accepts a complete service request', () => expect(validateRequest(valid)).toEqual({}));
  it('reports unsafe or incomplete contact fields', () => {
    const errors = validateRequest({ ...valid, email: 'bad', phone: '555', zip: '90210', details: 'short' });
    expect(errors).toMatchObject({ email: expect.any(String), phone: expect.any(String), zip: expect.any(String), details: expect.any(String) });
  });
});

describe('automation workflow', () => {
  it('moves a Friday follow-up to Monday morning', () => {
    const followUp = nextBusinessFollowUp(new Date('2026-08-28T15:30:00-05:00'));
    expect(followUp.getDay()).toBe(1);
    expect(followUp.getHours()).toBe(9);
  });
  it('creates all five workflow audit events and safe previews', () => {
    const lead = createLead(valid, new Date('2026-08-30T14:00:00-05:00'));
    expect(lead.status).toBe('New');
    expect(lead.audit).toHaveLength(5);
    expect(lead.ownerPreview).toContain('Taylor Morgan');
    expect(lead.customerPreview).toContain('nothing has been booked yet');
    expect(lead.audit.filter((item) => item.type === 'preview')).toHaveLength(2);
  });
  it('records owner status and follow-up actions', () => {
    const lead = createLead(valid, new Date('2026-08-30T14:00:00-05:00'));
    const contacted = updateLeadStatus(lead, 'Contacted', new Date('2026-08-30T15:00:00-05:00'));
    const completed = completeFollowUp(contacted, new Date('2026-08-30T16:00:00-05:00'));
    expect(completed.status).toBe('Contacted');
    expect(completed.followUpDone).toBe(true);
    expect(completed.audit[0].title).toBe('Follow-up completed');
  });
});
