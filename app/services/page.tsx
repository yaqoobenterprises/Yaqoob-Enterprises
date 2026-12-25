import type { Metadata } from "next";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchHeader } from "@/components/stitch-header";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { ServicesCatalogView } from "@/components/services-catalog-view";
import { PublicDataNotice } from "@/components/public-data-notice";
import { getCurrentBusinessStatus, getSiteData } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { serializeJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Services Directory in Akhtar Colony",
  description:
    "Browse printing, documents, ticketing, e-Sahulat and other services in Akhtar Colony, Karachi.",
  alternates: {
    canonical: `${SITE_URL}/services`,
  },
  openGraph: {
    title: "Services in Akhtar Colony | Yaqoob Enterprises",
    description:
      "Browse printing, documents, ticketing, e-Sahulat and other services in Akhtar Colony, Karachi.",
    url: `${SITE_URL}/services`,
    type: "website",
  },
};

export default async function ServicesPage() {
  const { settings, hours, categories, services, isFallback } = await getSiteData();
  const statusText = getCurrentBusinessStatus(hours);

  // Structured data: ItemList of services
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Yaqoob Enterprises Services Directory",
    description:
      "Printing, documents, ticketing, e-Sahulat and other services in Akhtar Colony, Karachi.",
    url: `${SITE_URL}/services`,
    numberOfItems: services.filter((s) => s.status !== "hidden").length,
    itemListElement: services
      .filter((s) => s.status !== "hidden")
      .map((service, index) => {
        const cat = categories.find((c) => c.id === service.category_id);
        return {
          "@type": "ListItem",
          position: index + 1,
          name: service.title,
          description: service.short_description || service.detailed_description,
          url: `${SITE_URL}/services/${cat?.slug || "general"}/${service.slug}`,
        };
      }),
  };

  return (
    <div className="press">
      {!isFallback && <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />}
      <StitchHeader settings={settings} statusText={statusText} />
      {isFallback && <PublicDataNotice />}
      <ServicesCatalogView
        categories={categories}
        services={services}
        settings={settings}
        statusText={statusText}
      />
      <StitchFooter settings={settings} statusText={statusText} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
