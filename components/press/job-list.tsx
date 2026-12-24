import type { ReactNode } from "react";
import Link from "next/link";

export type JobItem = { title: string; note?: string; href?: string; linkLabel?: string };

export function JobList({ title, items, children }: { title: string; items: JobItem[]; children?: ReactNode }) {
  return (
    <section className="band jobs">
      <div className="wrap">
        <h2>{title}</h2>
        <ul data-notes={items.some((item) => item.note) || undefined}>
          {items.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              {item.note && <p>{item.note}</p>}
              {item.href && <Link className="link" href={item.href}>{item.linkLabel}</Link>}
            </li>
          ))}
        </ul>
        {children}
      </div>
    </section>
  );
}
