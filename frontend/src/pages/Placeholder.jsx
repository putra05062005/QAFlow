
export default function Placeholder({ title, description }) {
  return (
    <section className="page-heading">
      <div>
        <span className="eyebrow">QA MANAGEMENT</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </section>
  );
}
