import type { Metadata } from "next";
import { PrintingServiceHero } from "@/components/printing-service-hero";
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
  title: "NADRA Biometrics in Akhtar Colony",
  description:
    "NADRA e-Sahulat biometrics in Akhtar Colony, Karachi for vehicle transfers, FBR Sales Tax and PSW. Call to confirm requirements.",
  alternates: {
    canonical: `${SITE_URL}/nadra-esahulat`,
  },
  openGraph: {
    title: "NADRA e-Sahulat Biometric Verification in Akhtar Colony, Karachi | Yaqoob Enterprises",
    description:
      "Authorized NADRA e-Sahulat biometric verification in Akhtar Colony, Karachi. Vehicle transfer biometric, FBR, and PSW verifications. Call before visiting.",
    url: `${SITE_URL}/nadra-esahulat`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NADRA e-Sahulat Biometric Verification in Akhtar Colony, Karachi | Yaqoob Enterprises",
    description:
      "Authorized NADRA e-Sahulat biometric verification in Akhtar Colony, Karachi. Vehicle transfer biometric, FBR, and PSW verifications.",
  },
};

const ESAHULAT_FAQS = [
  {
    q: "Is Yaqoob Enterprises the official NADRA head office or registration centre?",
    a: "No. Yaqoob Enterprises is an authorized local NADRA e-Sahulat franchise counter operated in Akhtar Colony, Karachi. We provide biometric verification and payment services permitted under the official e-Sahulat network. We do not issue new CNICs, NICOPs, or family registration certificates (which require an official NADRA Mega Center / Executive Office).",
  },
  {
    q: "What should I bring for Vehicle / ETO biometric verification?",
    a: "Please bring your original physical CNIC (or Smart Card) in readable condition, the registered vehicle's registration number, and the active SIM card/phone registered in your name to receive the OTP if required by the provincial excise authority.",
  },
  {
    q: "Can biometric verification fail due to authority server downtime?",
    a: "Yes. Biometric verification relies on live network connectivity with the central NADRA and respective departmental servers (e.g. Excise ETO, FBR IRIS, or PSW). Server outages or scheduled maintenance can occasionally cause temporary delays. We strongly recommend messaging or calling us before you visit to check current server status.",
  },
  {
    q: "Do you guarantee government approval of my case?",
    a: "No. Our role is solely to authenticate fingerprints and transmit biometric verification signals through the authorized e-Sahulat terminal. Final regulatory approval, tax status, or vehicle ownership transfer is determined strictly by the relevant department (Excise, FBR, Customs PSW).",
  },
];

const CASES: JobItem[] = [
  { title: "General biometric verification", note: "Bring your original CNIC or Smart Card and an active phone number." },
  { title: "Vehicle / ETO biometric verification", note: "Bring the buyer or seller’s original CNIC, vehicle registration number and excise transaction tracking ID." },
  { title: "FBR Sales Tax biometric verification", note: "Bring the principal individual or director’s original CNIC, NTN number and FBR IRIS reference." },
  { title: "Pakistan Single Window (PSW) biometric", note: "Bring the subscribed user’s original CNIC, PSW reference or challan number and registered mobile." },
];

export default async function NadraEsahulatPage() {
  const { settings, hours } = await getSiteData();
  const statusText = getCurrentBusinessStatus(hours);
  const phone = settings.phone_e164 || "+923492568864";
  const whatsappUrl = `https://wa.me/${(settings.whatsapp_e164 || phone).replace(/\+/g, "")}?text=${encodeURIComponent(
    "Hello Yaqoob Enterprises, I want to confirm biometric verification / e-Sahulat server status. My case is: "
  )}`;
  const pageUrl = `${SITE_URL}/nadra-esahulat`;

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "NADRA e-Sahulat", item: pageUrl },
    ],
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "NADRA e-Sahulat Biometric Verification in Akhtar Colony, Karachi",
    serviceType: "Biometric Verification Services",
    description:
      "Authorized local NADRA e-Sahulat biometric verification assistance covering general biometric, Vehicle/ETO transfer, FBR Sales Tax, and PSW cases in Akhtar Colony, Karachi.",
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
    mainEntity: ESAHULAT_FAQS.map((faq) => ({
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
          title="NADRA e-Sahulat Biometrics"
          description="Biometric verification for vehicle transfer, FBR, PSW and general cases. Check the system status before you travel."
          whatsappUrl={whatsappUrl}
          actionLabel="Check status on WhatsApp"
          figure="nadra-esahulat"
          ink="key"
        />
        <JobList title="Verifications we handle, and what to bring" items={CASES}>
          <p className="fine-print">
            <strong>Our role:</strong> Yaqoob Enterprises is an authorized local NADRA e-Sahulat service counter, not NADRA head office. We authenticate fingerprints for eligible external authority workflows (Vehicle ETO, FBR, PSW). System availability and final approvals depend strictly on the respective authority.
          </p>
        </JobList>
        <FaqList title="Questions about e-Sahulat" items={ESAHULAT_FAQS} />
      </main>

      <StitchFooter settings={settings} statusText={statusText} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
