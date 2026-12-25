import Link from "next/link";
import { TrackedLink } from "@/components/tracked-link";
import { GOOGLE_BUSINESS_PROFILE_URL, SHOP_DIRECTIONS_URL } from "@/lib/business-links";
import type { BusinessSettings } from "@/lib/types";

interface StitchFooterProps {
  settings: BusinessSettings;
  statusText: string;
}

export function StitchFooter({ settings, statusText }: StitchFooterProps) {
  const phone = settings.phone_e164 || "+923492568864";
  return (
    <footer id="site-footer" className="press-footer" data-purpose="footer">
      <div className="wrap press-footer__grid">
        <div className="press-footer__brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-icon-white.svg" width={234} height={145} alt="" loading="lazy" />
          <strong>{settings.business_name}</strong>
          <p>{settings.address || "Akhtar Colony, Karachi"}</p>
          {statusText && <p>{statusText.replace(" · ", ", ")}</p>}
        </div>
        <nav aria-label="Footer">
          <Link href="/services">All services</Link>
          <Link href="/rates">Rate list</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
        <div className="press-footer__reach">
          <TrackedLink href={`tel:${phone}`} eventName="call_click">{settings.phone_display || phone}</TrackedLink>
          <TrackedLink href={SHOP_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" eventName="directions_click">Directions</TrackedLink>
          <a href={GOOGLE_BUSINESS_PROFILE_URL} target="_blank" rel="noopener noreferrer">Google Business Profile</a>
        </div>
      </div>
      <div className="wrap press-footer__end">
        <span>© {new Date().getFullYear()} {settings.business_name}</span>
        <Link href="#page-top">Back to top</Link>
      </div>
      <div className="colour-bar" aria-hidden="true"><i /><i /><i /><i /></div>
    </footer>
  );
}
