"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function PublicError({ error, reset }: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[public-site] Render failed", error);
  }, [error]);

  return (
    <main className="press jam">
      <div className="wrap">
        <div className="jam__printer" aria-hidden="true"><i /><b /></div>
        <h1>This page could not load</h1>
        <p>Try again, or call or message us about your work.</p>
        <div className="jam__actions">
          <button type="button" className="btn btn--key btn--big" onClick={() => reset()}>Try again</button>
          <Link href="/contact" className="btn btn--line btn--big">Contact us</Link>
          <a href="tel:+923492568864" className="btn btn--line btn--big">Call the shop</a>
        </div>
        {error.digest && <p className="fine-print">Reference: {error.digest}</p>}
      </div>
    </main>
  );
}
