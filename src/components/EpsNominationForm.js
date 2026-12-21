import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Loader2, CheckCircle2 } from 'lucide-react';

const API_BASE = process.env.REACT_APP_API_URL || 'https://www.pharmadpro.co.uk/api';
const FORM_VERSION = 'eps-nomination-v3 (2026-12)';
export const CONSENT_WORDING = 'I request Tritton Road Pharmacy as my nominated pharmacy for NHS prescriptions. I understand my prescriptions will be sent there electronically, this replaces any previous pharmacy nomination, and I can change or cancel my nomination at any time.';

const EMPTY = {
  first_name: '', last_name: '', date_of_birth: '', postcode: '', mobile: '', gender: '',
  fulfilment: '', consent_nomination: false, website: '',
};

function utmParams() {
  const p = new URLSearchParams(window.location.search);
  const out = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'source'].forEach((k) => { if (p.get(k)) out[k] = p.get(k); });
  return out;
}

const FIELD_FROM_TESTID = {
  'eps-for-self': 'completing_for', 'eps-for-someone-else': 'completing_for', 'eps-rep-name': 'representative_name',
  'eps-rep-relationship': 'representative_relationship', 'eps-rep-authorised': 'representative_authorised',
  'eps-first-name': 'first_name', 'eps-last-name': 'last_name', 'eps-dob': 'date_of_birth', 'eps-postcode': 'postcode',
  'eps-mobile': 'mobile', 'eps-email': 'email', 'eps-gender-female': 'gender', 'eps-gender-male': 'gender',
  'eps-gender-prefer-not': 'gender', 'eps-nhs-number': 'nhs_number', 'eps-fulfilment-collection': 'collection_delivery',
  'eps-fulfilment-delivery': 'collection_delivery', 'eps-current-pharmacy': 'current_pharmacy', 'eps-notes': 'notes',
  'eps-consent-nomination': 'consent', 'eps-consent-marketing': 'marketing_consent',
};
const SERVER_FIELD = { fulfilment: 'collection_delivery', consent_nomination: 'consent', consent_marketing: 'marketing_consent' };

// Anonymous funnel counts: event + field name + campaign tags only. Never field values, no cookies, no browser storage.
function useFunnel(utm) {
  const done = useRef(new Set());
  const send = (event, field) => {
    try {
      fetch(`${API_BASE}/pharmacy-leads/eps-funnel`, {
        method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event, field, utm_source: utm.utm_source || utm.source, utm_medium: utm.utm_medium, utm_campaign: utm.utm_campaign }),
      }).catch(() => {});
    } catch (e) { /* never block the form */ }
  };
  const once = (key, event, field) => { if (!done.current.has(key)) { done.current.add(key); send(event, field); } };
  const fieldOf = (el) => FIELD_FROM_TESTID[el?.dataset?.testid];
  return {
    send, once,
    onFocus: (e) => { if (fieldOf(e.target)) once('start', 'form_start'); },
    onBlur: (e) => {
      const el = e.target; const field = fieldOf(el);
      if (field && el.type !== 'radio' && el.type !== 'checkbox' && el.value.trim() && el.checkValidity()) once(`f:${field}`, 'field_completed', field);
    },
    onChange: (e) => {
      const el = e.target; const field = fieldOf(el);
      if (!field) return;
      once('start', 'form_start');
      if ((el.type === 'radio' || el.type === 'checkbox') && el.checked) once(`f:${field}`, 'field_completed', field);
    },
    onInvalid: (e) => { const field = fieldOf(e.target); if (field) send('validation_error', field); },
  };
}

