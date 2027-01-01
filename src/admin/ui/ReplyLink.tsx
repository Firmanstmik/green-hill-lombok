import { toast } from 'sonner';
import { GhIconWhatsApp } from '@/components/brand/GhIcons';
import { Mail } from './icons';
import { useUpdateEnquiryStatus } from '../data/queries';
import { whatsappLink, type Enquiry } from '../domain/enquiry';
import { errorMessage } from '../opportunityActions';

/** Opens the conversation, then offers the one step that usually follows it. */
export function useReply() {
  const updateStatus = useUpdateEnquiryStatus();
  return (enquiry: Enquiry) => {
    if (enquiry.status !== 'new') return;
    toast(`Replied to ${enquiry.name}?`, {
      duration: 20000,
      action: {
        label: 'Mark as contacted',
        onClick: () =>
          void updateStatus
            .mutateAsync({ id: enquiry.id, status: 'contacted' })
            .then(() => toast.success('Marked as contacted.'))
            .catch((error) => toast.error(errorMessage(error, 'Could not update the status.'))),
      },
    });
  };
}

export function ReplyLink({ enquiry }: { enquiry: Enquiry }) {
  const onReply = useReply();
  const wa = whatsappLink(enquiry.whatsapp);
  const href = wa ?? (enquiry.email ? `mailto:${enquiry.email}` : null);
  if (!href) return null;
  return (
    <a
      className="gha-btn gha-btn--secondary gha-btn--sm"
      href={href}
      onClick={() => onReply(enquiry)}
      {...(wa ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {wa ? <GhIconWhatsApp size={17} /> : <Mail size={15} aria-hidden />}
      {wa ? 'WhatsApp' : 'Email'}
      <span className="gha-sr-only"> {enquiry.name}</span>
    </a>
  );
}
