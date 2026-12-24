import { Fragment, type ReactNode } from "react";
import { SheetFigure, type FigureId } from "./sheet-figures";

export type Ink = "cyan" | "magenta" | "yellow" | "key" | "desk";

export function PageHead({ title, ink, figure, children }: { title: string; ink: Ink; figure?: FigureId; children?: ReactNode }) {
  return (
    <section className={`band band--${ink} page-head`} data-has-figure={figure ? "" : undefined}>
      <div className="wrap">
        <div className="page-head__copy">
          <h1>{title.split("e-Sahulat").map((part, index) => <Fragment key={index}>{index > 0 && <span className="nowrap">e-Sahulat</span>}{part}</Fragment>)}</h1>
          {children}
        </div>
        {figure && <div className="page-head__sheet" data-figure={figure}><SheetFigure id={figure} /></div>}
      </div>
    </section>
  );
}
