import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqList } from "@/components/press/faq-list";
import { PageHead } from "@/components/press/page-head";
import { TrackedLink } from "@/components/tracked-link";
import { PublicDataNotice } from "@/components/public-data-notice";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchHeader } from "@/components/stitch-header";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { businessCity } from "@/lib/business-display";
import {
  getCurrentBusinessStatus,
  getPublicServicePaths,
  getServiceBySlugs,
  getSiteData,
  whatsappUrl,
} from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { getCustomerServiceModes } from "@/lib/service-availability";
import { getServiceSeo } from "@/lib/service-seo";
import { serializeJsonLd } from "@/lib/structured-data";

function statusLabel(status: string) {
  if (status === "active") return "Available";
  if (status === "appointment_only") return "Book first";
  if (status === "coming_soon") return "Coming soon";
  if (status === "temporarily_unavailable") return "Temporarily paused";
  return "Check first";
}

function serviceAction(status: string, title: string, businessName: string) {
  if (status === "active") {
    return {
      message: `Hello ${businessName}, I want to ask about ${title}. My requirement is: `,
    };
  }
  if (status === "appointment_only") {
    return {
      message: `Hello ${businessName}, I want to book or confirm ${title}. `,
    };
  }
  if (status === "coming_soon") {
    return {
      message: `Hello ${businessName}, please tell me when ${title} will be available. `,
    };
  }
  if (status === "temporarily_unavailable") {
    return {
      message: `Hello ${businessName}, please tell me when ${title} will be available again. `,
    };
  }
  return {
    message: `Hello ${businessName}, please confirm the current availability of ${title}. `,
  };
}

