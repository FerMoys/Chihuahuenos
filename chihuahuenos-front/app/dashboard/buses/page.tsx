"use client";
import { useEffect, useState } from "react";
import {
  createBus,
  deleteBus,
  getBuses,
  updateBus,
} from "@/services/buses.service";
import type { Bus } from "@/entities/Bus";

export default function BusesAdminPage() {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [plate, setPlate] = useState("");
  const [model, setModel] = useState("");
  const [capacity, setCapacity] = useState(44);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try {
      setError("");
      setBuses(await getBuses());
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  function resetForm() {
    setEditingId(null);
    setPlate("");
    setModel("");
    setCapacity(44);
  }

  function startEdit(bus: Bus) {
    setEditingId(bus.id);
    setPlate(bus.plate);
    setModel(bus.model);
    setCapacity(bus.capacity);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = {
        plate: plate.trim(),
        model: model.trim(),
        capacity: Number(capacity),
      };
      if (editingId) {
        await updateBus(editingId, payload);
      } else {
        await createBus(payload);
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
      await deleteBus(id);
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
        Administrar autobuses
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
            {editingId ? "Editar autobús" : "Nuevo autobús"}
          </h2>

          <label className="grid gap-1 text-sm font-semibold">
            Placa
            <input
              required
              value={plate}
              onChange={(e) => setPlate(e.target.value)}
              placeholder="Ej. CHH-402-A"
              className="rounded-lg border p-2.5 font-normal"
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold">
            Modelo
            <input
              required
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="Ej. Volvo 9800"
              className="rounded-lg border p-2.5 font-normal"
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold">
            Capacidad de asientos
            <input
              required
              type="number"
              min={1}
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              className="rounded-lg border p-2.5 font-normal"
            />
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
          {buses.map((bus) => (
            <article
              key={bus.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-4 shadow-sm"
            >
              <div>
                <b className="text-blue-950">
                  {bus.plate} — {bus.model}
                </b>
                <p className="text-sm text-slate-500">
                  Capacidad: {bus.capacity} asientos
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(bus)}
                  className="rounded-lg border px-3 py-1.5 text-xs font-semibold text-blue-950 hover:bg-slate-50"
                >
                  Editar
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDelete(bus.id)}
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