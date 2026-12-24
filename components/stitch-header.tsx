"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, Menu, X } from "lucide-react";
import { BrandIcon } from "@/components/brand-icon";
import { TrackedLink } from "@/components/tracked-link";
import type { BusinessSettings } from "@/lib/types";

interface StitchHeaderProps {
  settings: BusinessSettings;
  statusText: string;
}

const MENU = [
  { href: "/services", label: "Services" },
  { href: "/rates", label: "Rates" },
  { href: "/nadra-esahulat", label: "NADRA e-Sahulat" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function StitchHeader({ settings, statusText }: StitchHeaderProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [brandLead, ...brandRest] = settings.business_name.trim().split(/\s+/);
  const phone = settings.phone_e164 || "+923492568864";
  const whatsappLink = `https://wa.me/${(settings.whatsapp_e164 || phone).replace(/\+/g, "")}?text=${encodeURIComponent(
    `Hello ${settings.business_name}, I need assistance with a service.`,
  )}`;

  useEffect(() => {
    if (!open) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButtonRef.current?.focus();
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [open]);

  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined);

  return (
    <>
      <a className="press-skip" href="#main-content">Skip to main content</a>
      <header id="site-header" className="press-header">
        <div className="wrap press-header__row">
          <Link id="brand-logo-link" className="press-brand" href="/" onClick={() => setOpen(false)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-icon.svg" width={1076} height={668} alt="" />
            <span><b>{brandLead}</b> {brandRest.join(" ")}</span>
          </Link>

          <nav aria-label="Primary navigation" className="press-nav">
            {MENU.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={current(href)}>{label}</Link>
            ))}
          </nav>

          <div className="press-header__actions">
            <TrackedLink id="header-call-btn" className="btn btn--line" eventName="call_click" href={`tel:${phone}`}>
              <Phone size={17} aria-hidden="true" /> Call
            </TrackedLink>
            <TrackedLink id="header-whatsapp-btn" className="btn btn--key" eventName="whatsapp_click" href={whatsappLink} rel="noopener noreferrer" target="_blank">
              <BrandIcon name="whatsapp" size={17} badge={false} /> WhatsApp
            </TrackedLink>
            <button
              ref={menuButtonRef}
              id="mobileMenuBtn"
              type="button"
              aria-label={open ? "Close navigation" : "Open navigation"}
              aria-expanded={open}
              aria-controls="mobileDrawer"
              onClick={() => setOpen(!open)}
            >
              {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <div className="ink-progress" aria-hidden="true"><i /><i /><i /><i /></div>

        {open && (
          <nav id="mobileDrawer" aria-label="Mobile navigation" className="press-drawer">
            <div className="wrap">
              {[{ href: "/", label: "Home" }, ...MENU, { href: "/printing", label: "Printing" }, { href: "/photocopying", label: "Photocopying" }].map(({ href, label }) => (
                <Link key={href} href={href} aria-current={href === "/" ? (pathname === "/" ? "page" : undefined) : current(href)} onClick={() => setOpen(false)}>{label}</Link>
              ))}
              <p>{statusText.replace(" · ", ", ")}</p>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
