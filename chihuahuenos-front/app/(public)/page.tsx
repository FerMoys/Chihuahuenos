import Link from "next/link";


export default function HomePage() {
  return <section className="overflow-hidden rounded-3xl bg-blue-950 px-8 py-16 text-white md:px-16">
    <p className="text-sm font-bold uppercase tracking-[.2em] text-blue-200">Chihuahueños S.A. de C.V.</p>
    <h1 className="mt-4 max-w-2xl text-4xl font-extrabold md:text-6xl">Tu próximo viaje comienza aquí.</h1>
    <p className="mt-5 max-w-xl text-blue-100">Encuentra rutas, compara horarios y reserva tus asientos de forma sencilla.</p>
    <Link href="/search" className="mt-8 inline-block rounded-xl bg-white px-6 py-3 font-bold text-blue-950">Buscar viajes</Link>
  </section>;
}
