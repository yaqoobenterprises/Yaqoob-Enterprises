"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { FigureId } from "./sheet-figures";

/** Lets a sheet of paper lean towards the pointer. Touch screens keep the resting angle. */
export function TiltSheet({ className, figure, children }: { className: string; figure: FigureId; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sheet = ref.current;
    const band = sheet?.closest<HTMLElement>("section");
    if (!sheet || !band || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = band.getBoundingClientRect();
        sheet.style.setProperty("--lean-x", String((event.clientX - box.left) / box.width - 0.5));
        sheet.style.setProperty("--lean-y", String((event.clientY - box.top) / box.height - 0.5));
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      sheet.style.setProperty("--lean-x", "0");
      sheet.style.setProperty("--lean-y", "0");
    };
    band.addEventListener("pointermove", onMove);
    band.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      band.removeEventListener("pointermove", onMove);
      band.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <div ref={ref} className={className} data-figure={figure}>{children}</div>;
}
