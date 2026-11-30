"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import TripCard from "@/components/TripCard";
import { searchTrips } from "@/services/trips.service";
import type { Trip } from "@/entities/Trip";

export default function ResultsContent() {
  const params = useSearchParams();

  const [trips, setTrips] = useState<Trip[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError("");

    searchTrips({
      origin: params.get("origin") ?? "",
      destination: params.get("destination") ?? "",
      date: params.get("date") ?? "",
    })
      .then(setTrips)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

  }, [params]);

  return (
    <section>
      <h1 className="text-3xl font-extrabold text-blue-950">
        Viajes disponibles
      </h1>

      {loading && (
        <p className="mt-5">Consultando viajes...</p>
      )}

      {error && (
        <p className="mt-5 text-red-700">{error}</p>
      )}

      {!loading && !error && trips.length === 0 && (
        <p className="mt-5">
          No encontramos viajes para esos criterios.
        </p>
      )}

      <div className="mt-6 grid gap-4">
        {trips.map((t) => (
          <TripCard key={t.id} trip={t} />
        ))}
      </div>
    </section>
  );
}