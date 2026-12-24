import Link from "next/link";

export function PrintingOrderDetails({
  student = false,
  currentPath,
}: {
  student?: boolean;
  currentPath?: string;
}) {
  return (
    <section className="band band--desk how" aria-labelledby="print-options-title">
      <div className="wrap how__grid">
        <div>
          <h2 id="print-options-title">How to order</h2>
          <ol>
            <li>Send your {student ? "PDF" : "file"} on WhatsApp</li>
            <li>Choose paper, colour and copies</li>
            <li>Confirm the price, then pickup or delivery</li>
          </ol>
        </div>
        <div className="how__side">
          <details>
            <summary>Paper sizes and finishing options</summary>
            <p>
              A4, A3 and Legal options. Single- or double-sided printing,
              stapling, tape/spiral binding and lamination. See rates for GSM and
              paper finishes; confirm availability for your job.
            </p>
          </details>
          <nav aria-label="Related printing services">
            <Link href="/rates">Rates and paper options</Link>
            <Link href={student ? "/printing" : "/notes-printing"}>{student ? "All printing" : "Notes and assignments"}</Link>
            {currentPath !== "/color-printing" && <Link href="/color-printing">Colour printing</Link>}
            {currentPath !== "/bulk-printing" && <Link href="/bulk-printing">Bulk orders</Link>}
            <Link href="/contact">Shop and delivery</Link>
          </nav>
        </div>
      </div>
    </section>
  );
}
