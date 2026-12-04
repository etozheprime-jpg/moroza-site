import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap prose">
        <h1>404</h1>
        <p>Puslapis nerastas · Страница не найдена · Page not found</p>
        <p><Link className="btn btn-primary" href="/lt">MOROZA</Link></p>
      </div>
    </section>
  );
}
