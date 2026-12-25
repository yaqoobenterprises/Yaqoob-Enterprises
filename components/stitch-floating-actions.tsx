import { Navigation, Phone } from "lucide-react";
import { TrackedLink } from "@/components/tracked-link";
import { BrandIcon } from "@/components/brand-icon";
import { SHOP_DIRECTIONS_URL } from "@/lib/business-links";
import type { BusinessSettings } from "@/lib/types";

interface StitchFloatingActionsProps {
  settings: BusinessSettings;
  whatsappMessage?: string;
}

export function StitchFloatingActions({ settings, whatsappMessage }: StitchFloatingActionsProps) {
  const phone = settings.phone_e164 || "+923492568864";
  const whatsappUrl = `https://wa.me/${(settings.whatsapp_e164 || phone).replace(/\+/g, "")}?text=${encodeURIComponent(
    whatsappMessage || `Hello ${settings.business_name}, I need assistance with a service.`,
  )}`;
  const directionsUrl = SHOP_DIRECTIONS_URL;

  return (
    <nav className="press-bar" aria-label="Quick contact actions">
      <TrackedLink className="press-bar__side" href={`tel:${phone}`} eventName="call_click">
        <Phone size={16} aria-hidden="true" />
        <span>Call</span>
      </TrackedLink>
      <TrackedLink
        className="press-bar__main"
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        eventName="whatsapp_click"
      >
        <BrandIcon name="whatsapp" size={16} badge={false} />
        <span>WhatsApp</span>
      </TrackedLink>
      <TrackedLink
        className="press-bar__side"
        href={directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        eventName="directions_click"
      >
        <Navigation size={16} aria-hidden="true" />
        <span>Directions</span>
      </TrackedLink>
    </nav>
  );
}
