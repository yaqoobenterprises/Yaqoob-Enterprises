import { Navigation, Phone } from "lucide-react";
import { formatGroupedHours, getHourPeriods } from "@/lib/business-hours";
import { SHOP_DIRECTIONS_URL } from "@/lib/business-links";
import { TrackedLink } from "./tracked-link";
import { OpenDial } from "./press/open-dial";
import { StitchShopLoop } from "./stitch-shop-loop";
import type { BusinessHour, BusinessSettings, GalleryImage } from "@/lib/types";

interface StitchVisitShopProps {
  settings: BusinessSettings;
  statusText: string;
  hours?: BusinessHour[];
  gallery?: GalleryImage[];
  locationLabel?: string;
}

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

function todayPeriods(hours: BusinessHour[]) {
  const day = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Karachi", weekday: "short" }).format(new Date());
  const today = hours.find((hour) => hour.weekday === ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(day));
  if (!today) return [];
  return getHourPeriods(today).map((period) => {
    const from = toMinutes(period.opens_at);
    const to = toMinutes(period.closes_at);
    return { from, to: period.closes_next_day ? to + 1440 : to };
  });
}

export function StitchVisitShop({ settings, statusText, hours = [], gallery = [], locationLabel = "" }: StitchVisitShopProps) {
  const groupedHours = formatGroupedHours(hours);
  const allDay = groupedHours.length === 1 && groupedHours[0].time === "Open 24 hours";
  const phone = settings.phone_e164 || "+923492568864";
  return (
    <section id="visit-shop" className="band band--key visit" aria-labelledby="visit-shop-title">
      <div className="wrap visit__grid">
        <OpenDial periods={todayPeriods(hours)} summary={statusText || "Opening hours"} />
        <div className="visit__copy">
          <h2 id="visit-shop-title">{allDay ? "The lights stay on in Akhtar Colony" : "Find us in Akhtar Colony"}</h2>
          <p className="visit__address">{settings.address || "Akhtar Colony, Karachi"}</p>
          {groupedHours.length ? (
            <dl>
              {groupedHours.map((group) => (
                <div key={group.label}>
                  <dt>{group.label}</dt>
                  <dd>{group.time}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p>{statusText || "Check hours on WhatsApp."}</p>
          )}
          <div className="visit__actions">
            <TrackedLink href={SHOP_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" eventName="directions_click" className="btn btn--yellow btn--big">
              <Navigation size={18} aria-hidden="true" /> Get directions
            </TrackedLink>
            <TrackedLink href={`tel:${phone}`} eventName="call_click" className="btn btn--line btn--big">
              <Phone size={18} aria-hidden="true" /> {settings.phone_display || phone}
            </TrackedLink>
          </div>
          <p className="visit__note">Local delivery is available. Confirm your area and charges on WhatsApp.</p>
        </div>
        {gallery.some((image) => image.is_active) && (
          <StitchShopLoop galleryImages={gallery} locationLabel={locationLabel} />
        )}
      </div>
    </section>
  );
}
