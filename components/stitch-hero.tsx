import Link from "next/link";
import { Navigation } from "lucide-react";
import type { BusinessSettings } from "@/lib/types";
import { SHOP_DIRECTIONS_URL } from "@/lib/business-links";
import { BrandIcon } from "./brand-icon";
import { TrackedLink } from "./tracked-link";
import { PrintHero } from "./press/print-hero";

interface StitchHeroProps {
  settings: BusinessSettings;
  statusText: string;
  locationLabel: string;
}

// Runs before first paint so visitors at night never see a daytime flash.
const lightScript = `(function(s){try{var h=+new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Karachi",hour:"2-digit",hourCycle:"h23"}).format(new Date());if(h<6||h>=18)s.parentElement.dataset.light="night"}catch(e){}})(document.currentScript)`;

export function StitchHero({ settings, statusText, locationLabel }: StitchHeroProps) {
  const phone = settings.phone_e164 || "+923492568864";
  const allDay = statusText.includes("24 hours");
  const area = locationLabel.split(",")[0];
  const whatsappLink = `https://wa.me/${(settings.whatsapp_e164 || phone).replace(/\+/g, "")}?text=${encodeURIComponent(`Hello ${settings.business_name}, I want to send a document or inquire about a service. My requirement is: `)}`;

  return (
    <section id="hero-section" className="hero-press" data-light="day" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: lightScript }} />
      <div className="wrap hero-press__grid">
        <div className="hero-press__copy">
          <h1>{allDay ? "Printing and photocopying, 3 pm or 3 am" : "Printing and photocopying in Karachi"}</h1>
          <p>
            Send your file on WhatsApp, then collect it from our shop in {area} or ask for local delivery.
          </p>
          <div className="hero-press__actions">
            <TrackedLink id="hero-whatsapp-cta" className="btn btn--key btn--big" eventName="whatsapp_click" href={whatsappLink} target="_blank" rel="noopener noreferrer">
              <BrandIcon name="whatsapp" size={20} badge={false} /> Send a file on WhatsApp
            </TrackedLink>
            <TrackedLink id="hero-directions-cta" className="btn btn--line btn--big" eventName="directions_click" href={SHOP_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer">
              <Navigation size={18} aria-hidden="true" /> Directions
            </TrackedLink>
          </div>
          <p className="hero-press__status">
            {statusText.replace(" · ", ", ")}. <Link href="/rates">A4 photocopy Rs. 10, print Rs. 15</Link>
          </p>
        </div>
        <PrintHero signLine={allDay ? "OPEN 24 HOURS" : "AKHTAR COLONY"} />
      </div>
    </section>
  );
}
