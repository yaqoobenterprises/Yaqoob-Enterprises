"use client";

/** The last resort: it takes the place of the whole page, so it brings its own styles. */
const text = { margin: 0, font: "16px/1.5 system-ui, sans-serif", color: "#475569" };

export default function GlobalError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, boxSizing: "border-box", background: "#f8fafc" }}>
        <div style={{ maxWidth: 448, padding: 32, textAlign: "center", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16 }}>
          <h2 style={{ ...text, fontSize: 20, fontWeight: 700, color: "#0f172a" }}>Something went wrong</h2>
          <p style={{ ...text, margin: "8px 0 24px" }}>An unexpected error occurred. Please try reloading the page.</p>
          {props.error?.digest ? <p style={{ ...text, marginBottom: 16, fontSize: 13 }}>Error ID: {props.error.digest}</p> : null}
          <button
            onClick={() => props.reset()}
            style={{ ...text, padding: "10px 20px", fontWeight: 600, color: "#fff", background: "#0f172a", border: 0, borderRadius: 12, cursor: "pointer" }}
            type="button"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
