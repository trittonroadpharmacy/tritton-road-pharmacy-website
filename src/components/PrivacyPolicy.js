import React from 'react';
import { ArrowLeft } from 'lucide-react';

const SECTIONS = [
  ['Who we are', 'Tritton Road Pharmacy, U1 Morrisons Supermarket, Tritton Road, Lincoln, LN6 7QL, is the data controller for the personal information you give us. Contact us on 01522 537145 or trittonroadpharmacy@gmail.com.'],
  ['What we collect', 'Our NHS prescription nomination form collects only your first and last name, date of birth, postcode, mobile number, gender as recorded with your GP, whether you want collection or delivery, and your nomination consent. Our other website forms (such as sign-up and contact forms) collect the details you choose to enter there. For nomination requests we also keep a record of the consent you gave, the form version and wording, when you submitted it, and technical information (IP address, browser and campaign source) as evidence of your request. We do not ask for medicine or health details on our website forms.'],
  ['Why we use it', 'To match you to your NHS record (using your name, date of birth, postcode and gender) and set Tritton Road Pharmacy as your nominated pharmacy on the NHS Electronic Prescription Service, to text you if details do not match, and to text you when your nomination is set. Our lawful basis is your explicit request and consent, and the provision of NHS health and care services (UK GDPR Articles 6(1)(e) and 9(2)(h)). The nomination form is not used for marketing. We only send health tips or service updates to people who separately sign up for them, and you can opt out at any time.'],
  ['Who we share it with', 'Only authorised pharmacy staff can see your request. To set your nomination we use NHS systems (the NHS Spine via our pharmacy system). We may contact your GP practice if needed to resolve a mismatch. We never sell your information.'],
  ['How we protect and keep it', 'Your information is sent over an encrypted connection and stored securely with restricted access. Nomination request and consent records are kept for 8 years and then deleted automatically. Other enquiries are kept only as long as needed to respond to you.'],
  ['Website statistics and browser storage', 'Nomination form: we count anonymous steps on our own server only — the form being viewed, started, which fields were completed (by field name, never what you typed), submit presses, which field had an error, and successful submissions — together with the advert or campaign tag in the link you followed (for example utm_source=facebook). These counts use no cookies, no browser storage and no ID, are not linked to you or your request, and we use no Google Analytics, Meta Pixel, Microsoft Clarity, session recording or other third-party trackers. Page visit statistics: our own site statistics record the pages you visit, your device and browser type and your approximate location from your IP address, using a random visit number held in your browser\'s sessionStorage that is deleted when you close the tab. We also store two small essential items in your browser: cookie_consent (localStorage, remembers you have seen our cookie notice) and trp_signup_dismissed (sessionStorage, stops our sign-up pop-up reappearing). None of these are advertising or third-party cookies.'],
  ['Your rights', 'You can ask to see, correct or delete your information, withdraw marketing consent, or object to how we use it, by calling or emailing us. You can change or cancel your nominated pharmacy at any time through the NHS App, your GP practice or any pharmacy. If you are unhappy with how we handle your data you can complain to the Information Commissioner\'s Office (ico.org.uk, 0303 123 1113).'],
];

export default function PrivacyPolicy() {
  return (
    <div style={{ padding: '32px 16px 64px', background: '#ffffff' }} data-testid="privacy-policy-page">
      <div style={{ maxWidth: '760px', margin: '0 auto' }}>
        <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#475569', textDecoration: 'none', fontSize: '14px', marginBottom: '20px' }}>
          <ArrowLeft size={14} /> Back to home
        </a>
        <h1 style={{ margin: '0 0 8px', fontSize: '28px', fontWeight: 800, color: '#0f172a' }}>Privacy Policy</h1>
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '28px' }}>Last updated December 2026 (v4)</p>
        {SECTIONS.map(([title, body]) => (
          <section key={title} style={{ marginBottom: '22px' }}>
            <h2 style={{ fontSize: '18px', color: '#1e5631', margin: '0 0 6px' }}>{title}</h2>
            <p style={{ color: '#334155', fontSize: '15px', lineHeight: 1.65, margin: 0 }}>{body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
