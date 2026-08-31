export const SERVICES = [
  'Drywall repair',
  'Fixture installation',
  'Door & trim repair',
  'Furniture assembly',
  'General home repair',
] as const;

export const STATUSES = ['New', 'Contacted', 'Estimate sent', 'Booked', 'Closed'] as const;
export type LeadStatus = (typeof STATUSES)[number];
export type ContactPreference = 'Email' | 'Phone';

export type AuditEvent = {
  id: string;
  type: 'capture' | 'organize' | 'preview' | 'schedule' | 'status' | 'follow-up';
  title: string;
  detail: string;
  at: string;
  automated: boolean;
};

export type Lead = {
  id: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  email: string;
  phone: string;
  contactPreference: ContactPreference;
  service: string;
  details: string;
  urgency: string;
  zip: string;
  status: LeadStatus;
  estimatedValue: number;
  followUpAt: string;
  followUpDone: boolean;
  source: string;
  ownerPreview: string;
  customerPreview: string;
  audit: AuditEvent[];
};

export type RequestInput = Pick<
  Lead,
  'name' | 'email' | 'phone' | 'contactPreference' | 'service' | 'details' | 'urgency' | 'zip'
>;

const values: Record<string, number> = {
  'Drywall repair': 480,
  'Fixture installation': 260,
  'Door & trim repair': 375,
  'Furniture assembly': 190,
  'General home repair': 325,
};

export function validateRequest(input: Partial<RequestInput>) {
  const errors: Partial<Record<keyof RequestInput, string>> = {};
  if (!input.service) errors.service = 'Choose a service.';
  if (!input.details || input.details.trim().length < 12) errors.details = 'Add at least 12 characters so we understand the job.';
  if (!input.urgency) errors.urgency = 'Choose a timeframe.';
  if (!input.zip || !/^78\d{3}$/.test(input.zip)) errors.zip = 'Enter a valid 5-digit Austin-area ZIP code.';
  if (!input.name || input.name.trim().length < 2) errors.name = 'Enter your name.';
  if (!input.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) errors.email = 'Enter a valid email address.';
  if (!input.phone || input.phone.replace(/\D/g, '').length !== 10) errors.phone = 'Enter a 10-digit phone number.';
  return errors;
}

export function nextBusinessFollowUp(from: Date) {
  const next = new Date(from);
  next.setDate(next.getDate() + 1);
  while (next.getDay() === 0 || next.getDay() === 6) next.setDate(next.getDate() + 1);
  next.setHours(9, 0, 0, 0);
  return next;
}

function event(id: string, type: AuditEvent['type'], title: string, detail: string, at: string, automated = true): AuditEvent {
  return { id, type, title, detail, at, automated };
}

export function createLead(input: RequestInput, now = new Date()): Lead {
  const createdAt = now.toISOString();
  const followUpAt = nextBusinessFollowUp(now).toISOString();
  const id = `HH-${now.getTime().toString(36).toUpperCase()}`;
  const firstName = input.name.trim().split(/\s+/)[0];
  const ownerPreview = `New ${input.service.toLowerCase()} lead: ${input.name}\n${input.phone} · ${input.zip}\nTimeframe: ${input.urgency}\n\n“${input.details.trim()}”\n\nNext step: Review and reply by ${formatDateTime(followUpAt)}.`;
  const customerPreview = `Hi ${firstName},\n\nThanks for reaching out to Hearth & Hammer about your ${input.service.toLowerCase()} project. We’ve saved your request and Mia will review it within one business day.\n\nYour request ID is ${id}. No payment is due and nothing has been booked yet.\n\n— Hearth & Hammer`;

  return {
    id,
    createdAt,
    updatedAt: createdAt,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    contactPreference: input.contactPreference,
    service: input.service,
    details: input.details.trim(),
    urgency: input.urgency,
    zip: input.zip,
    status: 'New',
    estimatedValue: values[input.service] ?? 300,
    followUpAt,
    followUpDone: false,
    source: 'Website request form',
    ownerPreview,
    customerPreview,
    audit: [
      event(`${id}-1`, 'capture', 'Request captured', `${input.name} submitted the customer request form.`, createdAt),
      event(`${id}-2`, 'organize', 'Lead organized', `${input.service} · ${input.zip} · ${input.urgency}`, createdAt),
      event(`${id}-3`, 'preview', 'Owner notification prepared', 'Internal notification created as a safe preview. Nothing was sent.', createdAt),
      event(`${id}-4`, 'preview', 'Customer confirmation prepared', `${input.contactPreference} confirmation created as a safe preview. Nothing was sent.`, createdAt),
      event(`${id}-5`, 'schedule', 'Follow-up scheduled', formatDateTime(followUpAt), createdAt),
    ],
  };
}

export function updateLeadStatus(lead: Lead, status: LeadStatus, now = new Date()): Lead {
  if (lead.status === status) return lead;
  const at = now.toISOString();
  return {
    ...lead,
    status,
    updatedAt: at,
    audit: [event(`${lead.id}-${now.getTime()}`, 'status', `Status changed to ${status}`, `Lead moved from ${lead.status} to ${status}.`, at, false), ...lead.audit],
  };
}

export function completeFollowUp(lead: Lead, now = new Date()): Lead {
  const at = now.toISOString();
  return {
    ...lead,
    followUpDone: true,
    updatedAt: at,
    audit: [event(`${lead.id}-follow-${now.getTime()}`, 'follow-up', 'Follow-up completed', 'Owner marked the scheduled task complete.', at, false), ...lead.audit],
  };
}

export function formatDateTime(value: string | Date) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}

export function formatPhone(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 10);
  if (digits.length < 4) return digits;
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}
