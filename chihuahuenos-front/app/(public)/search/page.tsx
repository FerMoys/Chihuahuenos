"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getRoutes } from "@/services/routes.service";
import type { Route } from "@/entities/Route";

export default function SearchPage() {
  const router = useRouter();
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loadingRoutes, setLoadingRoutes] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    let mounted = true;

    getRoutes()
      .then((data) => {
        if (!mounted) return;
        setRoutes(data.filter((r) => r.active !== false));
        setLoadError("");
      })
      .catch((err: Error) => {
        if (!mounted) return;
        setLoadError(err.message || "No se pudieron cargar las rutas");
      })
      .finally(() => {
        if (mounted) setLoadingRoutes(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const origins = useMemo(
    () => Array.from(new Set(routes.map((r) => r.origin))),
    [routes],
  );

  const availableDestinations = useMemo(() => {
    if (!origin) return [];
    return Array.from(
      new Set(
        routes
          .filter((r) => r.origin === origin)
          .map((r) => r.destination),
      ),
    );
  }, [routes, origin]);

  function handleOriginChange(newOrigin: string) {
    setOrigin(newOrigin);
    const validDestinations = routes
      .filter((r) => r.origin === newOrigin)
      .map((r) => r.destination);

    if (!validDestinations.includes(destination)) {
      setDestination(validDestinations[0] ?? "");
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams({ origin, destination, date });
    router.push(`/results?${params.toString()}`);
  }

  return (
    <section className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-extrabold text-blue-950">Busca tu viaje</h1>

      {loadError && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {loadError}
        </p>
      )}

      <form
        onSubmit={submit}
        className="mt-6 grid gap-4 rounded-2xl border bg-white p-6 shadow-sm"
      >
        <label className="grid gap-1 text-sm font-semibold">
          Origen
          <select
            required
            value={origin}
            onChange={(e) => handleOriginChange(e.target.value)}
            disabled={loadingRoutes || origins.length === 0}
            className="rounded-lg border bg-white p-3 font-normal disabled:bg-slate-100"
          >
            <option value="" disabled>
              {loadingRoutes
                ? "Cargando orígenes..."
                : "Selecciona un origen"}
            </option>
            {origins.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1 text-sm font-semibold">
          Destino
          <select
            required
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            disabled={!origin || loadingRoutes}
            className="rounded-lg border bg-white p-3 font-normal disabled:bg-slate-100"
          >
            <option value="" disabled>
              {origin ? "Selecciona un destino" : "Primero elige un origen"}
            </option>
            {availableDestinations.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1 text-sm font-semibold">
          Fecha
          <input
            required
            type="date"
            min={new Date().toISOString().slice(0, 10)}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-lg border p-3 font-normal"
          />
        </label>

        <button
          disabled={loadingRoutes || !origin || !destination || !date}
          className="rounded-lg bg-blue-950 p-3 font-bold text-white disabled:bg-slate-300"
        >
          Consultar viajes
        </button>
      </form>
    </section>
  );
}