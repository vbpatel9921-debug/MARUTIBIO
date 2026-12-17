import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../services/firestoreService';

interface FloatingWhatsAppProps {
  whatsappNumber: string;
  companyName: string;
}

export function FloatingWhatsApp({ whatsappNumber, companyName }: FloatingWhatsAppProps) {
  const url = buildWhatsAppUrl(
    whatsappNumber,
    `Hello ${companyName}, I would like to enquire about your biomass briquettes. Please share product details and availability.`
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire on WhatsApp"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 h-12 px-4 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123324]"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline text-sm font-semibold whitespace-nowrap">
        WhatsApp Enquiry
      </span>
    </a>
  );
}
