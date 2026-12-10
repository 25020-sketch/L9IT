import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { getReportContact } from '../../lib/reportsApi.js';
import { buildWhatsAppLink, cn } from '../../lib/utils.js';
import Button from '../ui/Button.jsx';
import { WhatsAppIcon } from '../ui/Icons.jsx';

/**
 * Shown only when the owner consented (public `whatsapp_consent` flag).
 * The phone number is fetched from the secure RPC ONLY when the user clicks;
 * the server re-validates consent and status before returning it.
 */
export default function WhatsAppButton({ report, size = 'sm', className, wrapperClassName }) {
  const { t } = useLanguage();
  const [status, setStatus] = useState('idle'); // idle | loading | unavailable | error

  if (!report.whatsapp_consent) return null;

  const handleClick = async () => {
    // Open the tab synchronously (inside the click) so popup blockers allow it.
    const win = window.open('', '_blank');
    setStatus('loading');
    try {
      const phone = await getReportContact(report.id);
      const href = buildWhatsAppLink(phone, `L9IT — ${report.title}`);
      if (!href) {
        win?.close();
        setStatus('unavailable');
        return;
      }
      if (win) {
        win.opener = null;
        win.location.href = href;
      } else {
        window.location.href = href;
      }
      setStatus('idle');
    } catch (err) {
      console.error('[L9IT] contact retrieval failed', err);
      win?.close();
      setStatus('error');
    }
  };

  const message = status === 'unavailable' ? t.contact.unavailable : status === 'error' ? t.contact.error : null;

  return (
    <div className={cn('flex flex-col items-end gap-1', wrapperClassName)}>
      <Button
        variant="whatsapp"
        size={size}
        className={className}
        onClick={handleClick}
        disabled={status === 'loading'}
        aria-busy={status === 'loading'}
      >
        <WhatsAppIcon size={16} />
        {status === 'loading' ? t.contact.loading : t.card.whatsapp}
      </Button>
      {message && (
        <p role="alert" className="max-w-40 text-end text-[11px] leading-tight text-lost">
          {message}
        </p>
      )}
    </div>
  );
}