export async function generateStaticParams() {
  const paths = await getPublicServicePaths();
  return paths.map(({ categorySlug, serviceSlug }) => ({ slug: categorySlug, serviceSlug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; serviceSlug: string }>;
}): Promise<Metadata> {
  const { slug, serviceSlug } = await params;
  const [match, site] = await Promise.all([
    getServiceBySlugs(slug, serviceSlug),
    getSiteData(),
  ]);
  if (!match) return {};
  const seo = getServiceSeo(match.category, match.service, site.settings);

  return {
    title: { absolute: seo.title },
    description: seo.description,
    keywords: seo.keywords,
    alternates: { canonical: seo.canonicalPath },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      locale: "en_PK",
      siteName: site.settings.business_name,
      url: seo.canonicalPath,
      title: seo.title,
      description: seo.description,
      images: [{
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${match.service.title} — ${site.settings.business_name}`,
      }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: ["/opengraph-image"],
    },
  };
}

export default async function PublicServicePage({
  params,
}: {
  params: Promise<{ slug: string; serviceSlug: string }>;
}) {
  const { slug, serviceSlug } = await params;
  const [match, site] = await Promise.all([
    getServiceBySlugs(slug, serviceSlug),
    getSiteData(),
  ]);
  if (!match) notFound();

  const { category, service } = match;
  const seo = getServiceSeo(category, service, site.settings);
  const statusText = getCurrentBusinessStatus(site.hours);
  const modes = getCustomerServiceModes(service);
  const action = site.isFallback
    ? { message: `Hello ${site.settings.business_name}, please confirm current availability for ${service.title}.` }
    : serviceAction(service.status, service.title, site.settings.business_name);
  const relatedServices = (category.services || []).filter((item) => item.id !== service.id).slice(0, 4);
  const pageUrl = `${SITE_URL.replace(/\/$/, "")}${seo.canonicalPath}`;
  const city = businessCity(site.settings.address);
  const serviceAreas = [
    { "@type": "City", name: city },
    ...site.coverage.slice(0, 12).map((area) => ({ "@type": "Place", name: area.name })),
  ];

  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: category.title, item: `${SITE_URL}/services/${category.slug}` },
      { "@type": "ListItem", position: 3, name: service.title, item: pageUrl },
    ],
  };

  const serviceData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: service.title,
    serviceType: service.title,
    description: seo.description,
    url: pageUrl,
    areaServed: serviceAreas,
    provider: {
      "@type": "LocalBusiness",
      "@id": `${SITE_URL}/#business`,
      name: site.settings.business_name,
      telephone: site.settings.phone_e164,
      address: {
        "@type": "PostalAddress",
        streetAddress: site.settings.address,
        addressLocality: city,
        addressRegion: "Sindh",
        addressCountry: "PK",
      },
    },
  };

  const faqData =
    seo.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: seo.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }
      : null;

  return (
    <div className="press">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbData) }} />
      {!site.isFallback && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(serviceData) }} />}
      {!site.isFallback && faqData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqData) }} />}
      <StitchHeader settings={site.settings} statusText={statusText} />
      {site.isFallback && <PublicDataNotice />}
      <main id="main-content">
        <PageHead title={seo.heading} ink={category.slug === "biometric" ? "key" : "cyan"} figure={category.slug === "biometric" ? "nadra-esahulat" : service.slug === "passport-size-photos" ? "photo-printing" : category.slug === "printing-photos" ? "color-printing" : undefined}>
          <p>{service.short_description || seo.description}</p>
          <div className="page-head__actions">
            <TrackedLink className={`btn btn--big ${category.slug === "biometric" ? "btn--yellow" : "btn--key"}`} eventName="whatsapp_click" href={whatsappUrl(site.settings.whatsapp_e164, action.message)} target="_blank" rel="noopener noreferrer">
              Ask on WhatsApp
            </TrackedLink>
            <Link className="btn btn--line btn--big" href={`/services/${category.slug}`}>More in {category.title}</Link>
          </div>
          {service.status !== "active" && <p><span className="tag">{site.isFallback ? "Confirm availability" : statusLabel(service.status)}</span></p>}
        </PageHead>

        <div className="band detail">
          <div className="wrap detail__grid">
            {seo.commonRequests.length > 0 && (
              <section>
                <h2>What we do</h2>
                <ul className="ticks">{seo.commonRequests.map((item) => <li key={item}>{item}</li>)}</ul>
              </section>
            )}

            <div className="detail__side">
              {service.requirements?.length > 0 && (
                <section>
                  <h2>Bring with you</h2>
                  <ul className="ticks">{service.requirements.map((item) => <li key={item}>{item}</li>)}</ul>
                </section>
              )}
              {(modes.length > 0 || service.appointment_required) && (
                <section>
                  <h2>How you can use it</h2>
                  <ul className="ticks">
                    {modes.includes("Visit the shop") && <li>At the shop</li>}
                    {modes.includes("Shop pickup") && <li>Pickup</li>}
                    {modes.includes("Delivery") && <li>Delivery</li>}
                    {modes.includes("Doorstep appointment") && <li>Home visit</li>}
                    {service.appointment_required && <li>Appointment required</li>}
                  </ul>
                </section>
              )}
              {service.important_note && <p className="fine-print"><strong>Please note:</strong> {service.important_note}</p>}
            </div>

            {seo.officialContext && (
              <section className="seo-official-reference">
                <h2>{seo.officialContext.title}</h2>
                <p>{seo.officialContext.body}</p>
                <p className="fine-print">Official rules, eligibility and system availability are controlled by the relevant authority. This page is service information from {site.settings.business_name}, not an official government notice.</p>
                <a className="link" href={seo.officialContext.url} target="_blank" rel="noopener noreferrer">Read the {seo.officialContext.source} guidance</a>
              </section>
            )}
          </div>
        </div>

        {seo.faqs.length > 0 && <FaqList title="Questions" items={seo.faqs.map((faq) => ({ q: faq.question, a: faq.answer }))} />}

        {relatedServices.length > 0 && (
          <section className="band directory">
            <div className="wrap directory__group">
              <h2>Related services</h2>
              <ul>
                {relatedServices.map((item) => (
                  <li key={item.id}>
                    <Link href={`/services/${category.slug}/${item.slug}`}>
                      <h3>{item.title}</h3>
                      {item.short_description && <p>{item.short_description}</p>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
      <StitchFooter settings={site.settings} statusText={statusText} />
      <StitchFloatingActions settings={site.settings} whatsappMessage={action.message} />
    </div>
  );
}
