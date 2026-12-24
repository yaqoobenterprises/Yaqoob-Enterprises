import type { Metadata } from "next";
import { LocalBusinessSchema } from "@/components/local-business-schema";
import { PublicDataNotice } from "@/components/public-data-notice";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchHeader } from "@/components/stitch-header";
import { StitchHero } from "@/components/stitch-hero";
import { StitchQuickRequest } from "@/components/stitch-quick-request";
import { RatesPreview } from "@/components/rates-preview";
import { StitchServices } from "@/components/stitch-services";
import { StitchVisitShop } from "@/components/stitch-visit-shop";
import { businessLocationLabel } from "@/lib/business-display";
import { getCurrentBusinessStatus, getSiteData } from "@/lib/data";
import { SITE_URL, SUPABASE_URL } from "@/lib/env";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteData();
  const title = `Yaqoob Enterprises | Printing & Photocopy, Karachi`;
  const description = `Printing, photocopying, notes, passport photos and NADRA e-Sahulat at ${settings.business_name} in Akhtar Colony, Karachi.`;

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: SITE_URL,
    },
    openGraph: {
      title,
      description,
      url: SITE_URL,
      siteName: settings.business_name,
      locale: "en_PK",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function HomePage() {
  const { settings, hours, categories, coverage, gallery, services, isFallback } = await getSiteData();
  const featuredImage = gallery.find((image) => image.is_featured && image.media_kind === "real");
  const imageUrl = featuredImage
    ? `${SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/public/shop-media/${featuredImage.storage_path}`
    : "/brand/logo-horizontal.svg";
  const schemaImageUrl = featuredImage ? imageUrl : "/brand/logo-horizontal.svg";
  const hoursText = getCurrentBusinessStatus(hours);
  const locationLabel = businessLocationLabel(settings.address);

  return (
    <div id="home-page" className="press">
      <LocalBusinessSchema
        settings={settings}
        hours={hours}
        coverage={coverage}
        categories={categories}
        imageUrl={schemaImageUrl}
        isFallback={isFallback}
      />

      <StitchHeader settings={settings} statusText={hoursText} />
      {isFallback && <PublicDataNotice />}

      <main id="main-content">
        <StitchHero
          settings={settings}
          statusText={hoursText}
          locationLabel={locationLabel}
        />
        <StitchServices categories={categories} />
        <StitchQuickRequest settings={settings} services={services} />
        <RatesPreview settings={settings} />
        <StitchVisitShop settings={settings} statusText={hoursText} hours={hours} gallery={gallery} locationLabel={locationLabel} />
      </main>

      <StitchFooter settings={settings} statusText={hoursText} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
