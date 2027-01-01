import { useMemo } from 'react';
import { PREVIEW_FIXTURES, renderEnquiryEmail, type EnquiryLocale } from '../../supabase/functions/_shared/enquiryEmail';

const LOCALES: EnquiryLocale[] = ['en', 'id', 'nl', 'es'];

/**
 * Development-only preview of the new-enquiry email.
 * Fixture data only. This module is not imported in a production build.
 */
export default function EmailPreview() {
  const params = new URLSearchParams(window.location.search);
  const key = params.get('case') === 'minimal' || params.get('case') === 'opportunity' ? params.get('case')! : 'complete';
  const requested = params.get('locale');
  const locale = LOCALES.includes(requested as EnquiryLocale) ? (requested as EnquiryLocale) : PREVIEW_FIXTURES[key].locale;
  const notice = useMemo(() => ({ ...PREVIEW_FIXTURES[key], locale }), [key, locale]);
  const email = renderEnquiryEmail(notice, 'https://green-hill.example');

  return (
    <div style={{ background: '#E7E1D6', minHeight: '100vh' }}>
      <p
        style={{
          margin: 0,
          padding: '10px 16px',
          background: '#17382E',
          color: '#F1EDE5',
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: 12,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
        }}
      >
        Development preview · fixture data only · not a real enquiry
      </p>
      <iframe
        title="New enquiry email preview"
        srcDoc={email.html}
        style={{ display: 'block', width: '100%', height: 'calc(100vh - 38px)', border: 0, background: '#F1EDE5' }}
      />
    </div>
  );
}
