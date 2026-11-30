import type { Ticket } from "@/entities/Booking";

export default function TicketCard({ ticket }: { ticket: Ticket }) {
  return <article className="rounded-xl border bg-white p-5 shadow-sm">
    <p className="text-xs uppercase tracking-wide text-slate-500">Boleto electrónico</p>
    <p className="mt-1 text-lg font-extrabold text-blue-950">{ticket.ticketCode}</p>
    <p className="mt-2 text-sm text-slate-600">Asiento: {ticket.seat?.seatNumber ?? ticket.seatId ?? "Ver detalle"}</p>
    <p className="text-sm text-slate-600">Estado: {ticket.status ?? "VALID"}</p>
  </article>;
}
