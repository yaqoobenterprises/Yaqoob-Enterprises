"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import type { BusinessSettings, Service, ServiceCategory } from "@/lib/types";
import { whatsappUrl } from "@/lib/data";

const STATUS_LABELS: Record<string, string | undefined> = {
  active: undefined,
  appointment_only: "Book first",
  coming_soon: "Coming soon",
  temporarily_unavailable: "Check first",
};

interface ServicesCatalogViewProps {
  categories: ServiceCategory[];
  services: Service[];
  settings: BusinessSettings;
  statusText: string;
}

export function ServicesCatalogView({
  categories,
  services,
  settings,
  statusText,
}: ServicesCatalogViewProps) {
  const [searchQuery, setSearchQuery] = useState("");

  // Map each service to its category for URL generation
  const categoryMap = useMemo(() => {
    const map = new Map<string, ServiceCategory>();
    for (const cat of categories) {
      map.set(cat.id, cat);
    }
    return map;
  }, [categories]);

  // Filtered services
  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      // 1. Status check: ignore hidden
      if (service.status === "hidden") return false;

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const cat = categoryMap.get(service.category_id);
        const matchTitle = service.title.toLowerCase().includes(query);
        const matchShortDesc = (service.short_description || "").toLowerCase().includes(query);
        const matchDetailDesc = (service.detailed_description || "").toLowerCase().includes(query);
        const matchReqs = (service.requirements || []).some((r) => r.toLowerCase().includes(query));
        const matchCat = (cat?.title || "").toLowerCase().includes(query);

        // Aliases / common search terms
        const aliases = [
          "nadra", "fbr", "psw", "eto", "police", "biometric", "passport", "photo",
          "ticket", "train", "flight", "airline", "bus", "railway", "print", "photocopy",
          "scan", "typing", "cv", "resume", "stamp", "affidavit", "rent", "agreement",
          "bill", "money", "cash", "admission", "job", "challan"
        ];
        const matchesAlias = aliases.some(
          (alias) => alias.includes(query) && (service.title.toLowerCase().includes(alias) || (service.short_description || "").toLowerCase().includes(alias))
        );

        return matchTitle || matchShortDesc || matchDetailDesc || matchReqs || matchCat || matchesAlias;
      }

      return true;
    });
  }, [services, searchQuery, categoryMap]);

  function getServiceUrl(service: Service) {
    const cat = categoryMap.get(service.category_id);
    const catSlug = cat?.slug || "general";
    return `/services/${catSlug}/${service.slug}`;
  }

  const shown = categories
    .map((category) => ({ category, items: filteredServices.filter((service) => service.category_id === category.id) }))
    .filter((group) => group.items.length > 0);

  return (
    <main id="main-content">
      <section className="band band--cyan page-head">
        <div className="wrap">
          <div className="page-head__copy">
            <h1>Services</h1>
            <p>Printing, copying, forms, tickets, payments and e-Sahulat biometrics, all at one counter.</p>
            <div className="finder" role="search">
              <Search size={20} aria-hidden="true" />
              <input
                id="services-search-input"
                type="text"
                value={searchQuery}
                aria-label="Search services"
                placeholder="Search services"
                onChange={(event) => setSearchQuery(event.target.value)}
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery("")} aria-label="Clear search"><X size={18} aria-hidden="true" /></button>
              )}
            </div>
            <p className="page-head__meta">Authorized e-Sahulat franchise. {statusText.replace(" · ", ", ")}</p>
          </div>
        </div>
      </section>

      <section className="band directory">
        <div className="wrap">
          {shown.length === 0 && (
            <div className="directory__none" role="status">
              <h2>{searchQuery ? <>No services match “{searchQuery}”</> : "No services are available right now"}</h2>
              <p>Try another word, or ask us about it on WhatsApp.</p>
              <div>
                <button type="button" className="btn btn--line" onClick={() => setSearchQuery("")}>Show all services</button>
                <a className="btn btn--key" href={whatsappUrl(settings.whatsapp_e164, `Hello ${settings.business_name}, I am looking for assistance with: ${searchQuery}`)} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
              </div>
            </div>
          )}
          {shown.map(({ category, items }) => (
            <div className="directory__group" key={category.id}>
              <h2><Link href={`/services/${category.slug}`}>{category.title}</Link></h2>
              <ul>
                {items.map((service) => (
                  <li key={service.id} id={`service-card-${service.slug}`} className="service-directory-item">
                    <Link href={getServiceUrl(service)}>
                      <h3>{service.title}</h3>
                      {STATUS_LABELS[service.status] && <span className="tag">{STATUS_LABELS[service.status]}</span>}
                      {service.short_description && <p>{service.short_description}</p>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="band band--desk ask">
        <div className="wrap">
          <h2>Need something that isn’t listed?</h2>
          <a className="btn btn--key btn--big" href={whatsappUrl(settings.whatsapp_e164, `Hello ${settings.business_name}, I need help with a custom service or portal inquiry.`)} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
        </div>
      </section>
    </main>
  );
}
