export function FaqList({ title, items }: { title: string; items: { q: string; a: string }[] }) {
  return (
    <section className="band faq">
      <div className="wrap faq__grid">
        <h2>{title}</h2>
        <div>
          {items.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
