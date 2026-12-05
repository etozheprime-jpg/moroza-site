import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[600px] px-4 py-24 text-center">
      <p className="num text-[56px] font-semibold text-brand">404</p>
      <h1 className="mt-2 text-[24px] font-semibold text-ink">Puslapis nerastas · Страница не найдена · Page not found</h1>
      <Link href="/lt/lt/" className="btn-primary mt-8 inline-flex h-11 items-center rounded-[10px] px-5 font-semibold">MOROZA</Link>
    </div>
  );
}
