"use client";
import { useEffect, useState } from "react";
import {
  createTrip,
  deleteTrip,
  getTrips,
  updateTrip,
} from "@/services/trips.service";
import { getRoutes } from "@/services/routes.service";
import { getBuses } from "@/services/buses.service";
import type { Trip, TripStatus } from "@/entities/Trip";
import type { Route } from "@/entities/Route";
import type { Bus } from "@/entities/Bus";

const TRIP_STATUSES: TripStatus[] = [
  "SCHEDULED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];

function toDateTimeLocal(isoOrDate: string | Date): string {
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function TripsAdminPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [buses, setBuses] = useState<Bus[]>([]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [routeId, setRouteId] = useState("");
  const [busId, setBusId] = useState("");
  const [departure, setDeparture] = useState("");
  const [arrival, setArrival] = useState("");
  const [price, setPrice] = useState<number>(0);
  const [status, setStatus] = useState<TripStatus>("SCHEDULED");

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try {
      setError("");
      const [tripsData, routesData, busesData] = await Promise.all([
        getTrips(),
        getRoutes(),
        getBuses(),
      ]);
      setTrips(tripsData);
      setRoutes(routesData);
      setBuses(busesData);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  function resetForm() {
    setEditingId(null);
    setRouteId("");
    setBusId("");
    setDeparture("");
    setArrival("");
    setPrice(0);
    setStatus("SCHEDULED");
  }

  function startEdit(trip: Trip) {
    setEditingId(trip.id);
    setRouteId(trip.routeId ?? trip.route?.id ?? "");
    setBusId(trip.busId ?? trip.bus?.id ?? "");
    setDeparture(toDateTimeLocal(trip.departure));
    setArrival(toDateTimeLocal(trip.arrival));
    setPrice(Number(trip.price));
    setStatus(trip.status);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = {
        routeId,
        busId,
        departure: new Date(departure).toISOString(),
        arrival: new Date(arrival).toISOString(),
        price: Number(price),
        status,
      };

      if (editingId) {
        await updateTrip(editingId, payload);
      } else {
        await createTrip(payload);
      }

      resetForm();
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setBusy(true);
    setError("");
    try {
      await deleteTrip(id);
      if (editingId === id) resetForm();
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function getRouteLabel(trip: Trip) {
    if (trip.route) return `${trip.route.origin} → ${trip.route.destination}`;
    const found = routes.find((r) => r.id === trip.routeId);
    return found ? `${found.origin} → ${found.destination}` : trip.routeId;
  }

  function getBusLabel(trip: Trip) {
    if (trip.bus) return `${trip.bus.plate} (${trip.bus.model})`;
    const found = buses.find((b) => b.id === trip.busId);
    return found ? `${found.plate} (${found.model})` : trip.busId;
  }

  return (
    <section>
      <h1 className="mb-5 text-3xl font-extrabold text-blue-950">
        Administrar viajes
      </h1>

      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <form
          onSubmit={handleSubmit}
          className="grid h-fit gap-4 rounded-2xl border bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-bold text-blue-950">
            {editingId ? "Editar viaje" : "Nuevo viaje"}
          </h2>

          <label className="grid gap-1 text-sm font-semibold">
            Ruta
            <select
              required
              value={routeId}
              onChange={(e) => setRouteId(e.target.value)}
              className="rounded-lg border bg-white p-2.5 font-normal"
            >
              <option value="" disabled>
                Selecciona una ruta
              </option>
              {routes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.origin} → {r.destination} {!r.active ? "(Inactiva)" : ""}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1 text-sm font-semibold">
            Autobús
            <select
              required
              value={busId}
              onChange={(e) => setBusId(e.target.value)}
              className="rounded-lg border bg-white p-2.5 font-normal"
            >
              <option value="" disabled>
                Selecciona un autobús
              </option>
              {buses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.plate} — {b.model} ({b.capacity} asientos)
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1 text-sm font-semibold">
            Salida
            <input
              required
              type="datetime-local"
              value={departure}
              onChange={(e) => setDeparture(e.target.value)}
              className="rounded-lg border p-2.5 font-normal"
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold">
            Llegada estimada
            <input
              required
              type="datetime-local"
              value={arrival}
              onChange={(e) => setArrival(e.target.value)}
              className="rounded-lg border p-2.5 font-normal"
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold">
            Precio (MXN)
            <input
              required
              type="number"
              step="0.01"
              min={0}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="rounded-lg border p-2.5 font-normal"
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold">
            Estado
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TripStatus)}
              className="rounded-lg border bg-white p-2.5 font-normal"
            >
              {TRIP_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </label>

          <div className="flex gap-2">
            <button
              disabled={busy}
              className="flex-1 rounded-lg bg-blue-950 p-2.5 text-sm font-bold text-white disabled:bg-slate-300"
            >
              {busy ? "Guardando..." : editingId ? "Actualizar" : "Crear"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border px-3 py-2.5 text-sm font-semibold text-slate-700"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>

        <div className="grid content-start gap-3">
          {trips.map((trip) => (
            <article
              key={trip.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-4 shadow-sm"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <b className="text-blue-950">{getRouteLabel(trip)}</b>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {trip.status}
                  </span>
                </div>
                <p className="text-sm text-slate-600">
                  Salida: {new Date(trip.departure).toLocaleString("es-MX")} ·
                  Llegada: {new Date(trip.arrival).toLocaleString("es-MX")}
                </p>
                <p className="text-xs text-slate-500">
                  Autobús: {getBusLabel(trip)} · Tarifa: $
                  {Number(trip.price).toFixed(2)} MXN
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(trip)}
                  className="rounded-lg border px-3 py-1.5 text-xs font-semibold text-blue-950 hover:bg-slate-50"
                >
                  Editar
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDelete(trip.id)}
                  className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}