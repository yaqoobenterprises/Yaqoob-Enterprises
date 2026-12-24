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
  title: "Notes & Assignment Printing in Karachi",
  description:
    "Bulk school, college, and university notes and assignment printing in Akhtar Colony, Karachi, at discounted rates. Open 24 hours.",
  alternates: {
    canonical: `${SITE_URL}/notes-printing`,
  },
  openGraph: {
    title: "Notes & Assignment Printing in Karachi | Yaqoob Enterprises",
    description:
      "Quality bulk notes and assignment printing for schools, colleges, and universities at discounted rates. Open 24 hours.",
    url: `${SITE_URL}/notes-printing`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Notes & Assignment Printing in Karachi | Yaqoob Enterprises",
    description:
      "Quality bulk notes and assignment printing for schools, colleges, and universities at discounted rates.",
  },
};

const NOTES_FAQS = [
  {
    q: "Can I print notes and assignments double-sided?",
    a: "Yes. Send your PDF, page range and number of sets. Tell us which pages need colour.",
  },
  {
    q: "Do you offer binding and bulk printing?",
    a: "Stapling, tape and spiral binding are available. Send your page count and sets for a bulk quote.",
  },
  {
    q: "Can I collect late or request delivery?",
    a: "The shop is open 24 hours in Akhtar Colony. Confirm your pickup time or local delivery charges on WhatsApp.",
  },
];

const JOBS: JobItem[] = [
  { title: "School notes", note: "Worksheets, revision and practice papers." },
  { title: "College notes", note: "Course notes and past-paper sets." },
  { title: "University handouts", note: "Lecture PDFs and slide handouts." },
  { title: "Assignments", note: "Colour covers and tidy finishing." },
  { title: "Class sets", note: "Copies for your class or study group." },
  { title: "Thesis and projects", note: "Print to your supplied format." },
];

export default async function NotesPrintingPage() {
  const { settings, hours } = await getSiteData();
  const statusText = getCurrentBusinessStatus(hours);
  const phone = settings.phone_e164 || "+923492568864";
  const whatsappUrl = `https://wa.me/${(settings.whatsapp_e164 || phone).replace(/\+/g, "")}?text=${encodeURIComponent(
    "Hello Yaqoob Enterprises, I want student notes / assignment printing. Here are my file details: ",
  )}`;
  const pageUrl = `${SITE_URL}/notes-printing`;

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Notes Printing",
        item: pageUrl,
      },
    ],
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Notes & Assignment Printing in Akhtar Colony, Karachi",
    serviceType: "Academic Document Printing",
    description:
      "School, college, and university notes printing, assignment printing, and past papers in Akhtar Colony, Karachi.",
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
    mainEntity: NOTES_FAQS.map((faq) => ({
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
          title="Notes & assignment printing in Karachi"
          description="Notes, assignments and handouts. Send your PDF; collect in Akhtar Colony or request local delivery."
          whatsappUrl={whatsappUrl}
          actionLabel="Send PDF on WhatsApp"
          figure="notes-printing"
          ink="yellow"
        />
        <JobList title="What are you printing?" items={JOBS} />
        <PrintingOrderDetails student />
        <FaqList title="Questions about notes" items={NOTES_FAQS} />
      </main>

      <StitchFooter settings={settings} statusText={statusText} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
