import { PrintingOrderDetails } from "@/components/printing-order-details";
import { PrintingServiceHero } from "@/components/printing-service-hero";
import type { Metadata } from "next";
import { FaqList } from "@/components/press/faq-list";
import { JobList, type JobItem } from "@/components/press/job-list";
import { StitchHeader } from "@/components/stitch-header";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { getCurrentBusinessStatus, getSiteData } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { SHOP_LOCATION } from "@/lib/business-links";
import { serializeJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Bulk Printing & Photocopying in Karachi",
  description:
    "Quality bulk printing and photocopying in Akhtar Colony, Karachi. Discounted rates for school, college, and university notes and assignments.",
  alternates: {
    canonical: `${SITE_URL}/bulk-printing`,
  },
  openGraph: {
    title: "Bulk Printing & Copying in Karachi | Yaqoob Enterprises",
    description:
      "Bulk notes and assignment printing for schools, colleges, and universities at discounted rates compared with market prices.",
    url: `${SITE_URL}/bulk-printing`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bulk Printing & Copying in Karachi | Yaqoob Enterprises",
    description:
      "Quality bulk printing and photocopying in Akhtar Colony, Karachi, at discounted rates.",
  },
};

const BULK_FAQS = [
  {
    q: "Why should customers contact you before visiting for bulk orders?",
    a: "Send your file, quantity, and print options on WhatsApp. We will confirm the rate and pickup time before you visit.",
  },
  {
    q: "What counts as a bulk printing or photocopying order?",
    a: "Bulk orders include notes, assignments, handouts, and office documents. Send us the quantity and we will confirm the price.",
  },
  {
    q: "How do you calculate bulk pricing?",
    a: "Bulk rates are discounted compared with market prices. The final quote depends on quantity and print options; we confirm it before printing.",
  },
  {
    q: "How can I collect a bulk order?",
    a: "Message us to confirm the pickup time. You can also ask whether delivery is available for your location.",
  },
];

const JOBS: JobItem[] = [
  { title: "Office documents" },
  { title: "School and coaching packs" },
  { title: "College and university" },
  { title: "Organisation handouts" },
  { title: "Large student projects" },
  { title: "Complete document sets" },
];

export default async function BulkPrintingPage() {
  const { settings, hours } = await getSiteData();
  const statusText = getCurrentBusinessStatus(hours);
  const phone = settings.phone_e164 || "+923492568864";
  const whatsappUrl = `https://wa.me/${(settings.whatsapp_e164 || phone).replace(/\+/g, "")}?text=${encodeURIComponent(
    "Hello Yaqoob Enterprises, I have a bulk printing / photocopying requirement. Total pages and details: ",
  )}`;
  const pageUrl = `${SITE_URL}/bulk-printing`;

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Bulk Printing",
        item: pageUrl,
      },
    ],
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Bulk Printing & Bulk Photocopy in Akhtar Colony, Karachi",
    serviceType: "Commercial Volume Printing",
    description:
      "Quality bulk printing and photocopying for schools, colleges, and universities in Akhtar Colony, Karachi, at discounted rates.",
    url: pageUrl,
    provider: {
      "@type": "LocalBusiness",
      name: settings.business_name,
      telephone: phone,
      address: {
        "@type": "PostalAddress",
        streetAddress: settings.address,
        addressLocality: "Karachi",
        addressRegion: "Sindh",
        postalCode: SHOP_LOCATION.postalCode,
        addressCountry: "PK",
      },
    },
    areaServed: {
      "@type": "Place",
      name: "Akhtar Colony, Karachi",
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: BULK_FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };

  return (
    <div className="press">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbsSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
      />

      <StitchHeader settings={settings} statusText={statusText} />

      <main id="main-content">
        <PrintingServiceHero
          settings={settings}
          title="Bulk printing & photocopying"
          description="Class packs, office documents and complete sets. Share your file, quantity and deadline for a quote."
          whatsappUrl={whatsappUrl}
          actionLabel="Get a bulk quote"
          figure="bulk-printing"
          ink="cyan"
        />
        <JobList title="Print more, keep it organised" items={JOBS} />
        <PrintingOrderDetails currentPath="/bulk-printing" />
        <FaqList title="Questions about bulk orders" items={BULK_FAQS} />
      </main>

      <StitchFooter settings={settings} statusText={statusText} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
