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
  title: "Photocopy & Color Copy in Karachi",
  description:
    "Black-and-white and color photocopying in Akhtar Colony, Karachi. Bulk notes and assignments for schools, colleges, and universities at discounted rates.",
  alternates: {
    canonical: `${SITE_URL}/photocopying`,
  },
  openGraph: {
    title: "Photocopy & Color Copy in Karachi | Yaqoob Enterprises",
    description:
      "Color and black-and-white copies for documents, notes, and assignments. Ask about discounted rates for bulk school, college, and university orders.",
    url: `${SITE_URL}/photocopying`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Photocopy & Color Copy in Karachi | Yaqoob Enterprises",
    description:
      "Color and black-and-white copies for documents, notes, and assignments. Ask about discounted bulk rates.",
  },
};

const PHOTOCOPY_FAQS = [
  {
    q: "Do you offer both black-and-white and color photocopying?",
    a: "Yes. We offer black-and-white and color photocopying.",
  },
  {
    q: "Can I get double-sided (back-to-back) photocopying?",
    a: "Yes. Single-sided and double-sided photocopying are available.",
  },
  {
    q: "Do you handle high-volume bulk photocopying for schools or offices?",
    a: "Yes. Bulk notes and assignments for schools, colleges, and universities are available at discounted rates. Message us with the quantity for a quote.",
  },
  {
    q: "What paper do you use for photocopying?",
    a: "A4 and Legal paper in 75 GSM and 80 GSM is available.",
  },
  {
    q: "Can I bring original documents, books, or identity cards for instant copying?",
    a: "Yes. Bring your document, ID, certificate, or book page to the counter.",
  },
];

const JOBS: JobItem[] = [
  { title: "Black and white" },
  { title: "Colour copies" },
  { title: "Document copies" },
  { title: "Notes and handouts" },
  { title: "Bulk copies" },
  { title: "Office copies" },
];

export default async function PhotocopyingPage() {
  const { settings, hours } = await getSiteData();
  const statusText = getCurrentBusinessStatus(hours);
  const phone = settings.phone_e164 || "+923492568864";
  const whatsappUrl = `https://wa.me/${(settings.whatsapp_e164 || phone).replace(/\+/g, "")}?text=${encodeURIComponent(
    "Hello Yaqoob Enterprises, I need photocopying services. Details: ",
  )}`;
  const pageUrl = `${SITE_URL}/photocopying`;

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Photocopying", item: pageUrl },
    ],
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Photocopying Services in Akhtar Colony, Karachi",
    serviceType: "Document copies",
    description:
      "Black-and-white and color photocopying for documents, notes, and assignments in Akhtar Colony, Karachi, including discounted bulk orders.",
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
    mainEntity: PHOTOCOPY_FAQS.map((faq) => ({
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
          title="Photocopying in Akhtar Colony"
          description="Bring your documents, notes or forms. Choose B&W or colour copies, with single- and double-sided options."
          whatsappUrl={whatsappUrl}
          figure="photocopying"
          ink="yellow"
        />
        <JobList title="Copies for everyday needs" items={JOBS} />
        <PrintingOrderDetails />
        <FaqList title="Questions about photocopying" items={PHOTOCOPY_FAQS} />
      </main>

      <StitchFooter settings={settings} statusText={statusText} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
