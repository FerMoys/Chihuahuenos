"use client";
import { useEffect, useState } from "react";
import { getMyTickets } from "@/services/bookings.service";
import type { Ticket } from "@/entities/Booking";
import TicketCard from "@/components/TicketCard";

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { getMyTickets().then(setTickets).catch(e => setError(e.message)); }, []);
  return <section><h1 className="text-3xl font-extrabold text-blue-950">Mis boletos</h1>
    {error && <p className="mt-4 text-red-700">{error}</p>}
    <div className="mt-6 grid gap-4 md:grid-cols-2">{tickets.map(t => <TicketCard key={t.id} ticket={t} />)}</div>
    {!error && tickets.length === 0 && <p className="mt-4 text-slate-500">Aún no tienes boletos.</p>}
  </section>;
}
