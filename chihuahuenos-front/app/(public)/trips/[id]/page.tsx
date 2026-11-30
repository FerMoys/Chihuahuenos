"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getTrip, getTripSeats } from "@/services/trips.service";
import type { Trip } from "@/entities/Trip";
import type { Seat } from "@/entities/Booking";
import SeatMap from "@/components/SeatMap";

export default function TripDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([getTrip(id), getTripSeats(id)]).then(([t, s]) => { setTrip(t); setSeats(s); }).catch(e => setError(e.message));
  }, [id]);
  function toggle(seatId: string) {
    setSelected(old => old.includes(seatId) ? old.filter(x => x !== seatId) : [...old, seatId]);
  }
  if (error) return <p className="text-red-700">{error}</p>;
  if (!trip) return <p>Cargando viaje...</p>;
  return <section className="grid gap-6 lg:grid-cols-[1fr_320px]">
    <div><h1 className="text-3xl font-extrabold text-blue-950">Selecciona tus asientos</h1>
      <p className="my-3 text-slate-600">{trip.route?.origin} → {trip.route?.destination} · {new Date(trip.departure).toLocaleString("es-MX")}</p>
      <SeatMap seats={seats} selected={selected} onToggle={toggle} />
    </div>
    <aside className="h-fit rounded-2xl border bg-white p-5">
      <h2 className="font-bold">Tu selección</h2><p className="my-3 text-sm">{selected.length} asiento(s)</p>
      <p className="mb-4 text-xl font-extrabold">{new Intl.NumberFormat("es-MX",{style:"currency",currency:"MXN"}).format(Number(trip.price)*selected.length)}</p>
      <button disabled={!selected.length} onClick={() => router.push(`/checkout/${id}?seats=${selected.join(",")}`)}
        className="w-full rounded-lg bg-blue-950 p-3 font-bold text-white disabled:bg-slate-300">Continuar</button>
    </aside>
  </section>;
}
