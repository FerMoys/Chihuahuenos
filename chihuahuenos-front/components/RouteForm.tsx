"use client";
import { useState } from "react";
import type { Route } from "@/entities/Route";

export default function RouteForm({ initial, onSave }: {
  initial?: Route; onSave: (data: Omit<Route, "id">) => Promise<void>;
}) {
  const [origin, setOrigin] = useState(initial?.origin ?? "");
  const [destination, setDestination] = useState(initial?.destination ?? "");
  const [active, setActive] = useState(initial?.active ?? true);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    try { await onSave({ origin, destination, active }); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="grid gap-3 rounded-xl border bg-white p-5">
    <label className="grid gap-1 text-sm">Origen<input required value={origin} onChange={e => setOrigin(e.target.value)} className="rounded-lg border p-2" /></label>
    <label className="grid gap-1 text-sm">Destino<input required value={destination} onChange={e => setDestination(e.target.value)} className="rounded-lg border p-2" /></label>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)} /> Ruta activa</label>
    <button disabled={busy} className="rounded-lg bg-blue-950 px-4 py-2 font-semibold text-white">{busy ? "Guardando..." : "Guardar ruta"}</button>
  </form>;
}
