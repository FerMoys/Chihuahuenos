"use client";
import type { Seat } from "@/entities/Booking";
import SeatButton from "./SeatButton";

export default function SeatMap({ seats, selected, onToggle }: {
  seats: Seat[]; selected: string[]; onToggle: (id: string) => void;
}) {
  return <section className="rounded-2xl border bg-white p-5">
    <div className="mb-5 flex flex-wrap gap-4 text-xs text-slate-600">
      <span>□ Disponible</span><span>■ Seleccionado</span><span>▧ Ocupado / reservado</span>
    </div>
    <div className="mx-auto grid max-w-xs grid-cols-4 gap-3">
      {seats.map((seat, index) => <div key={seat.id} className={index % 4 === 1 ? "col-start-3" : ""}>
        <SeatButton seat={seat} selected={selected.includes(seat.id)} onClick={() => onToggle(seat.id)} />
      </div>)}
    </div>
  </section>;
}
