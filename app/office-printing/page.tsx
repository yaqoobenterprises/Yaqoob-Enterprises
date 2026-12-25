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
  title: "Office & Bulk Printing Karachi",
  description:
    "Bulk office printing and photocopying in Akhtar Colony, Karachi. Discounted rates for schools, colleges, universities, and business orders.",
  alternates: {
    canonical: `${SITE_URL}/office-printing`,
  },
  openGraph: {
    title: "Office & Institutional Printing in Karachi | Yaqoob Enterprises",
    description:
      "Office documents, notes, and assignments printed in bulk for local organizations at discounted rates.",
    url: `${SITE_URL}/office-printing`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Office & Institutional Printing in Karachi | Yaqoob Enterprises",
    description:
      "Bulk printing for schools, colleges, universities, and offices in Akhtar Colony, Karachi.",
  },
};

const OFFICE_FAQS = [
  {
    q: "Can businesses establish ongoing printing and photocopy accounts?",
    a: "Message us to discuss repeat printing or photocopying orders and confirm the schedule and rate.",
  },
  {
    q: "How soon can I collect a large office order?",
    a: "Send the file and quantity on WhatsApp. We will confirm the estimated pickup time before printing.",
  },
  {
    q: "Can you print legal and business documents?",
    a: "Yes. Send the document and quantity on WhatsApp, and we will confirm the print options and rate.",
  },
  {
    q: "Do you supply both standard A4 and Legal size paper for office documents?",
    a: "Yes. A4 and Legal paper in 75 GSM and 80 GSM is available.",
  },
];

const JOBS: JobItem[] = [
  { title: "Contracts and agreements" },
  { title: "Proposals and presentations" },
  { title: "Employee and HR forms" },
  { title: "Invoices and receipts" },
  { title: "Bulk office copies" },
  { title: "Meeting handouts" },
];

export default async function OfficePrintingPage() {
  const { settings, hours } = await getSiteData();
  const statusText = getCurrentBusinessStatus(hours);
  const phone = settings.phone_e164 || "+923492568864";
  const whatsappUrl = `https://wa.me/${(settings.whatsapp_e164 || phone).replace(/\+/g, "")}?text=${encodeURIComponent(
    "Hello Yaqoob Enterprises, I have an office / organizational printing requirement. Details: ",
  )}`;
  const pageUrl = `${SITE_URL}/office-printing`;

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Office Printing",
        item: pageUrl,
      },
    ],
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Office & Organizational Printing in Akhtar Colony, Karachi",
    serviceType: "Corporate Document Printing",
    description:
      "Bulk printing and photocopying for local offices, schools, colleges, and universities in Akhtar Colony, Karachi.",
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
    mainEntity: OFFICE_FAQS.map((faq) => ({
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
          title="Office printing in Karachi"
          description="Forms, reports and meeting handouts. Send your files; confirm paper, copies and ready time on WhatsApp."
          whatsappUrl={whatsappUrl}
          figure="office-printing"
          ink="key"
        />
        <JobList title="For your working day" items={JOBS} />
        <PrintingOrderDetails />
        <FaqList title="Questions about office printing" items={OFFICE_FAQS} />
      </main>

      <StitchFooter settings={settings} statusText={statusText} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
