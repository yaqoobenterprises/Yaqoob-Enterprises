import Link from "next/link";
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
  title: "Passport Photos in Karachi",
  description:
    "Passport-size photos with white or blue backgrounds in Akhtar Colony, Karachi. Photo printing for forms, documents, and personal use.",
  alternates: {
    canonical: `${SITE_URL}/photo-printing`,
  },
  openGraph: {
    title: "Photo Printing & Passport Size Photos Karachi | Yaqoob Enterprises",
    description:
      "Passport-size photos with white or blue backgrounds and standard photo prints in Akhtar Colony, Karachi.",
    url: `${SITE_URL}/photo-printing`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Photo Printing & Passport Size Photos Karachi | Yaqoob Enterprises",
    description:
      "Passport-size photos with white or blue backgrounds in Akhtar Colony, Karachi.",
  },
};

const PHOTO_FAQS = [
  {
    q: "Can I send an existing portrait on WhatsApp?",
    a: "Send a clear portrait and the required size on WhatsApp. Ask us to confirm the photo and timing before visiting.",
  },
  {
    q: "Do you provide both white and blue background options?",
    a: "Yes. Pakistani CNIC and passport renewals generally require a white background, while certain school admissions, visa forms, and licenses specify a blue background. We format your photos to meet the exact specification.",
  },
  {
    q: "Can I send an existing phone picture on WhatsApp for passport photo printing?",
    a: "Yes! If you already have a well-lit, front-facing portrait on your smartphone, you can send it to us via WhatsApp at +92 349 2568864. We will digitally replace the background with clean white or blue, adjust the aspect ratio, and print the sheets.",
  },
  {
    q: "Do you offer standard high-resolution photo prints for memories or frames?",
    a: "Yes. In addition to ID and passport photos, we produce standard photo prints on glossy and semi-gloss photo media for personal frames, certificates, and memory albums.",
  },
];

const JOBS: JobItem[] = [
  { title: "White background" },
  { title: "Blue background" },
  { title: "Photo prints" },
  { title: "Background editing" },
  { title: "Photo sheets" },
];

export default async function PhotoPrintingPage() {
  const { settings, hours } = await getSiteData();
  const statusText = getCurrentBusinessStatus(hours);
  const phone = settings.phone_e164 || "+923492568864";
  const whatsappUrl = `https://wa.me/${(settings.whatsapp_e164 || phone).replace(/\+/g, "")}?text=${encodeURIComponent(
    "Hello Yaqoob Enterprises, I need passport-size photos / photo printing. Details: ",
  )}`;
  const pageUrl = `${SITE_URL}/photo-printing`;

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Photo Printing",
        item: pageUrl,
      },
    ],
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Photo Printing & Passport Photos in Akhtar Colony, Karachi",
    serviceType: "Passport and Photo Printing",
    description:
      "Urgent passport-size photos and high-resolution photo printing in Akhtar Colony, Karachi.",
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
    mainEntity: PHOTO_FAQS.map((faq) => ({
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
          title="Passport photos & photo prints"
          description="White or blue backgrounds, photo sheets and standard prints. Share your required size before ordering."
          whatsappUrl={whatsappUrl}
          actionLabel="Ask about photos"
          figure="photo-printing"
          ink="cyan"
        />
        <JobList title="Choose your photo format" items={JOBS}>
          <p className="jobs__links">
            <Link className="link" href="/rates">Photo sizes and rates</Link>
            <Link className="link" href="/contact">Shop and delivery</Link>
          </p>
        </JobList>
        <FaqList title="Questions about photos" items={PHOTO_FAQS} />
      </main>

      <StitchFooter settings={settings} statusText={statusText} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
