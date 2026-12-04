import Link from "next/link";
import type { Car, Fleet } from "@/lib/data";
import { carName } from "@/lib/data";
import type { Dict, Locale } from "@/lib/i18n";
import { href } from "@/lib/site";
import { eur, isWeekly, num } from "@/lib/format";
import { CarArt } from "./CarArt";

export function Price({ car, lang, t, big }: { car: Car; lang: Locale; t: Dict; big?: boolean }) {
  return (
    <span className={big ? "price price-big" : "price"}>
      {eur(lang, car.price)}
      {isWeekly(car) && <small>{t.common.perWeek}</small>}
    </span>
  );
}

export function CarCard({ car, fleet, lang, t }: { car: Car; fleet?: Fleet; lang: Locale; t: Dict }) {
  const name = carName(car);
  return (
    <Link href={href(lang, `/car/${car.slug}`)} className="card car-card">
      <div className="car-card-pic">
        <CarArt color={car.color} label={name} />
        {car.top && <span className="badge-top">TOP</span>}
        <span className={`badge-deal deal-${car.deal}`}>{t.deal[car.deal]}</span>
      </div>
      <div className="car-card-body">
        <div className="row-between">
          <h3>{name}</h3>
          <Price car={car} lang={lang} t={t} />
        </div>
        <ul className="specs-inline">
          <li>{car.year}</li>
          <li>{t.fuel[car.fuel]}</li>
          <li>{num(lang, Math.round(car.mileage / 1000))}k {t.common.km}</li>
        </ul>
        {fleet && (
          <p className="muted small">
            {fleet.name} · ★ {fleet.rating.toFixed(1)}
          </p>
        )}
      </div>
    </Link>
  );
}
