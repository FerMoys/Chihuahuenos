"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getTrips } from "@/services/trips.service";
import type { Trip } from "@/entities/Trip";

export default function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrigin, setSelectedOrigin] = useState("");

  useEffect(() => {
    let mounted = true;

    getTrips()
      .then((data) => {
        if (!mounted) return;
        const available = data.filter(
          (trip) =>
            trip.status === "SCHEDULED" &&
            new Date(trip.departure) > new Date(),
        );
        setTrips(available);
        setError("");
      })
      .catch((err: Error) => {
        if (!mounted) return;
        setError(err.message || "No se pudieron cargar los viajes disponibles.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const origins = useMemo(
    () =>
      Array.from(
        new Set(
          trips
            .map((t) => t.route?.origin)
            .filter((origin): origin is string => Boolean(origin)),
        ),
      ),
    [trips],
  );

  const filteredTrips = useMemo(() => {
    if (!selectedOrigin) return trips;
    return trips.filter((t) => t.route?.origin === selectedOrigin);
  }, [trips, selectedOrigin]);

  function formatDateTime(dateValue: string | Date) {
    return new Date(dateValue).toLocaleString("es-MX", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function formatPrice(price?: number | string) {
    if (price === undefined || price === null) return "Consultar tarifa";
    return Number(price).toLocaleString("es-MX", {
      style: "currency",
      currency: "MXN",
    });
  }

  return (
    <section className="mx-auto max-w-4xl">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-blue-950">
            Viajes disponibles
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Explora todas nuestras salidas programadas y elige tus asientos.
          </p>
        </div>

        {origins.length > 0 && (
          <label className="grid gap-1 text-sm font-semibold text-slate-700">
            Filtrar por origen
            <select
              value={selectedOrigin}
              onChange={(e) => setSelectedOrigin(e.target.value)}
              className="rounded-lg border bg-white px-3 py-2 text-sm font-normal"
            >
              <option value="">Todos los orígenes</option>
              {origins.map((origin) => (
                <option key={origin} value={origin}>
                  {origin}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {error && (
        <p className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <div className="mt-6 grid gap-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-2xl border bg-white p-6"
            />
          ))}
        </div>
      ) : filteredTrips.length === 0 ? (
        <div className="mt-6 rounded-2xl border bg-white p-8 text-center shadow-sm">
          <p className="font-semibold text-slate-700">
            No hay viajes disponibles en este momento.
          </p>
          <Link
            href="/search"
            className="mt-4 inline-block rounded-lg bg-blue-950 px-5 py-2.5 text-sm font-bold text-white"
          >
            Ir al buscador
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4">
          {filteredTrips.map((trip) => (
            <article
              key={trip.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border bg-white p-6 shadow-sm transition hover:border-blue-950/30 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-extrabold text-blue-950">
                    {trip.route?.origin ?? "Origen"} →{" "}
                    {trip.route?.destination ?? "Destino"}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    Disponible
                  </span>
                </div>

                <p className="text-sm text-slate-600">
                  <span className="font-semibold text-slate-800">Salida:</span>{" "}
                  {formatDateTime(trip.departure)}
                </p>

                {trip.bus && (
                  <p className="text-xs text-slate-500">
                    Autobús:{" "}
                    {trip.bus.plate ?? trip.bus.model ?? trip.bus.id}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 border-t pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                <div className="text-left sm:text-right">
                  <span className="block text-xs text-slate-500">
                    Tarifa por asiento
                  </span>
                  <span className="text-xl font-extrabold text-blue-950">
                    {formatPrice(trip.price)}
                  </span>
                </div>

                <Link
                  href={`/trips/${trip.id}`}
                  className="rounded-lg bg-blue-950 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-900"
                >
                  Seleccionar asientos
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}