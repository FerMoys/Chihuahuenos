
'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Map,
  Bus,
  CalendarDays,
  ChevronRight,
} from "lucide-react";

const menuItems = [
  {
    label: "Inicio",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Rutas",
    href: "/dashboard/routes",
    icon: Map,
  },
  {
    label: "Autobuses",
    href: "/dashboard/buses",
    icon: Bus,
  },
  {
    label: "Viajes",
    href: "/dashboard/trips",
    icon: CalendarDays,
  },
  
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-100 md:grid md:grid-cols-[250px_1fr]">

      {/* SIDEBAR */}
      <aside className="bg-blue-950 p-5 text-white shadow-xl">

        {/* LOGO */}
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg px-2 py-3 text-lg font-extrabold transition hover:text-blue-300"
        >
          <Bus size={25} />
          Chihuahueños
        </Link>

        <p className="mb-3 mt-8 px-3 text-xs font-semibold uppercase tracking-widest text-blue-300">
          Administración
        </p>

        {/* NAVEGACIÓN */}
        <nav className="grid gap-2">

          {menuItems.map((item) => {
            const Icon = item.icon;

            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  group relative flex items-center justify-between
                  rounded-xl px-4 py-3 text-sm font-medium
                  transition-all duration-200 ease-in-out
                  ${
                    isActive
                      ? "bg-blue-700 text-white shadow-lg shadow-blue-950/30"
                      : "text-blue-100 hover:translate-x-1 hover:bg-blue-900 hover:text-white"
                  }
                `}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    size={19}
                    className={`transition-transform duration-200 ${
                      isActive
                        ? "text-white"
                        : "text-blue-300 group-hover:scale-110 group-hover:text-white"
                    }`}
                  />

                  {item.label}
                </span>

                {isActive && (
                  <ChevronRight size={17} className="text-blue-200" />
                )}

                {/* INDICADOR ACTIVO */}
                {isActive && (
                  <span className="absolute left-0 top-2 h-[calc(100%-16px)] w-1 rounded-r-full bg-cyan-300" />
                )}
              </Link>
            );
          })}

        </nav>

        {/* PIE DE SIDEBAR */}
        <div className="mt-10 border-t border-blue-800 pt-5">
          <p className="px-3 text-xs text-blue-300">
            Panel de administración
          </p>
          <p className="mt-1 px-3 text-xs text-blue-400">
            Chihuahueños S.A. de C.V.
          </p>
        </div>

      </aside>

      {/* CONTENIDO */}
      <main className="min-w-0 p-6">
        {children}
      </main>

    </div>
  );
}
