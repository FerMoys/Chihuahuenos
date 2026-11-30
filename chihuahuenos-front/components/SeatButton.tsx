import type { Seat } from "@/entities/Booking";

export default function SeatButton({ seat, selected, onClick }: {
  seat: Seat; selected: boolean; onClick: () => void;
}) {
  const disabled = seat.status !== "AVAILABLE";
  return <button type="button" disabled={disabled} onClick={onClick}
    aria-pressed={selected}
    className={`h-12 w-12 rounded-lg border text-sm font-bold transition
      ${disabled ? "cursor-not-allowed border-slate-300 bg-slate-200 text-slate-400" :
        selected ? "border-blue-950 bg-blue-950 text-white" : "border-blue-200 bg-white text-blue-950 hover:bg-blue-50"}`}>
    {seat.seatNumber}
  </button>;
}
