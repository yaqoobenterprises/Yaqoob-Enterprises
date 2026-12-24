"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { featuredRates } from "@/lib/rate-list";
import { TrackedLink } from "@/components/tracked-link";
import { BrandIcon } from "@/components/brand-icon";
import type { StackStage } from "./stack-stage";
import type { SheetKind } from "./sheet-art";

const LOOK: Record<string, { kind: SheetKind; unit: string; units: string; tall: boolean }> = {
  "A4 Photocopy": { kind: "copy", unit: "copy", units: "copies", tall: true },
  "A4 Print": { kind: "notes", unit: "page", units: "pages", tall: true },
  "A4 · 70 GSM · Text": { kind: "colour", unit: "page", units: "pages", tall: true },
  "Passport Size Photos (Set of 8)": { kind: "photos", unit: "set", units: "sets", tall: false },
  "A4 Soft Lamination": { kind: "colour", unit: "sheet", units: "sheets", tall: false },
  "Scanning (Per Page)": { kind: "notes", unit: "page", units: "pages", tall: false },
};
const FALLBACK = { kind: "notes" as SheetKind, unit: "page", units: "pages", tall: false };
const PRESETS = [1, 30, 100, 500];
const rupees = new Intl.NumberFormat("en-US");

export function PriceDesk({ whatsappNumber, businessName }: { whatsappNumber: string; businessName: string }) {
  const [choice, setChoice] = useState(featuredRates[0].label);
  const [typed, setTyped] = useState("100");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<StackStage | null>(null);
  const item = featuredRates.find((rate) => rate.label === choice) ?? featuredRates[0];
  const look = LOOK[item.label] ?? FALLBACK;
  const count = Math.min(500, Math.max(1, Math.round(Number(typed)) || 1));
  const total = count * Number(item.price);
  const latest = useRef({ count, kind: look.kind });

  useEffect(() => {
    latest.current = { count, kind: look.kind };
    stageRef.current?.update(count, look.kind);
  }, [count, look.kind]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    let loading = false;
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (stageRef.current) {
          stageRef.current.setActive(entry.isIntersecting);
          return;
        }
        if (!entry.isIntersecting || loading) return;
        loading = true;
        try {
          const { createStackStage } = await import("./stack-stage");
          if (cancelled) return;
          const stage = createStackStage(canvas, window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => {
            navigator.vibrate?.(10);
            setTyped(String(Math.min(500, latest.current.count + 10)));
          });
          stageRef.current = stage;
          stage.update(latest.current.count, latest.current.kind);
          stage.setActive(true);
          canvas.dataset.ready = "true";
        } catch {
          canvas.hidden = true;
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(canvas);
    return () => {
      cancelled = true;
      observer.disconnect();
      stageRef.current?.dispose();
      stageRef.current = null;
    };
  }, []);

  const name = item.previewLabel || item.label;
  const message = `Hello ${businessName}, please confirm the price for ${count} ${count === 1 ? look.unit : look.units}: ${name}. Website estimate: Rs. ${rupees.format(total)}.`;

  return (
    <section id="rates-preview" className="band band--yellow price-desk" aria-labelledby="rates-preview-title">
      <div className="wrap">
        <div className="price-desk__intro">
          <h2 id="rates-preview-title">Work out the price before you come</h2>
          <p>Pick a job, set how many. These are our 2026 rates.</p>
        </div>

        <dl className="price-list">
          {featuredRates.map((rate) => (
            <div key={rate.label} data-chosen={rate.label === choice || undefined}>
              <dt>
                <label>
                  <input type="radio" name="price-item" checked={rate.label === choice} onChange={() => setChoice(rate.label)} />
                  <span>{(rate.previewLabel || rate.label).replace(" · 8", ", set of 8")}</span>
                </label>
              </dt>
              <dd>Rs. {rate.price}</dd>
            </div>
          ))}
        </dl>

        <div className="price-pile">
          <canvas ref={canvasRef} role="img" aria-label={`A pile of ${count} ${count === 1 ? look.unit : look.units}`} />
          <p>{look.tall && count >= 100 ? `About ${(count * 0.01).toFixed(count % 100 ? 1 : 0)} cm of paper${count === 500 ? ", a full ream" : ""}` : `${count} ${count === 1 ? look.unit : look.units}`}</p>
          <small>{count < 500 ? `Tap the pile to add 10 ${look.units}` : "That’s the whole ream"}</small>
        </div>

        <div className="price-total">
          <label htmlFor="price-count">How many {look.units}?</label>
          <div className="price-total__count">
            <input id="price-count" type="number" inputMode="numeric" min={1} max={500} value={typed} onChange={(event) => setTyped(event.target.value)} onBlur={() => setTyped(String(count))} />
            <input type="range" min={1} max={500} value={count} aria-label={`Number of ${look.units}`} onChange={(event) => setTyped(event.target.value)} style={{ "--fill": `${((count - 1) / 499) * 100}%` } as React.CSSProperties} />
          </div>
          <div className="price-total__presets" role="group" aria-label="Common quantities">
            {PRESETS.map((preset) => (
              <button key={preset} type="button" aria-pressed={count === preset} onClick={() => setTyped(String(preset))}>{preset}</button>
            ))}
          </div>
          <output htmlFor="price-count">Rs. {rupees.format(total)}</output>
          <p className="price-total__note">Bulk orders are discounted, so large jobs can cost less than this. We confirm the final price before work starts.</p>
          <TrackedLink
            className="btn btn--key"
            eventName="whatsapp_click"
            href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <BrandIcon name="whatsapp" size={18} badge={false} />
            Confirm on WhatsApp
          </TrackedLink>
          <Link className="link" href="/rates">See the full rate list</Link>
        </div>
      </div>
    </section>
  );
}
