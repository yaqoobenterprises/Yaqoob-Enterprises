import { Fragment, type ReactNode } from "react";
import { TiltSheet } from "./tilt-sheet";
import { SheetFigure, type FigureId } from "./sheet-figures";

export type Ink = "cyan" | "magenta" | "yellow" | "key" | "desk";

export function PageHead({ title, ink, figure, aside, children }: { title: string; ink: Ink; figure?: FigureId; aside?: ReactNode; children?: ReactNode }) {
  return (
    <section className={`band band--${ink} page-head`} data-has-figure={figure || aside ? "" : undefined}>
      <div className="wrap">
        <div className="page-head__copy">
          <h1>{title.split("e-Sahulat").map((part, index) => <Fragment key={index}>{index > 0 && <span className="nowrap">e-Sahulat</span>}{part}</Fragment>)}</h1>
          {children}
        </div>
        {figure && <TiltSheet className="page-head__sheet" figure={figure}><SheetFigure id={figure} /></TiltSheet>}
        {aside}
      </div>
    </section>
  );
}
