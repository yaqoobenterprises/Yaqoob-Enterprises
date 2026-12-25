import { getOpeningHoursSpecification } from "@/lib/business-hours";
import type { Metadata } from "next";
import { Phone } from "lucide-react";
import { PageHead } from "@/components/press/page-head";
import { StitchHeader } from "@/components/stitch-header";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { TrackedLink } from "@/components/tracked-link";
import { BrandIcon } from "@/components/brand-icon";
import { formatGroupedHours, getCurrentBusinessStatus, getSiteData } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { serializeJsonLd } from "@/lib/structured-data";
import { GOOGLE_BUSINESS_PROFILE_URL, SHOP_DIRECTIONS_URL, SHOP_LOCATION } from "@/lib/business-links";

export const metadata: Metadata = {
  title: "About the Shop | Printing & Biometrics",
  description:
    "About Yaqoob Enterprises, a printing, photocopy and NADRA e-Sahulat shop in Akhtar Colony, Karachi.",
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    title: "About Yaqoob Enterprises | Print, Copy & Biometrics in Akhtar Colony, Karachi",
    description:
      "Printing, photocopy and NADRA e-Sahulat services at Yaqoob Enterprises in Akhtar Colony, Karachi.",
    url: `${SITE_URL}/about`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Yaqoob Enterprises | Print, Copy & Biometrics in Akhtar Colony, Karachi",
    description:
      "Printing, photocopy and NADRA e-Sahulat services at Yaqoob Enterprises in Akhtar Colony, Karachi.",
  },
};

export default async function AboutPage() {
  const { settings, hours } = await getSiteData();
  const statusText = getCurrentBusinessStatus(hours);
  const phone = settings.phone_e164 || "+923492568864";
  const callUrl = `tel:${phone}`;
  const whatsappUrl = `https://wa.me/${(settings.whatsapp_e164 || phone).replace(/\+/g, "")}?text=${encodeURIComponent(
    "Hello Yaqoob Enterprises, I would like to inquire about your services."
  )}`;
  const directionsUrl = SHOP_DIRECTIONS_URL;
  const gbpUrl = GOOGLE_BUSINESS_PROFILE_URL;
  const pageUrl = `${SITE_URL}/about`;
  const groupedHours = hours.length > 0 ? formatGroupedHours(hours) : [];
  const openingHoursSpecification = getOpeningHoursSpecification(hours);

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "About", item: pageUrl },
    ],
  };

  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#business`,
    sameAs: [GOOGLE_BUSINESS_PROFILE_URL],
    hasMap: SHOP_DIRECTIONS_URL,
    name: settings.business_name,
    telephone: phone,
    url: pageUrl,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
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
    openingHoursSpecification,
  };

  return (
    <div className="press">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbsSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(aboutSchema) }}
      />

      <StitchHeader settings={settings} statusText={statusText} />

      <main id="main-content">
        <PageHead title={`About ${settings.business_name}`} ink="cyan" figure="photocopying">
          <p>A printing and photocopy shop in Akhtar Colony, Karachi, and an authorized NADRA e-Sahulat counter.</p>
          <div className="page-head__actions">
            <TrackedLink eventName="whatsapp_click" href={whatsappUrl} rel="noopener noreferrer" target="_blank" className="btn btn--key btn--big">
              <BrandIcon name="whatsapp" size={18} badge={false} /> Chat on WhatsApp
            </TrackedLink>
            <TrackedLink eventName="call_click" href={callUrl} className="btn btn--line btn--big">
              <Phone size={18} aria-hidden="true" /> {settings.phone_display || phone}
            </TrackedLink>
          </div>
        </PageHead>

        <section className="band hours">
          <div className="wrap directory__group">
            <h2>Shop details</h2>
            <dl>
              <div><dt>Address</dt><dd>{settings.address}</dd></div>
              <div><dt>Phone and WhatsApp</dt><dd>{settings.phone_display}</dd></div>
              {groupedHours.length > 0 ? groupedHours.map((group) => (
                <div key={group.label}><dt>{group.label}</dt><dd>{group.time}</dd></div>
              )) : <div><dt>Hours</dt><dd>Confirm today’s hours before visiting.</dd></div>}
              <div><dt>At the counter</dt><dd>Printing equipment and a NADRA e-Sahulat terminal</dd></div>
              <div><dt>Find us online</dt><dd><a className="link" href={directionsUrl} target="_blank" rel="noopener noreferrer">Open in Google Maps</a> <a className="link" href={gbpUrl} target="_blank" rel="noopener noreferrer">Google Business Profile</a></dd></div>
            </dl>
          </div>
        </section>
      </main>

      <StitchFooter settings={settings} statusText={statusText} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
