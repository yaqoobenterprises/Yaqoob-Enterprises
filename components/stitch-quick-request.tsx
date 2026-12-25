"use client";

import { useState, type FormEvent } from "react";
import { TrackedLink } from "@/components/tracked-link";
import { BrandIcon } from "@/components/brand-icon";
import { CustomSelect } from "@/components/custom-select";
import type { BusinessSettings, Service } from "@/lib/types";

interface StitchQuickRequestProps {
  settings: BusinessSettings;
  services?: Service[];
}

const FALLBACK_SERVICE_OPTIONS = [
  "Printing",
  "Photocopying",
  "Color printing",
  "Notes and assignments",
  "Bulk printing",
  "Passport photos",
  "NADRA e-Sahulat",
  "Other",
];

export function StitchQuickRequest({
  settings,
  services = [],
}: StitchQuickRequestProps) {
  const serviceOptions = services
    .filter((service) => service.status !== "hidden")
    .map((service) => service.title);
  const options =
    serviceOptions.length > 0 ? serviceOptions : FALLBACK_SERVICE_OPTIONS;
  const defaultService =
    serviceOptions.find((title) => title.toLowerCase().includes("printing")) ||
    options[0] ||
    "Printing";
  const [userName, setUserName] = useState("");
  const [userService, setUserService] = useState("");
  const [userRequirement, setUserRequirement] = useState("");
  const selectedService = options.includes(userService)
    ? userService
    : defaultService;

  const message = [
    "Hello Yaqoob Enterprises, I need help with " + selectedService + ".",
    "Name: " + userName.trim(),
    "Requirement: " + userRequirement.trim(),
  ].join("\n");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const phone = (settings.whatsapp_e164 || "+923492568864").replace(
      /[^0-9]/g,
      "",
    );
    const payload = JSON.stringify({
      eventName: "whatsapp_click",
      pagePath: window.location.pathname,
    });

    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/analytics",
        new Blob([payload], { type: "application/json" }),
      );
    } else {
      void fetch("/api/analytics", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: payload,
        keepalive: true,
      });
    }

    window.location.href =
      "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
  }

  const number = (settings.whatsapp_e164 || settings.phone_e164 || "+923492568864").replace(/[^0-9]/g, "");

  return (
    <section id="quick-request" className="band band--magenta order" data-purpose="quick-request" aria-labelledby="quick-request-title">
      <div className="wrap order__grid">
        <div className="order__steps">
          <h2 id="quick-request-title">Order from your phone</h2>
          <ol>
            <li><b>Tell us the job.</b> Fill in this slip, or send the file straight away.</li>
            <li><b>We confirm.</b> You get the price and ready time on WhatsApp.</li>
            <li><b>Collect it.</b> Pick it up at the shop, or ask for local delivery.</li>
          </ol>
          <TrackedLink
            href={`https://wa.me/${number}`}
            eventName="whatsapp_click"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--paper"
          >
            <BrandIcon name="whatsapp" size={18} badge={false} />
            Send the file directly
          </TrackedLink>
          <figure className="order__chat" aria-hidden="true">
            <figcaption>What we’ll receive</figcaption>
            <p>{message}</p>
          </figure>
        </div>

        <form id="whatsappForm" className="slip" onSubmit={handleSubmit}>
          <h3>Order slip</h3>
          {userName.trim() && userRequirement.trim() && <span className="slip__stamp" aria-hidden="true">Ready to send</span>}
          <div className="slip__field">
            <label htmlFor="userName">Your name</label>
            <input
              id="userName"
              name="name"
              autoComplete="name"
              maxLength={100}
              required
              type="text"
              value={userName}
              onChange={(event) => setUserName(event.target.value)}
            />
          </div>
          <div className="slip__field">
            <label id="userService-label" htmlFor="userService">Service</label>
            <CustomSelect
              id="userService"
              name="service"
              labelledBy="userService-label"
              required
              value={selectedService}
              options={options.map((option) => ({ value: option, label: option }))}
              onChange={setUserService}
            />
          </div>
          <div className="slip__field">
            <label htmlFor="userRequirement">What do you need?</label>
            <textarea
              id="userRequirement"
              name="requirement"
              maxLength={1600}
              required
              rows={4}
              aria-describedby="userRequirement-hint"
              value={userRequirement}
              onChange={(event) => setUserRequirement(event.target.value)}
            />
            <small id="userRequirement-hint">Pages, colour or black and white, how many copies, and when you need it.</small>
          </div>
          <div className="slip__tear">
            <button id="whatsapp-form-submit-btn" className="btn btn--key btn--big" type="submit">
              Continue on WhatsApp
            </button>
            <small>This opens WhatsApp with your message ready. We don’t store this form.</small>
          </div>
        </form>
      </div>
    </section>
  );
}