export default function EpsNominationForm({ accent = '#1e5631' }) {
  const [f, setF] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState(null);
  const [error, setError] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const utm = useRef(utmParams()).current;
  const funnel = useFunnel(utm);
  useEffect(() => { funnel.once('view', 'form_view'); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function submit(e) {
    e.preventDefault();
    if (submitting) return;
    if (!f.consent_nomination) { funnel.send('validation_error', 'consent'); setError('Please tick the nomination consent box to continue.'); return; }
    if (!f.gender) { funnel.send('validation_error', 'gender'); setError('Please choose the gender recorded with the GP.'); return; }
    setError(null);
    setSubmitting(true);
    try {
      const body = { ...f, consent_wording: CONSENT_WORDING, form_version: FORM_VERSION, utm };
      const res = await axios.post(`${API_BASE}/pharmacy-leads/eps-nomination`, body);
      setReference(res.data.reference);
      funnel.send('submit_success');
      setTimeout(() => document.querySelector('[data-testid="eps-success"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
    } catch (err) {
      const d = err.response?.data?.detail;
      const bad = Array.isArray(d) ? d[0]?.loc?.[d[0].loc.length - 1] : null;
      const name = SERVER_FIELD[bad] || bad;
      funnel.send('validation_error', Object.values(FIELD_FROM_TESTID).includes(name) ? name : 'form');
      setError(Array.isArray(d) ? (d[0]?.msg || 'Please check your details').replace(/^Value error, /, '') : (d || 'Something went wrong. Please try again or call us on 01522 537145.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 200px)', background: 'linear-gradient(180deg, #f0fdf4 0%, #ffffff 60%)', padding: '20px 14px 56px' }}>
      <style>{`.trp-eps-input:focus{outline:none;border-color:${accent};box-shadow:0 0 0 4px ${accent}1f}`}</style>
      <div style={{ maxWidth: '640px', margin: '0 auto' }}>
        <div style={{ background: accent, color: 'white', borderRadius: '16px', padding: '20px 20px 18px', marginBottom: '16px' }} data-testid="eps-reassurance">
          <h1 style={{ margin: '0 0 10px', fontSize: '26px', fontWeight: 800, lineHeight: 1.2 }} data-testid="eps-heading">Lincoln — your prescriptions, sorted!</h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
            {['Takes about 1 minute', 'No NHS number needed', 'Rated 4.6⭐️/5 on Google'].map((t) => (
              <span key={t} style={{ background: 'rgba(255,255,255,0.16)', borderRadius: '999px', padding: '5px 11px', fontSize: '13px', fontWeight: 700 }}>{t}</span>
            ))}
          </div>
          <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.5, opacity: 0.95 }} data-testid="eps-intro">
            Nominate Tritton Road Pharmacy, Lincoln, inside Morrisons, Lincoln. We'll set your nomination and confirm by text. Your choice — optional, change or cancel anytime.
          </p>
        </div>

        {reference ? <Success accent={accent} reference={reference} /> : (
          <form onSubmit={submit} style={card} data-testid="eps-form" onFocus={funnel.onFocus} onBlur={funnel.onBlur} onChange={funnel.onChange} onInvalidCapture={funnel.onInvalid}>
            <Row>
              <Input label="First name" value={f.first_name} onChange={set('first_name')} required maxLength={60} autoComplete="given-name" testid="eps-first-name" />
              <Input label="Last name" value={f.last_name} onChange={set('last_name')} required maxLength={60} autoComplete="family-name" testid="eps-last-name" />
            </Row>
            <Row>
              <Input label="Date of birth" type="date" value={f.date_of_birth} onChange={set('date_of_birth')} required max={new Date().toISOString().slice(0, 10)} autoComplete="bday" testid="eps-dob" />
              <Input label="Postcode" value={f.postcode} onChange={set('postcode')} required maxLength={10} autoComplete="postal-code" placeholder="LN6 7QL" testid="eps-postcode" />
            </Row>
            <Input label="Mobile number" type="tel" value={f.mobile} onChange={set('mobile')} required maxLength={20} autoComplete="tel" inputMode="tel" placeholder="07xxx xxx xxx" testid="eps-mobile" />
            <Choice label="Gender as recorded with your GP" hint="This helps us match your NHS record so we don't need to call you.">
              <Radio name="gender" value="female" checked={f.gender === 'female'} onChange={set('gender')} required testid="eps-gender-female">Female</Radio>
              <Radio name="gender" value="male" checked={f.gender === 'male'} onChange={set('gender')} testid="eps-gender-male">Male</Radio>
              <Radio name="gender" value="prefer_not_to_say" checked={f.gender === 'prefer_not_to_say'} onChange={set('gender')} testid="eps-gender-prefer-not">Prefer not to say</Radio>
            </Choice>
            <Choice label="Collection or delivery">
              <Radio name="fulfilment" value="collection" checked={f.fulfilment === 'collection'} onChange={set('fulfilment')} required testid="eps-fulfilment-collection">Collect in store</Radio>
              <Radio name="fulfilment" value="delivery" checked={f.fulfilment === 'delivery'} onChange={set('fulfilment')} testid="eps-fulfilment-delivery">Delivery (subject to availability)</Radio>
            </Choice>

            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true" />

            <div style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '14px' }}>
              <Check checked={f.consent_nomination} onChange={(e) => { set('consent_nomination')(e); if (e.target.checked) setError(null); }} testid="eps-consent-nomination" required>
                {CONSENT_WORDING}
              </Check>
              <p style={{ margin: '6px 0 0 26px', fontSize: '12px', color: '#475569' }}>
                See our <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" style={{ color: accent, fontWeight: 600 }} data-testid="eps-privacy-link">Privacy Policy</a>.
              </p>
            </div>

            {error && <div style={{ padding: '12px 14px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '10px', fontSize: '14px' }} data-testid="eps-error" role="alert">{error}</div>}

            <button type="submit" disabled={submitting} data-testid="eps-submit" onClick={() => funnel.send('submit_attempt')} style={{ background: accent, color: 'white', padding: '15px 18px', borderRadius: '12px', border: 'none', fontWeight: 700, fontSize: '17px', cursor: submitting ? 'wait' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: submitting ? 0.7 : 1 }}>
              {submitting ? <><Loader2 size={18} className="animate-spin" /> Sending…</> : 'Nominate Tritton Road Pharmacy'}
            </button>
            <p style={{ margin: 0, fontSize: '15px', color: '#334155', textAlign: 'center', fontWeight: 600 }} data-testid="eps-call-line">
              Prefer to talk? Call <a href="tel:01522537145" style={{ color: accent }} data-testid="eps-call-link">01522 537145</a> or ask our team in store.
            </p>
            <p style={{ margin: 0, fontSize: '12px', color: '#64748b', textAlign: 'center', lineHeight: 1.5 }}>
              Your nomination is set once we've matched your NHS record. NHS prescription charges apply unless you are exempt.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

function Success({ accent, reference }) {
  return (
    <div style={{ ...card, textAlign: 'center', padding: '40px 28px', borderColor: '#d1fae5' }} data-testid="eps-success">
      <CheckCircle2 size={64} color={accent} style={{ margin: '0 auto 18px' }} />
      <p style={{ color: '#0f172a', fontSize: '17px', margin: '0 auto 14px', maxWidth: '500px', lineHeight: 1.6 }} data-testid="eps-success-message">
        Thank you — we've received your nomination request. We'll set your nomination and text you to confirm. If we can't match your NHS record, we'll text you a secure link to add your NHS number.
      </p>
      <p style={{ color: '#64748b', fontSize: '13px', margin: '0 0 22px' }}>Your reference: <strong data-testid="eps-reference">{reference}</strong></p>
      <a href="/" style={{ display: 'inline-block', background: accent, color: 'white', padding: '12px 22px', borderRadius: '10px', textDecoration: 'none', fontWeight: 700 }} data-testid="eps-home-link">Back to home</a>
    </div>
  );
}

function Choice({ label, hint, children }) {
  return (
    <div>
      <span style={labelStyle}>{label} <span style={{ color: '#dc2626' }}>*</span></span>
      {hint && <p style={{ margin: '0 0 8px', fontSize: '13px', color: '#64748b' }}>{hint}</p>}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>{children}</div>
    </div>
  );
}

function Row({ children }) {
  return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>{children}</div>;
}

function Input({ label, hint, testid, required, ...props }) {
  return (
    <label style={{ display: 'block' }}>
      <span style={labelStyle}>{label} {required && <span style={{ color: '#dc2626' }}>*</span>}{hint && <span style={{ color: '#64748b', fontWeight: 400 }}>{hint.startsWith('(') ? ` ${hint}` : ` — ${hint}`}</span>}</span>
      <input {...props} required={required} className="trp-eps-input" style={inputStyle} data-testid={testid} />
    </label>
  );
}

function Radio({ children, testid, ...props }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', color: '#334155', cursor: 'pointer', padding: '10px 12px', border: `1px solid ${props.checked ? '#1e5631' : '#cbd5e1'}`, borderRadius: '10px', background: props.checked ? '#f0fdf4' : 'white' }}>
      <input type="radio" {...props} data-testid={testid} />{children}
    </label>
  );
}

function Check({ children, testid, ...props }) {
  return (
    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', color: '#1e293b', cursor: 'pointer', lineHeight: 1.5 }}>
      <input type="checkbox" {...props} data-testid={testid} style={{ marginTop: '4px', flexShrink: 0, width: '16px', height: '16px' }} />
      <span>{children}</span>
    </label>
  );
}

const card = { background: 'white', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0', boxShadow: '0 10px 30px rgba(15,23,42,0.06)', display: 'flex', flexDirection: 'column', gap: '18px', position: 'relative' };
const labelStyle = { display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 600, color: '#334155' };
const inputStyle = { width: '100%', padding: '12px 14px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '16px', background: '#f8fafc', color: '#0f172a', boxSizing: 'border-box', fontFamily: 'inherit' };
