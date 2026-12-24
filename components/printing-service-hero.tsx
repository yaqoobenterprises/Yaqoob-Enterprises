import { Navigation, Phone } from "lucide-react";
import { SHOP_DIRECTIONS_URL } from "@/lib/business-links";
import type { BusinessSettings } from "@/lib/types";
import { BrandIcon } from "./brand-icon";
import { PageHead, type Ink } from "./press/page-head";
import type { FigureId } from "./press/sheet-figures";
import { TrackedLink } from "./tracked-link";

interface PrintingServiceHeroProps {
  settings: BusinessSettings;
  title: string;
  description: string;
  whatsappUrl: string;
  figure: FigureId;
  ink: Ink;
  actionLabel?: string;
}

export function PrintingServiceHero({
  settings,
  title,
  description,
  whatsappUrl,
  figure,
  ink,
  actionLabel = "Send on WhatsApp",
}: PrintingServiceHeroProps) {
  const phone = settings.phone_e164 || "+923492568864";
  return (
    <PageHead title={title} ink={ink} figure={figure}>
      <p>{description}</p>
      <div className="page-head__actions">
        <TrackedLink eventName="whatsapp_click" href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={`btn btn--big ${ink === "key" ? "btn--yellow" : "btn--key"}`}>
          <BrandIcon name="whatsapp" size={19} badge={false} /> {actionLabel}
        </TrackedLink>
        <TrackedLink eventName="call_click" href={`tel:${phone}`} className="btn btn--line btn--big">
          <Phone size={18} aria-hidden="true" /> {settings.phone_display || phone}
        </TrackedLink>
        <TrackedLink eventName="directions_click" href={SHOP_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="btn btn--line btn--big">
          <Navigation size={18} aria-hidden="true" /> Get directions
        </TrackedLink>
      </div>
    </PageHead>
  );
}
