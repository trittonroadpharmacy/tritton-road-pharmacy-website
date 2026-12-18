import React from 'react';
import { FileText, ArrowRight } from 'lucide-react';

export const NOMINATE_URL = '/signup?service=eps-nomination';

export function NominateButton({ source = 'home' }) {
  return (
    <a href={`${NOMINATE_URL}&utm_source=website&utm_content=${source}`} data-testid={`nominate-btn-${source}`} style={{
      display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: '#facc15', color: '#1e293b',
      padding: '14px 24px', borderRadius: '50px', fontWeight: 700, textDecoration: 'none', boxShadow: '0 6px 18px rgba(250,204,21,0.35)',
    }}>
      <FileText size={18} />
      Nominate us for your prescriptions
    </a>
  );
}

export function NominateBanner() {
  return (
    <div data-testid="nominate-banner" style={{
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '20px',
      background: 'white', border: '2px solid #1e5631', borderRadius: '20px', padding: '26px 28px', marginBottom: '40px',
    }}>
      <div style={{ maxWidth: '640px' }}>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1e5631', margin: '0 0 6px' }}>Get your NHS prescriptions sent to us</h2>
        <p style={{ color: '#475569', margin: 0, lineHeight: 1.55 }}>
          Choose Tritton Road Pharmacy as your nominated pharmacy with our short online form. Collect in store or ask about delivery.
          Nomination is optional and you can change it at any time. NHS prescription charges apply unless you are exempt.
        </p>
      </div>
      <a href={`${NOMINATE_URL}&utm_source=website&utm_content=services`} data-testid="nominate-btn-services" style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: '#1e5631', color: 'white',
        padding: '14px 24px', borderRadius: '50px', fontWeight: 700, textDecoration: 'none', whiteSpace: 'nowrap',
      }}>
        Nominate us for your prescriptions <ArrowRight size={18} />
      </a>
    </div>
  );
}
