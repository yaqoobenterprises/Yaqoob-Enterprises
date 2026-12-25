import Link from "next/link";

export default function NotFound() {
  return (
    <main className="press jam">
      <div className="wrap">
        <div className="jam__printer" aria-hidden="true"><i /><b /></div>
        <h1>Paper jam. This page didn’t come out.</h1>
        <p>It may have moved, or the link has a typo. Try one of these.</p>
        <nav aria-label="Helpful pages">
          <Link className="btn btn--key btn--big" href="/">Home</Link>
          <Link className="btn btn--line btn--big" href="/services">Services</Link>
          <Link className="btn btn--line btn--big" href="/rates">Rate list</Link>
          <Link className="btn btn--line btn--big" href="/contact">Contact</Link>
        </nav>
      </div>
    </main>
  );
}
