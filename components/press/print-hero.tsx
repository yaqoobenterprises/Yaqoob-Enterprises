"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Moon, Sun } from "lucide-react";
import type { PrintStage } from "./print-stage";
import type { SheetKind } from "./sheet-art";
import { clockLabel, isNightInKarachi, useKarachiMinutes } from "./use-karachi-time";

const JOBS: { kind: SheetKind; label: string; receipt: string; price: string }[] = [
  { kind: "copy", label: "Photocopy", receipt: "A4 photocopy", price: "10" },
  { kind: "notes", label: "Notes", receipt: "A4 print", price: "15" },
  { kind: "colour", label: "Colour", receipt: "A4 colour text", price: "30" },
  { kind: "photos", label: "Passport photos", receipt: "Set of 8 passport photos", price: "200" },
];

export function PrintHero({ signLine }: { signLine: string }) {
  const minutes = useKarachiMinutes();
  const [lightChoice, setLightChoice] = useState<boolean | null>(null);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<SheetKind>("colour");
  const [state, setState] = useState<"loading" | "ready" | "printing" | "unsupported">("loading");
  const [receipt, setReceipt] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<PrintStage | null>(null);
  const night = lightChoice ?? (minutes !== null && isNightInKarachi(minutes));

  useEffect(() => {
    if (minutes === null) return;
    const section = rootRef.current?.closest<HTMLElement>("[data-light]");
    if (section) {
      section.dataset.light = night ? "night" : "day";
      // Only fade once the page has settled, never on first paint.
      window.setTimeout(() => { section.dataset.fade = ""; }, 60);
    }
    stageRef.current?.setNight(night);
  }, [night, minutes]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    let onScreen = true;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sync = () => stageRef.current?.setActive(onScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });

    async function start() {
      try {
        const { createPrintStage } = await import("./print-stage");
        if (cancelled || !canvas) return;
        const isNight = canvas.closest<HTMLElement>("[data-light]")?.dataset.light === "night";
        const stage = createPrintStage(canvas, { signLine, still, night: isNight });
        stageRef.current = stage;
        observer.observe(canvas);
        document.addEventListener("visibilitychange", sync);
        sync();
        setState("printing");
        await stage.print({ kind: "colour", name: "" });
        if (!cancelled) setState("ready");
      } catch {
        if (!cancelled) setState("unsupported");
      }
    }

    // Let the text and buttons settle first; the printer is an extra.
    const timer = window.setTimeout(start, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      stageRef.current?.dispose();
      stageRef.current = null;
    };
  }, [signLine]);

  async function handlePrint(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const stage = stageRef.current;
    if (!stage || state !== "ready") return;
    const job = JOBS.find((item) => item.kind === kind) ?? JOBS[0];
    setState("printing");
    setReceipt("");
    if (document.activeElement instanceof HTMLInputElement && document.activeElement.type === "text") document.activeElement.blur();
    await stage.print({ kind, name: name.trim(), time: minutes === null ? undefined : `at ${clockLabel(minutes)}` });
    setReceipt(`${job.receipt} at the shop: Rs. ${job.price}`);
    setState("ready");
  }

  return (
    <div className="print-hero" ref={rootRef} data-state={state}>
      <div className="print-hero__stage">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="print-hero__poster" src="/brand/printer-poster.webp" width={1100} height={1000} alt="" fetchPriority="high" />
        <canvas ref={canvasRef} role="img" aria-label="A 3D office printer under a lit shop sign. Drag to turn it." />
        <button
          type="button"
          className="light-switch"
          aria-pressed={night}
          aria-label="Night lights"
          onClick={() => setLightChoice(!night)}
        >
          {night ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
          <span>{minutes === null ? "Karachi" : clockLabel(minutes)}{minutes !== null && <i> in Karachi</i>}</span>
        </button>
      </div>

      {state !== "unsupported" && (
        <form className="print-panel" onSubmit={handlePrint}>
          <div className="print-panel__name">
            <label htmlFor="print-name">Your name</label>
            <input
              id="print-name"
              type="text"
              value={name}
              maxLength={22}
              autoComplete="given-name"
              placeholder="Type it here"
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <fieldset>
            <legend>Print on</legend>
            {JOBS.map((job) => (
              <label key={job.kind}>
                <input type="radio" name="print-kind" value={job.kind} checked={kind === job.kind} onChange={() => setKind(job.kind)} />
                <span>{job.label}</span>
              </label>
            ))}
          </fieldset>
          <button type="submit" className="print-panel__go" disabled={state !== "ready"}>
            {state === "printing" ? "Printing" : "Print"}
          </button>
          <p className="print-panel__receipt" role="status">
            {receipt || "Try the printer. Nothing is sent or saved."}
          </p>
        </form>
      )}
    </div>
  );
}
