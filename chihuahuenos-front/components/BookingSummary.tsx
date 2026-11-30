import type { Trip } from "@/entities/Trip";
import type { Seat } from "@/entities/Booking";

export default function BookingSummary({ trip, seats }: { trip: Trip; seats: Seat[] }) {
  const total = Number(trip.price) * seats.length;
  return <aside className="rounded-2xl border bg-white p-5">
    <h2 className="text-lg font-bold">Resumen de compra</h2>
    <p className="mt-3 text-sm text-slate-600">{trip.route?.origin} → {trip.route?.destination}</p>
    <p className="text-sm text-slate-600">{new Date(trip.departure).toLocaleString("es-MX")}</p>
    <p className="mt-3 text-sm">Asientos: {seats.map(s => s.seatNumber).join(", ") || "Ninguno"}</p>
    <div className="mt-4 flex justify-between border-t pt-4 font-bold"><span>Total</span>
      <span>{new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(total)}</span></div>
  </aside>;
}
