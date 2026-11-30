"use client";
import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { getTrip, getTripSeats } from "@/services/trips.service";
import { createBooking, confirmBooking } from "@/services/bookings.service";
import type { Trip } from "@/entities/Trip";
import type { Seat, Booking } from "@/entities/Booking";
import BookingSummary from "@/components/BookingSummary";
import CountdownTimer from "@/components/CountdownTimer";

export default function CheckoutPage() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const seatIds = useMemo(() => (params.get("seats") ?? "").split(",").filter(Boolean), [params]);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("access_token")) { router.push("/login"); return; }
    Promise.all([getTrip(id), getTripSeats(id)]).then(([t, allSeats]) => {
      setTrip(t); setSeats(allSeats.filter((s: Seat) => seatIds.includes(s.id)));
    }).catch(e => setError(e.message));
  }, [id, router, seatIds]);

    async function reserve() {
      setBusy(true);
      setError("");

      try {
        const result = await createBooking(id, seatIds);

        console.log("Reservación normalizada:", result);

        if (!result.id) {
          throw new Error("El backend no devolvió el ID de la reservación.");
        }

        setBooking(result);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setBusy(false);
      }
    }
  async function confirm() {
    if (!booking?.id) {
      setError("No se encontró el identificador de la reservación.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const result = await confirmBooking(booking.id);

      console.log("Compra confirmada:", result);

      router.push("/tickets");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!trip) return <p>Cargando resumen...</p>;
  return <section className="mx-auto grid max-w-4xl gap-6 md:grid-cols-[1fr_320px]">
    <div><h1 className="text-3xl font-extrabold text-blue-950">Confirma tu compra</h1>
      <p className="mt-2 text-slate-600">Primero se creará una reserva temporal. Continúe con el pago para confirmar su boleto.</p>
      <div className="mt-5"><BookingSummary trip={trip} seats={seats} /></div>
      {booking?.expiresAt && <div className="mt-4 rounded-xl bg-amber-50 p-4"><CountdownTimer expiresAt={booking.expiresAt} onExpire={() => setError("La reserva venció. Regresa a seleccionar tus asientos.")} /></div>}
      {error && <p className="mt-4 text-sm text-red-700">{error}</p>}
    </div>
    <aside className="h-fit rounded-2xl border bg-white p-5">
      {!booking ? <button disabled={busy || !seatIds.length} onClick={reserve} className="w-full rounded-lg bg-blue-950 p-3 font-bold text-white disabled:bg-slate-300">{busy ? "Reservando..." : "Crear reserva temporal"}</button> :
        <><p className="mb-4 font-semibold text-green-700">Reserva creada</p>
          <button disabled={busy || booking.status !== "PENDING"} onClick={confirm} className="w-full rounded-lg bg-blue-950 p-3 font-bold text-white disabled:bg-slate-300">{busy ? "Procesando..." : "Confirmar compra"}</button></>}
    </aside>
  </section>;
}
