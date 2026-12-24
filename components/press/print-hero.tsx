"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Download, Moon, Send, Sun, Volume2, VolumeX } from "lucide-react";
import type { PrintStage } from "./print-stage";
import type { SheetJob, SheetKind } from "./sheet-art";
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
  const [lastJob, setLastJob] = useState<SheetJob | null>(null);
  const [canFly, setCanFly] = useState(false);
  const [sound, setSound] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<PrintStage | null>(null);
  const flyRef = useRef<() => void>(() => {});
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
        const stage = createPrintStage(canvas, { signLine, still, night: isNight, onSheetTap: () => flyRef.current() });
        stageRef.current = stage;
        observer.observe(canvas);
        document.addEventListener("visibilitychange", sync);
        sync();
        setState("printing");
        await stage.print({ kind: "colour", name: "" });
        if (!cancelled) {
          setState("ready");
          setCanFly(!still);
        }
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

  async function handleFly() {
    const stage = stageRef.current;
    if (!stage || !canFly || state !== "ready") return;
    setCanFly(false);
    navigator.vibrate?.(18);
    setReceipt("Off it goes. Print another one.");
    await stage.fly();
  }

  useEffect(() => {
    flyRef.current = () => void handleFly();
  });

  async function toggleSound() {
    const next = !sound;
    setSound(next);
    if (next) (await import("./printer-sound")).playReady();
  }

  async function handlePrint(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const stage = stageRef.current;
    if (!stage || state !== "ready") return;
    const job = JOBS.find((item) => item.kind === kind) ?? JOBS[0];
    setState("printing");
    setCanFly(false);
    setReceipt("");
    if (sound) void import("./printer-sound").then(({ playPrinting }) => playPrinting());
    // A light tick per roller pull, on phones that support it.
    navigator.vibrate?.([0, 550, ...Array.from({ length: 9 }, () => [10, 156]).flat()]);
    if (document.activeElement instanceof HTMLInputElement && document.activeElement.type === "text") document.activeElement.blur();
    const next: SheetJob = { kind, name: name.trim(), time: minutes === null ? undefined : `at ${clockLabel(minutes)}` };
    const view = canvasRef.current?.parentElement;
    if (view && view.getBoundingClientRect().top < 60) view.scrollIntoView({ block: "start" });
    await stage.print(next);
    setLastJob(next);
    setCanFly(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setReceipt(`${job.receipt} at the shop: Rs. ${job.price}`);
    setState("ready");
  }

  async function handleSave() {
    if (!lastJob) return;
    const { paintSheet } = await import("./sheet-art");
    const page = document.createElement("canvas");
    paintSheet(page, lastJob);
    const blob = await new Promise<Blob | null>((resolve) => page.toBlob(resolve, "image/png"));
    if (!blob) return;
    const slug = lastJob.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "my-page";
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${slug}-yaqoob-enterprises.png`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  }

  return (
    <div className="print-hero" ref={rootRef} data-state={state}>
      <div className="print-hero__stage">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="print-hero__poster" src="/brand/printer-poster.webp" width={1100} height={1000} alt="" fetchPriority="high" />
        <canvas ref={canvasRef} role="img" aria-label="A 3D office printer under a lit shop sign. Drag to turn it." />
        <button type="button" className="sound-switch" aria-pressed={sound} aria-label="Printer sound" onClick={toggleSound}>
          {sound ? <Volume2 size={20} aria-hidden="true" /> : <VolumeX size={20} aria-hidden="true" />}
        </button>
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
          <div className="print-panel__receipt">
            <p role="status">{receipt || "Try the printer. Nothing is sent or stored."}</p>
            <span>
              {canFly && (
                <button type="button" onClick={handleFly}><Send size={17} aria-hidden="true" /> Make it fly</button>
              )}
              {lastJob && (
                <button type="button" onClick={handleSave} disabled={state === "printing"}><Download size={17} aria-hidden="true" /> Save it</button>
              )}
            </span>
          </div>
        </form>
      )}
    </div>
  );
}
