import { PrintingServiceHero } from "@/components/printing-service-hero";
import { PrintingOrderDetails } from "@/components/printing-order-details";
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
  title: "Printing in Akhtar Colony Karachi",
  description:
    "Black-and-white and color printing in Akhtar Colony, Karachi. Bulk school, college, and university notes and assignments at discounted rates.",
  alternates: {
    canonical: `${SITE_URL}/printing`,
  },
  openGraph: {
    title: "Printing Services in Akhtar Colony, Karachi | Yaqoob Enterprises",
    description:
      "School, college and university notes and assignment printing in Akhtar Colony, Karachi. Open 24 hours; ask about bulk rates.",
    url: `${SITE_URL}/printing`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Printing Services in Akhtar Colony, Karachi | Yaqoob Enterprises",
    description:
      "School, college and university notes and assignment printing in Akhtar Colony, Karachi. Open 24 hours; ask about bulk rates.",
  },
};

const PRINTING_FAQS = [
  {
    q: "Which paper sizes are available?",
    a: "A4, A3 and Legal options are listed in our rates. Confirm the size and paper for your file on WhatsApp.",
  },
  {
    q: "Can I print in colour or double-sided?",
    a: "Yes. Choose black-and-white or colour, and single- or double-sided printing.",
  },
  {
    q: "Can I collect late or request delivery?",
    a: "The shop is open 24 hours. Confirm your ready time or local delivery location and charges on WhatsApp.",
  },
];

const JOBS: JobItem[] = [
  { title: "Black and white", note: "Forms, letters and everyday paperwork." },
  { title: "Colour printing", note: "Diagrams, certificates and presentations.", href: "/color-printing", linkLabel: "Colour printing details" },
  { title: "Notes and assignments", note: "Handouts, past papers and study notes.", href: "/notes-printing", linkLabel: "Student notes guide" },
  { title: "Projects and reports", note: "Colour covers, neat stapling and binding." },
  { title: "Office printing", note: "Meeting handouts and collated sets.", href: "/office-printing", linkLabel: "Office printing details" },
  { title: "Bulk orders", note: "Class packs and larger document runs.", href: "/bulk-printing", linkLabel: "Bulk printing details" },
];

export default async function PrintingPage() {
  const { settings, hours } = await getSiteData();
  const statusText = getCurrentBusinessStatus(hours);
  const phone = settings.phone_e164 || "+923492568864";
  const whatsappUrl = `https://wa.me/${(settings.whatsapp_e164 || phone).replace(/\+/g, "")}?text=${encodeURIComponent(
    "Hello Yaqoob Enterprises, I want to print a document. Here is my requirement: ",
  )}`;
  const pageUrl = `${SITE_URL}/printing`;

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Printing", item: pageUrl },
    ],
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Printing Services in Akhtar Colony, Karachi",
    serviceType: "Laser Printing Services",
    description:
      "Black-and-white and color printing, plus quality bulk notes and assignment printing at discounted rates in Akhtar Colony, Karachi.",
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
    mainEntity: PRINTING_FAQS.map((faq) => ({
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
          title="Printing in Akhtar Colony, Karachi"
          description="B&W and colour printing in Akhtar Colony. Open 24 hours. Send your file on WhatsApp."
          whatsappUrl={whatsappUrl}
          figure="printing"
          ink="cyan"
        />
        <JobList title="Print for study, work and everyday life" items={JOBS} />
        <PrintingOrderDetails />
        <FaqList title="Questions about printing" items={PRINTING_FAQS} />
      </main>

      <StitchFooter settings={settings} statusText={statusText} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
