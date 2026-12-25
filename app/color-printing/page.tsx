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
  title: "Color Printing & Copies Karachi",
  description:
    "Color printing and photocopies for notes, assignments and office documents in Akhtar Colony, Karachi. Ask for bulk-printing rates.",
  alternates: {
    canonical: `${SITE_URL}/color-printing`,
  },
  openGraph: {
    title: "Color Printing & Photocopying in Karachi | Yaqoob Enterprises",
    description:
      "Color printing and color photocopies for school, college, and university work. Ask about discounted rates for bulk orders.",
    url: `${SITE_URL}/color-printing`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Color Printing & Photocopying in Karachi | Yaqoob Enterprises",
    description:
      "Color printing and photocopying for assignments, notes, and documents in Akhtar Colony, Karachi.",
  },
};

const COLOR_FAQS = [
  {
    q: "What digital formats are best for color printing?",
    a: "PDF is recommended. JPG, PNG, and Word files are also accepted.",
  },
  {
    q: "Can you photocopy a color certificate or diagram?",
    a: "Yes. We make color copies of certificates, logos, and educational diagrams.",
  },
  {
    q: "What paper do you recommend for color presentations and certificates?",
    a: "We use 80 GSM paper for standard prints. Ask us about heavier paper for certificates.",
  },
  {
    q: "Can I print just one or two color pages from a large document?",
    a: "Yes. Tell us which pages you need in color; we can print the rest in black-and-white.",
  },
];

const JOBS: JobItem[] = [
  { title: "Certificates" },
  { title: "Presentations" },
  { title: "Assignments and projects" },
  { title: "Colour forms" },
  { title: "Colour photocopying" },
  { title: "Office manuals" },
];

export default async function ColorPrintingPage() {
  const { settings, hours } = await getSiteData();
  const statusText = getCurrentBusinessStatus(hours);
  const phone = settings.phone_e164 || "+923492568864";
  const whatsappUrl = `https://wa.me/${(settings.whatsapp_e164 || phone).replace(/\+/g, "")}?text=${encodeURIComponent(
    "Hello Yaqoob Enterprises, I need color printing / color photocopy. My requirement is: ",
  )}`;
  const pageUrl = `${SITE_URL}/color-printing`;

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Color Printing",
        item: pageUrl,
      },
    ],
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Color Printing & Color Photocopy in Akhtar Colony, Karachi",
    serviceType: "Color Laser Printing",
    description:
      "Color printing and photocopying in Akhtar Colony, Karachi, including school, college, and university notes and assignments.",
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
    mainEntity: COLOR_FAQS.map((faq) => ({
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
          title="Colour printing in Karachi"
          description="Colour documents, diagrams and presentations. Send your file and choose paper options from our rate list."
          whatsappUrl={whatsappUrl}
          figure="color-printing"
          ink="magenta"
        />
        <JobList title="Colour for your documents" items={JOBS} />
        <PrintingOrderDetails currentPath="/color-printing" />
        <FaqList title="Questions about colour printing" items={COLOR_FAQS} />
      </main>

      <StitchFooter settings={settings} statusText={statusText} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
