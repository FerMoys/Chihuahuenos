import { Suspense } from "react";
import ResultsContent from "./ResultsContent";

export default function ResultsPage() {
  return (
    <Suspense fallback={<p className="mt-5">Cargando resultados...</p>}>
      <ResultsContent />
    </Suspense>
  );
}