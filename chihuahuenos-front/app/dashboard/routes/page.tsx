"use client";
import { useEffect, useState } from "react";
import {
  createRoute,
  deleteRoute,
  getRoutes,
  updateRoute,
} from "@/services/routes.service";
import type { Route } from "@/entities/Route";

export default function RoutesAdminPage() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [active, setActive] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try {
      setError("");
      setRoutes(await getRoutes());
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  function resetForm() {
    setEditingId(null);
    setOrigin("");
    setDestination("");
    setActive(true);
  }

  function startEdit(route: Route) {
    setEditingId(route.id);
    setOrigin(route.origin);
    setDestination(route.destination);
    setActive(route.active);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = {
        origin: origin.trim(),
        destination: destination.trim(),
        active,
      };
      if (editingId) {
        await updateRoute(editingId, payload);
      } else {
        await createRoute(payload);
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
      await deleteRoute(id);
      if (editingId === id) resetForm();
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h1 className="mb-5 text-3xl font-extrabold text-blue-950">
        Administrar rutas
      </h1>

      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <form
          onSubmit={handleSubmit}
          className="grid h-fit gap-4 rounded-2xl border bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-bold text-blue-950">
            {editingId ? "Editar ruta" : "Nueva ruta"}
          </h2>

          <label className="grid gap-1 text-sm font-semibold">
            Origen
            <input
              required
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="Ej. Chihuahua"
              className="rounded-lg border p-2.5 font-normal"
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold">
            Destino
            <input
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Ej. CDMX"
              className="rounded-lg border p-2.5 font-normal"
            />
          </label>

          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
            />
            Ruta activa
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
          {routes.map((r) => (
            <article
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-4 shadow-sm"
            >
              <div>
                <b className="text-blue-950">
                  {r.origin} → {r.destination}
                </b>
                <p className="text-sm text-slate-500">
                  {r.active ? "Activa" : "Inactiva"}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(r)}
                  className="rounded-lg border px-3 py-1.5 text-xs font-semibold text-blue-950 hover:bg-slate-50"
                >
                  Editar
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDelete(r.id)}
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