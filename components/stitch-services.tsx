import Link from "next/link";
import type { ServiceCategory } from "@/lib/types";
import { SheetFigure, type FigureId } from "./press/sheet-figures";

const PRIMARY_SERVICES: { id: FigureId; title: string; note: string }[] = [
  { id: "printing", title: "Printing", note: "Documents and everyday jobs" },
  { id: "photocopying", title: "Photocopying", note: "Single pages or full sets" },
  { id: "color-printing", title: "Colour printing", note: "Reports, diagrams, A4 and A3" },
  { id: "notes-printing", title: "Notes and assignments", note: "School, college, university" },
  { id: "bulk-printing", title: "Bulk printing", note: "Class packs and large orders" },
  { id: "photo-printing", title: "Passport photos", note: "Sets of 8 and photo prints" },
  { id: "office-printing", title: "Office printing", note: "Forms, reports, handouts" },
  { id: "nadra-esahulat", title: "NADRA e-Sahulat", note: "Biometric verification" },
];

export function StitchServices({ categories }: { categories: ServiceCategory[] }) {
  const moreCategories = categories.filter(
    (category) => category.slug !== "printing-photos" && category.slug !== "biometric",
  );
  return (
    <section id="services" className="band band--desk" aria-labelledby="home-services-title">
      <div className="wrap">
        <div className="band__head">
          <h2 id="home-services-title">What’s going on paper today?</h2>
          <Link href="/services" className="link">See all services</Link>
        </div>
        <ul className="flatlay">
          {PRIMARY_SERVICES.map(({ id, title, note }) => (
            <li key={id} id={`service-card-${id}`} data-figure={id}>
              <Link href={`/${id}`}>
                <span className="flatlay__sheet"><SheetFigure id={id} /></span>
                <h3>{title}</h3>
                <p>{note}</p>
              </Link>
            </li>
          ))}
          {moreCategories.length > 0 && (
            <li className="flatlay__more">
              <h3>Also at the counter</h3>
              <nav aria-label="More service categories">
                {moreCategories.map((category) => (
                  <Link key={category.id} href={`/services/${category.slug}`}>{category.title}</Link>
                ))}
              </nav>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
