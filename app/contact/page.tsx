import { getOpeningHoursSpecification, getTodayPeriods } from "@/lib/business-hours";
import type { Metadata } from "next";
import { Phone, Navigation } from "lucide-react";
import { OpenDial } from "@/components/press/open-dial";
import { PageHead } from "@/components/press/page-head";
import { StitchHeader } from "@/components/stitch-header";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { CopyableAddress } from "@/components/copyable-address";
import { TrackedLink } from "@/components/tracked-link";
import { BrandIcon } from "@/components/brand-icon";
import { formatGroupedHours, getCurrentBusinessStatus, getContactSiteData } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { serializeJsonLd } from "@/lib/structured-data";
import { GOOGLE_BUSINESS_PROFILE_URL, SHOP_DIRECTIONS_URL, SHOP_LOCATION } from "@/lib/business-links";

export const metadata: Metadata = {
  title: "Contact & Location in Karachi",
  description:
    "Find Yaqoob Enterprises near Jamia Masjid Muhammadi, Sector B, Akhtar Colony, Karachi. Call, WhatsApp or get shop directions.",
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  openGraph: {
    title: "Contact & Location | Yaqoob Enterprises Karachi",
    description:
      "Visit Yaqoob Enterprises in Sector B, Akhtar Colony, Karachi. Call, WhatsApp, or get directions.",
    url: `${SITE_URL}/contact`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact & Location | Yaqoob Enterprises Karachi",
    description:
      "Visit Yaqoob Enterprises in Sector B, Akhtar Colony, Karachi. Call, WhatsApp, or get directions.",
  },
};

export default async function ContactPage() {
  const { settings, hours } = await getContactSiteData();
  const statusText = getCurrentBusinessStatus(hours);
  const phone = settings.phone_e164 || "+923492568864";
  const callUrl = `tel:${phone}`;
  const whatsappUrl = `https://wa.me/${(settings.whatsapp_e164 || phone).replace(/\+/g, "")}?text=${encodeURIComponent(
    "Hello Yaqoob Enterprises, I need help with: "
  )}`;
  const directionsUrl = SHOP_DIRECTIONS_URL;

  const exactAddress = settings.address || "Plot No. 7, Street No. 1, Sector B, Akhtar Colony, Karachi, Pakistan";
  const openingHoursSpecification = getOpeningHoursSpecification(hours);

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Contact", item: `${SITE_URL}/contact` },
    ],
  };

  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#business`,
    sameAs: [GOOGLE_BUSINESS_PROFILE_URL],
    name: settings.business_name,
    telephone: phone,
    url: `${SITE_URL}/contact`,
    hasMap: directionsUrl,
    openingHoursSpecification,
    address: {
      "@type": "PostalAddress",
      streetAddress: exactAddress,
      addressLocality: "Karachi",
      addressRegion: "Sindh",
      postalCode: SHOP_LOCATION.postalCode,
      addressCountry: "PK",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: SHOP_LOCATION.latitude,
      longitude: SHOP_LOCATION.longitude,
    },
  };

  return (
    <div className="press">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbsSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(contactSchema) }}
      />

      <StitchHeader settings={settings} statusText={statusText} />

      <main id="main-content">
        <PageHead title="Contact and directions" ink="key" aside={<OpenDial periods={getTodayPeriods(hours)} summary={statusText || "Opening hours"} />}>
          <p>{exactAddress}</p>
          <CopyableAddress address={exactAddress} />
          <div className="page-head__actions">
            <TrackedLink eventName="directions_click" href={directionsUrl} rel="noopener noreferrer" target="_blank" className="btn btn--yellow btn--big">
              <Navigation size={18} aria-hidden="true" /> Get directions
            </TrackedLink>
            <TrackedLink eventName="call_click" href={callUrl} className="btn btn--line btn--big">
              <Phone size={18} aria-hidden="true" /> {settings.phone_display || phone}
            </TrackedLink>
            <TrackedLink eventName="whatsapp_click" href={whatsappUrl} rel="noopener noreferrer" target="_blank" className="btn btn--line btn--big">
              <BrandIcon name="whatsapp" size={18} badge={false} /> WhatsApp
            </TrackedLink>
          </div>
        </PageHead>

        <section className="band hours">
          <div className="wrap directory__group">
            <h2>Opening hours</h2>
            <div>
              {hours.length > 0 ? (
                <dl>
                  {formatGroupedHours(hours).map((group) => (
                    <div key={group.label}>
                      <dt>{group.label}</dt>
                      <dd>{group.time}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p>Please message us to confirm today’s hours.</p>
              )}
              <p>Local delivery is available. Confirm your area and charges on WhatsApp before ordering.</p>
            </div>
          </div>
        </section>
      </main>

      <StitchFooter settings={settings} statusText={statusText} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
