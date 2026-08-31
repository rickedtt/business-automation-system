'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  completeFollowUp,
  createLead,
  formatDateTime,
  formatPhone,
  Lead,
  LeadStatus,
  RequestInput,
  SERVICES,
  STATUSES,
  updateLeadStatus,
  validateRequest,
} from '@/lib/automation';
import { seedLeads } from '@/lib/seed';

const STORAGE_KEY = 'hearth-hammer-leads-v1';
const blankRequest: RequestInput = {
  name: '', email: '', phone: '', contactPreference: 'Email', service: '', details: '', urgency: '', zip: '',
};

function FieldError({ id, children }: { id: string; children?: string }) {
  return children ? <span className="field-error" id={id} role="alert">{children}</span> : null;
}

function RequestFlow({ onLead }: { onLead: (lead: Lead) => void }) {
  const [step, setStep] = useState(1);
  const [request, setRequest] = useState<RequestInput>(blankRequest);
  const [errors, setErrors] = useState<Partial<Record<keyof RequestInput, string>>>({});
  const [created, setCreated] = useState<Lead | null>(null);
  const set = <K extends keyof RequestInput>(key: K, value: RequestInput[K]) => {
    setRequest((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const next = () => {
    const all = validateRequest(request);
    const keys: (keyof RequestInput)[] = step === 1 ? ['service', 'details', 'urgency', 'zip'] : ['name', 'email', 'phone'];
    const relevant = Object.fromEntries(keys.filter((key) => all[key]).map((key) => [key, all[key]]));
    if (Object.keys(relevant).length) {
      setErrors(relevant);
      document.getElementById(`${Object.keys(relevant)[0]}-field`)?.focus();
      return;
    }
    setStep((current) => Math.min(current + 1, 3));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const all = validateRequest(request);
    if (Object.keys(all).length) { setErrors(all); setStep(1); return; }
    const lead = createLead(request);
    onLead(lead);
    setCreated(lead);
    setStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const restart = () => { setRequest(blankRequest); setErrors({}); setCreated(null); setStep(1); };

  if (step === 4 && created) {
    return (
      <section className="success-shell" aria-labelledby="success-title">
        <div className="success-check" aria-hidden="true">✓</div>
        <span className="eyebrow">Request captured</span>
        <h1 id="success-title">You’re on Mia’s list, {created.name.split(' ')[0]}.</h1>
        <p className="lede">Your project is organized and ready for review. In a real workflow, Mia would now choose when to send the prepared confirmation.</p>
        <div className="success-grid">
          <article className="receipt-card">
            <div className="card-kicker">Request summary <span>{created.id}</span></div>
            <dl>
              <div><dt>Project</dt><dd>{created.service}</dd></div>
              <div><dt>Timeframe</dt><dd>{created.urgency}</dd></div>
              <div><dt>Contact</dt><dd>{created.contactPreference} · {created.email}</dd></div>
              <div><dt>Follow-up</dt><dd>By {formatDateTime(created.followUpAt)}</dd></div>
            </dl>
          </article>
          <article className="automation-card">
            <div className="card-kicker">Automation completed <span>5 of 5</span></div>
            <ol className="mini-timeline">
              {created.audit.map((item) => <li key={item.id}><span>✓</span><div><strong>{item.title}</strong><small>{item.detail}</small></div></li>)}
            </ol>
          </article>
        </div>
        <div className="preview-notice"><span aria-hidden="true">ⓘ</span><div><strong>Demo safety note</strong><p>No email or text was sent. Message content exists only as an on-screen preview in your browser.</p></div></div>
        <div className="button-row"><button className="secondary" onClick={restart}>Submit another request</button><button className="primary" onClick={() => document.getElementById('owner-view')?.click()}>See it in the owner dashboard <span>→</span></button></div>
      </section>
    );
  }

  const stepTitles = ['Project', 'Contact', 'Review'];
  return (
    <section className="request-shell" id="request-top">
      <div className="eyebrow">Austin’s neighborly handyman</div>
      <h1>Tell us what needs fixing.<br /><em>We’ll take it from here.</em></h1>
      <p className="lede">Share a few details and we’ll follow up within one business day with next steps and a clear estimate.</p>
      <div className="progress" aria-label={`Step ${step} of 3: ${stepTitles[step - 1]}`}>
        {stepTitles.map((title, index) => <div className={index + 1 <= step ? 'done' : ''} key={title}><span>{index + 1 < step ? '✓' : index + 1}</span><small>{title}</small></div>)}
      </div>
      <form className="request-card" onSubmit={submit} noValidate>
        <div className="request-intro">
          <span className="step">Step {step} of 3 · {stepTitles[step - 1]}</span>
          <h2>{step === 1 ? 'Let’s start with your project' : step === 2 ? 'How should we reach you?' : 'Does everything look right?'}</h2>
          <p>{step === 1 ? 'No pressure, no payment. Just enough detail for our team to help.' : step === 2 ? 'We use these details only to respond to this request.' : 'Submitting creates a local demo lead and message previews—nothing is sent.'}</p>
          <div className="privacy-note"><span aria-hidden="true">⌂</span><p><strong>Local demo</strong>Your information stays in this browser and can be reset anytime.</p></div>
        </div>

        {step === 1 && <div className="form-fields">
          <label htmlFor="service-field">What can we help with?<select id="service-field" value={request.service} onChange={(e) => set('service', e.target.value)} aria-invalid={Boolean(errors.service)} aria-describedby={errors.service ? 'service-error' : undefined}><option value="">Select a service</option>{SERVICES.map((service) => <option key={service}>{service}</option>)}</select><FieldError id="service-error">{errors.service}</FieldError></label>
          <label htmlFor="details-field">Tell us a little more<textarea id="details-field" value={request.details} onChange={(e) => set('details', e.target.value)} placeholder="For example: The guest room door sticks and won’t close fully…" aria-invalid={Boolean(errors.details)} aria-describedby="details-help details-error" /><small className="field-help" id="details-help">A sentence or two is plenty. No sensitive information.</small><FieldError id="details-error">{errors.details}</FieldError></label>
          <div className="field-grid"><label htmlFor="urgency-field">Preferred timeframe<select id="urgency-field" value={request.urgency} onChange={(e) => set('urgency', e.target.value)} aria-invalid={Boolean(errors.urgency)}><option value="">Choose one</option><option>This week</option><option>Within 1–2 weeks</option><option>Flexible</option></select><FieldError id="urgency-error">{errors.urgency}</FieldError></label><label htmlFor="zip-field">ZIP code<input id="zip-field" inputMode="numeric" maxLength={5} value={request.zip} onChange={(e) => set('zip', e.target.value.replace(/\D/g, '').slice(0, 5))} placeholder="78704" aria-invalid={Boolean(errors.zip)} /><FieldError id="zip-error">{errors.zip}</FieldError></label></div>
          <button className="primary wide" type="button" onClick={next}>Continue to contact details <span>→</span></button>
        </div>}

        {step === 2 && <div className="form-fields">
          <label htmlFor="name-field">Full name<input id="name-field" autoComplete="name" value={request.name} onChange={(e) => set('name', e.target.value)} placeholder="Taylor Morgan" aria-invalid={Boolean(errors.name)} /><FieldError id="name-error">{errors.name}</FieldError></label>
          <label htmlFor="email-field">Email address<input id="email-field" type="email" autoComplete="email" value={request.email} onChange={(e) => set('email', e.target.value)} placeholder="taylor@example.com" aria-invalid={Boolean(errors.email)} /><FieldError id="email-error">{errors.email}</FieldError></label>
          <label htmlFor="phone-field">Phone number<input id="phone-field" type="tel" autoComplete="tel" value={request.phone} onChange={(e) => set('phone', formatPhone(e.target.value))} placeholder="(512) 555-0123" aria-invalid={Boolean(errors.phone)} /><FieldError id="phone-error">{errors.phone}</FieldError></label>
          <fieldset><legend>Preferred contact method</legend><div className="radio-row">{(['Email', 'Phone'] as const).map((option) => <label className={request.contactPreference === option ? 'selected' : ''} key={option}><input type="radio" name="contactPreference" checked={request.contactPreference === option} onChange={() => set('contactPreference', option)} /><span>{option === 'Email' ? '✉' : '☎'}</span>{option}</label>)}</div></fieldset>
          <div className="button-row"><button className="secondary" type="button" onClick={() => setStep(1)}>← Back</button><button className="primary" type="button" onClick={next}>Review request <span>→</span></button></div>
        </div>}

        {step === 3 && <div className="form-fields review-fields">
          <section><div><span>Project</span><button type="button" onClick={() => setStep(1)}>Edit</button></div><strong>{request.service}</strong><p>{request.details}</p><small>{request.urgency} · {request.zip}</small></section>
          <section><div><span>Contact</span><button type="button" onClick={() => setStep(2)}>Edit</button></div><strong>{request.name}</strong><p>{request.email}<br />{request.phone}</p><small>Prefers {request.contactPreference.toLowerCase()}</small></section>
          <label className="consent"><input type="checkbox" required /><span>I understand this portfolio demo saves synthetic or test data only in this browser and does not send messages.</span></label>
          <div className="button-row"><button className="secondary" type="button" onClick={() => setStep(2)}>← Back</button><button className="primary" type="submit">Submit service request <span>→</span></button></div>
        </div>}
      </form>
      <div className="trust-row"><span>✓ Licensed &amp; insured</span><span>✓ Clear, upfront estimates</span><span>✓ No spam. Ever.</span></div>
    </section>
  );
}

function LeadDetail({ lead, onUpdate, onClose }: { lead: Lead; onUpdate: (lead: Lead) => void; onClose: () => void }) {
  const [tab, setTab] = useState<'overview' | 'messages' | 'activity'>('overview');
  return <aside className="detail-panel" aria-label={`${lead.name} lead details`}>
    <div className="detail-head"><div className="lead-identity"><span className="avatar large">{lead.name.split(' ').map((part) => part[0]).join('')}</span><div><span className="eyebrow">{lead.id}</span><h2>{lead.name}</h2><small>{lead.service} · {lead.zip}</small></div></div><button className="icon-button" onClick={onClose} aria-label="Close lead details">×</button></div>
    <div className="detail-actions"><label>Status<select value={lead.status} onChange={(e) => onUpdate(updateLeadStatus(lead, e.target.value as LeadStatus))}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label><button className="secondary" onClick={() => setTab('messages')}>View previews</button></div>
    <div className="tabs" role="tablist" aria-label="Lead detail sections">{(['overview', 'messages', 'activity'] as const).map((item) => <button role="tab" aria-selected={tab === item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)} key={item}>{item === 'activity' ? `Activity (${lead.audit.length})` : item}</button>)}</div>
    <div className="detail-body">
      {tab === 'overview' && <>
        <section className="detail-section"><span className="section-label">Request</span><h3>{lead.service}</h3><p>{lead.details}</p><div className="facts"><span><small>Timeframe</small>{lead.urgency}</span><span><small>Source</small>{lead.source}</span><span><small>Lead value</small>${lead.estimatedValue.toLocaleString()}</span></div></section>
        <section className="detail-section"><span className="section-label">Customer</span><dl className="contact-list"><div><dt>Email</dt><dd>{lead.email}</dd></div><div><dt>Phone</dt><dd>{lead.phone}</dd></div><div><dt>Preference</dt><dd>{lead.contactPreference}</dd></div></dl></section>
        <section className={`follow-card ${lead.followUpDone ? 'complete' : ''}`}><div><span className="section-label">Scheduled follow-up</span><strong>{lead.followUpDone ? 'Completed' : formatDateTime(lead.followUpAt)}</strong><small>{lead.followUpDone ? 'This task is off your list.' : 'Reminder is tracked locally in this demo.'}</small></div>{!lead.followUpDone && <button className="primary small" onClick={() => onUpdate(completeFollowUp(lead))}>Mark done</button>}</section>
      </>}
      {tab === 'messages' && <>
        <div className="preview-banner"><strong>Preview only · never sent</strong><span>These messages are generated for demonstration and remain in your browser.</span></div>
        <section className="message-preview"><header><span className="message-icon">↗</span><div><strong>Owner notification</strong><small>Internal · prepared automatically</small></div><span className="preview-tag">Preview</span></header><pre>{lead.ownerPreview}</pre></section>
        <section className="message-preview"><header><span className="message-icon">✉</span><div><strong>Customer confirmation</strong><small>To: {lead.email}</small></div><span className="preview-tag">Preview</span></header><pre>{lead.customerPreview}</pre></section>
      </>}
      {tab === 'activity' && <ol className="audit-trail">{lead.audit.map((item) => <li key={item.id}><span className={`audit-dot ${item.automated ? '' : 'manual'}`}>{item.automated ? '↻' : '•'}</span><div><strong>{item.title}</strong><p>{item.detail}</p><small>{formatDateTime(item.at)} · {item.automated ? 'Automation' : 'Owner action'}</small></div></li>)}</ol>}
    </div>
  </aside>;
}

function Dashboard({ leads, setLeads, onNew }: { leads: Lead[]; setLeads: (leads: Lead[]) => void; onNew: () => void }) {
  const [selectedId, setSelectedId] = useState<string | null>(leads[0]?.id ?? null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'All' | LeadStatus>('All');
  const [notice, setNotice] = useState('');
  const selected = leads.find((lead) => lead.id === selectedId) ?? null;
  const filtered = useMemo(() => leads.filter((lead) => (status === 'All' || lead.status === status) && `${lead.name} ${lead.service} ${lead.zip}`.toLowerCase().includes(query.toLowerCase())), [leads, query, status]);
  const open = leads.filter((lead) => lead.status !== 'Closed');
  const due = open.filter((lead) => !lead.followUpDone);
  const pipeline = open.reduce((sum, lead) => sum + lead.estimatedValue, 0);
  const update = (next: Lead) => { setLeads(leads.map((lead) => lead.id === next.id ? next : lead)); setNotice(`${next.name} updated.`); };
  const reset = () => { if (window.confirm('Reset all local demo leads to the original synthetic data?')) { setLeads(seedLeads); setSelectedId(seedLeads[0].id); setNotice('Demo data reset.'); } };

  return <section className="dashboard-shell" aria-labelledby="dashboard-title">
    <div className="dash-heading"><div><span className="eyebrow">Owner operations · Local demo</span><h1 id="dashboard-title">Good morning, Mia.</h1><p>Every incoming request has a clear owner, message preview, and next step.</p></div><button className="primary" onClick={onNew}>+ New request</button></div>
    <div className="metrics"><article><span>Open leads</span><strong>{open.length}</strong><small>{open.filter((lead) => lead.status === 'New').length} need a first reply</small></article><article><span>Follow-ups queued</span><strong>{due.length}</strong><small>{due[0] ? `Next ${formatDateTime(due[0].followUpAt)}` : 'Nothing pending'}</small></article><article><span>Est. pipeline</span><strong>${pipeline.toLocaleString()}</strong><small>Simple planning estimate</small></article></div>
    <div className="workflow-strip" aria-label="Automation workflow"><strong>Request workflow</strong>{['Capture', 'Organize', 'Preview messages', 'Schedule', 'Track'].map((item, index) => <div key={item}><span>✓</span>{item}{index < 4 && <i>→</i>}</div>)}</div>
    <div className={`workspace ${selected ? 'with-detail' : ''}`}>
      <section className="lead-panel">
        <div className="panel-heading"><div><span className="eyebrow">Lead inbox</span><h2>Every request, one clear next step</h2></div><span className="demo-pill"><i /> Automation active</span></div>
        <div className="toolbar"><label className="search"><span aria-hidden="true">⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, service, or ZIP" aria-label="Search leads" /></label><label className="filter-label">Status<select value={status} onChange={(e) => setStatus(e.target.value as 'All' | LeadStatus)}><option>All</option>{STATUSES.map((item) => <option key={item}>{item}</option>)}</select></label></div>
        <div className="table-head" aria-hidden="true"><span>Customer</span><span>Request</span><span>Status</span><span>Follow-up</span><span /></div>
        <div className="lead-list">{filtered.length ? filtered.map((lead) => <button className={`lead-row ${lead.id === selectedId ? 'selected' : ''}`} onClick={() => setSelectedId(lead.id)} key={lead.id} aria-label={`Open ${lead.name} lead`}><span className="avatar">{lead.name.split(' ').map((part) => part[0]).join('')}</span><span className="customer"><strong>{lead.name}</strong><small>{lead.email}</small></span><span className="request"><strong>{lead.service}</strong><small>{lead.zip} · ${lead.estimatedValue}</small></span><span className={`tag status-${lead.status.toLowerCase().replaceAll(' ', '-')}`}>{lead.status}</span><span className={`follow ${lead.followUpDone ? 'complete' : ''}`}><strong>{lead.followUpDone ? 'Done' : formatDateTime(lead.followUpAt)}</strong><small>{lead.followUpDone ? 'Completed' : 'Scheduled'}</small></span><span className="arrow">→</span></button>) : <div className="empty-state"><strong>No leads found</strong><p>Try a different search or status filter.</p></div>}</div>
        <footer className="panel-footer"><span>{filtered.length} of {leads.length} leads</span><button className="text-button" onClick={reset}>Reset demo data</button></footer>
      </section>
      {selected && <LeadDetail lead={selected} onUpdate={update} onClose={() => setSelectedId(null)} />}
    </div>
    <p className="dashboard-disclosure">Portfolio demonstration · All people and contact details are synthetic · No messages are sent · Data is stored only in local browser storage.</p>
    <div className="sr-only" role="status" aria-live="polite">{notice}</div>
  </section>;
}

export default function Home() {
  const [view, setView] = useState<'request' | 'dashboard'>('request');
  const [leads, setLeadsState] = useState<Lead[]>(seedLeads);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try { const saved = window.localStorage.getItem(STORAGE_KEY); if (saved) setLeadsState(JSON.parse(saved)); } catch { /* fall back to synthetic seed */ }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  const setLeads = (next: Lead[]) => { setLeadsState(next); window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); };
  const addLead = (lead: Lead) => setLeads([lead, ...leads]);
  const changeView = (next: 'request' | 'dashboard') => { setView(next); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return <main>
    <div className="demo-bar"><strong>Portfolio demo</strong><span>Safe mode: local storage only · no email or SMS is sent</span></div>
    <header className="site-header">
      <button className="brand" onClick={() => changeView('request')} aria-label="Hearth and Hammer customer request"><span className="brand-mark" aria-hidden="true">H</span><span>Hearth &amp; Hammer<small>Home repair, handled.</small></span></button>
      <nav aria-label="Demo views"><button className={view === 'request' ? 'active' : ''} onClick={() => changeView('request')}>Customer request</button><button id="owner-view" className={view === 'dashboard' ? 'active' : ''} onClick={() => changeView('dashboard')}>Owner dashboard</button></nav>
      <span className="demo-pill"><i /> Local demo</span>
    </header>
    {view === 'request' ? <RequestFlow onLead={addLead} /> : <Dashboard leads={leads} setLeads={setLeads} onNew={() => changeView('request')} />}
  </main>;
}
