import Link from "next/link";
import type { Trip } from "@/entities/Trip";

const money = (value: number | string) => new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(Number(value));

export default function TripCard({ trip }: { trip: Trip }) {
  const route = trip.route;
  return <article className="rounded-2xl border bg-white p-5 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="font-bold text-slate-900">{route?.origin ?? "Origen"} → {route?.destination ?? "Destino"}</p>
        <p className="mt-1 text-sm text-slate-500">{new Date(trip.departure).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" })}</p>
      </div>
      <p className="text-xl font-extrabold text-blue-950">{money(trip.price)}</p>
    </div>
    <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
      <span>{trip.bus?.model ?? "Autobús"} · {trip.bus?.plate ?? ""}</span>
      <Link href={`/trips/${trip.id}`} className="rounded-lg bg-blue-950 px-4 py-2 font-semibold text-white">Elegir viaje</Link>
    </div>
  </article>;
}
