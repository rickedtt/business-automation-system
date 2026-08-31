# Hearth & Hammer — Business Automation System

A polished, local-first portfolio demonstration of how a small service business can turn a website inquiry into an organized, actionable lead without paid APIs or risky integrations.

The fictional business is **Hearth & Hammer**, an Austin neighborhood handyman service. Every person, address fragment, contact detail, request, and dollar value in the seeded demo is synthetic.

## What the demo proves

One customer submission automatically:

1. Captures and validates project and customer information.
2. Creates a structured lead with a request ID, source, category, value estimate, and initial status.
3. Prepares an internal owner notification preview.
4. Prepares a customer confirmation preview.
5. Schedules a next-business-day follow-up.
6. Records each automated step in an audit trail.

The owner dashboard then supports search, status filtering, lead detail review, status changes, follow-up completion, message preview inspection, and local demo reset.

> **Safe by design:** this project does not send email or SMS. It has no secrets, billing, external database, analytics, deployment, or third-party APIs. Data is stored only in the current browser's `localStorage`.

## Business value

Small local service teams often copy the same inquiry between a contact form, inbox, notes app, and calendar. That introduces slow responses, forgotten follow-ups, and no shared record of what happened.

This V1 demonstrates a lean alternative:

- **Faster response preparation:** owner and customer messages are ready immediately for human review.
- **Fewer dropped leads:** every open request has a visible status and follow-up task.
- **Cleaner operations:** the owner sees source, scope, contact details, estimated value, and history in one place.
- **Safer automation:** previews make the boundary between “prepared” and “sent” explicit.
- **Auditable work:** automated and manual events are labeled and timestamped.

For a real business, the next step would be measuring inquiry-to-first-response time, follow-up completion rate, booking conversion, and booked revenue. The pipeline values in this demo are illustrative planning estimates, not quotes or financial claims.

## Product tour

### Customer request flow

- Three-step form: project details, contact information, and review.
- Inline accessible validation with focus sent to the first invalid field.
- Austin-area ZIP validation and normalized phone input.
- Clear privacy, consent, and preview-only disclosures.
- Success receipt showing the complete five-step automation result.

### Owner operations dashboard

- Seeded lead inbox plus newly submitted browser-local requests.
- Open-lead, follow-up, and estimated-pipeline metrics.
- Search by customer, service, or ZIP and filter by status.
- Lead detail with request, customer, source, and estimated-value context.
- Safe internal and customer message previews.
- Next-business-day follow-up scheduling and completion.
- Status tracking across `New`, `Contacted`, `Estimate sent`, `Booked`, and `Closed`.
- Chronological audit trail distinguishing automation from owner actions.
- One-click reset to the original synthetic dataset.

## Stack

- React 19 + TypeScript
- Vinext / Vite 8 using the OpenAI Sites Vite integration
- CSS with no component framework or runtime styling dependency
- Browser `localStorage` for intentionally device-local demo persistence
- Vitest for automation-domain tests
- ESLint for static checks

There is no backend because durable multi-user data, accounts, sending integrations, and deployment are deliberately outside this portfolio V1.

## Run locally

Requirements: Node.js 22.13 or newer and npm.

```bash
npm install
npm run dev
```

Open the exact local URL printed by the development server (normally `http://localhost:3000`; it may select the next free port).

No `.env` file, credentials, account, or service setup is needed.

## Suggested five-minute demo

1. Open **Customer request** and intentionally continue once with blank fields to show validation.
2. Complete the form with synthetic data and submit it.
3. Point out the request receipt and the five completed automation steps.
4. Choose **Owner dashboard**; the submitted lead appears at the top.
5. Open the lead, inspect both preview-only messages, and review the audit trail.
6. Change the status to `Contacted` and mark the follow-up done; both actions are added to the history.
7. Use **Reset demo data** in the lead-inbox footer to restore the seed state.

Use fake/test information only. The project intentionally persists demo changes between refreshes in that browser.

## Verification

```bash
npm test
npm run lint
npm run build
```

The test suite covers:

- complete and invalid request validation;
- Friday-to-Monday business-day scheduling;
- lead creation and all five automated audit events;
- safe owner/customer preview content;
- status and follow-up audit updates.

For a simple HTTP smoke check while the dev server is running:

```bash
curl --fail --silent --output /dev/null http://localhost:3000/
curl --fail --silent --output /dev/null http://localhost:3000/og.png
```

Adjust the port if the development server selected a different one.

## Project structure

```text
app/
  globals.css            Responsive visual system and component styles
  layout.tsx             Metadata and social-preview configuration
  page.tsx               Customer flow and owner dashboard UI
lib/
  automation.ts          Validation, lead creation, scheduling, and audit logic
  automation.test.ts     Domain tests
  seed.ts                Synthetic starting dataset
public/
  og.png                 Branded social preview
```

## Accessibility and responsive behavior

The UI uses native landmarks and form controls, visible focus styles, keyboard-operable tabs and actions, labels and descriptions for inputs, live status announcements, reduced-motion support, sufficient color contrast, and layouts that collapse from desktop operations views to touch-friendly mobile cards.

## V1 boundaries and production path

This is a complete portfolio demo, not a production CRM. A real implementation would require explicit decisions around authentication, roles, durable storage, retention and deletion, consent, deliverability, provider webhooks, rate limits, monitoring, backups, and applicable privacy/communications law.

A sensible production sequence would be:

1. Add authenticated owner access and a durable database.
2. Add idempotent background jobs for approved message sending.
3. Require owner review by default; log provider delivery state separately from prepared previews.
4. Add business-configurable hours, service areas, templates, assignment, and follow-up rules.
5. Instrument the business metrics described above before expanding scope.

## License

Portfolio demonstration. No real Hearth & Hammer business is represented.
