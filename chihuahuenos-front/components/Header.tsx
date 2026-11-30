"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bus,
  Search,
  Ticket,
  LogIn,
  UserPlus,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
} from "lucide-react";
import { logout } from "@/services/auth.service";

function isAdminFromStorage(): boolean {
  if (typeof window === "undefined") return false;

  const adminRoles = ["admin", "superadmin"];
  const hasAdminRole = (roles?: unknown) =>
    Array.isArray(roles) &&
    roles.some(
      (r) => typeof r === "string" && adminRoles.includes(r.toLowerCase()),
    );

  try {
    const rawUser = localStorage.getItem("user");
    if (rawUser) {
      const parsed = JSON.parse(rawUser);
      if (hasAdminRole(parsed?.userRoles) || hasAdminRole(parsed?.roles)) {
        return true;
      }
    }
  } catch {
    // Ignorar errores de parseo
  }

  try {
    const token = localStorage.getItem("access_token");
    if (token) {
      const parts = token.split(".");
      if (parts.length === 3) {
        const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split("")
            .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
            .join(""),
        );
        const payload = JSON.parse(jsonPayload);
        return hasAdminRole(payload?.roles) || hasAdminRole(payload?.userRoles);
      }
    }
  } catch {
    // Ignorar tokens inválidos
  }

  return false;
}

export default function Header() {
  const [logged, setLogged] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const hasToken = !!localStorage.getItem("access_token");
    setLogged(hasToken);
    setIsAdmin(hasToken && isAdminFromStorage());
  }, [pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    logout();
    setLogged(false);
    setIsAdmin(false);
    setMenuOpen(false);
    router.push("/");
    router.refresh();
  };

  const navItems = [
    {
      label: "Inicio",
      href: "/",
      icon: Bus,
    },
    {
      label: "Viajes",
      href: "/trips",
      icon: Bus,
    },
    {
      label: "Buscar viajes",
      href: "/search",
      icon: Search,
    },
    ...(logged
      ? [
          {
            label: "Mis boletos",
            href: "/tickets",
            icon: Ticket,
          },
        ]
      : []),
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">
        {/* LOGO */}
        <Link href="/" className="group flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-950 text-white shadow-md transition duration-300 group-hover:rotate-[-5deg] group-hover:bg-blue-800">
            <Bus size={25} strokeWidth={2.2} />
          </div>

          <div className="flex flex-col">
            <span className="text-lg font-extrabold tracking-tight text-blue-950">
              Chihuahueños
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Transporte de pasajeros
            </span>
          </div>
        </Link>

        {/* NAVEGACIÓN DESKTOP */}
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  active
                    ? "bg-blue-50 text-blue-950"
                    : "text-slate-600 hover:bg-slate-100 hover:text-blue-950"
                }`}
              >
                <Icon
                  size={17}
                  className={`transition-transform duration-200 group-hover:scale-110 ${
                    active ? "text-blue-700" : "text-slate-400"
                  }`}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* ACCIONES DESKTOP */}
        <div className="hidden items-center gap-3 md:flex">
          {logged ? (
            <>

              {isAdmin && (
                <Link
                  href="/dashboard"
                  className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-200 ${
                    pathname.startsWith("/dashboard")
                      ? "bg-blue-800 text-white shadow-md"
                      : "bg-blue-950 text-white shadow-sm hover:bg-blue-800"
                  }`}
                >
                  <LayoutDashboard size={17} />
                  Mi dashboard
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition-all duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut size={17} />
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-blue-950"
              >
                <LogIn size={17} />
                Iniciar sesión
              </Link>

              <Link
                href="/register"
                className="flex items-center gap-2 rounded-xl bg-blue-950 px-5 py-2.5 text-sm font-bold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-800 hover:shadow-lg active:translate-y-0"
              >
                <UserPlus size={17} />
                Registrarme
              </Link>
            </>
          )}
        </div>

        {/* BOTÓN MÓVIL */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-blue-950 transition hover:bg-slate-100 md:hidden"
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* MENÚ MÓVIL */}
      <div
        className={`overflow-hidden border-t border-slate-100 bg-white transition-all duration-300 md:hidden ${
          menuOpen
            ? "max-h-96 opacity-100"
            : "max-h-0 border-transparent opacity-0"
        }`}
      >
        <nav className="grid gap-1 px-5 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-blue-50 text-blue-950"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon size={19} />
                {item.label}
              </Link>
            );
          })}

          {logged && isAdmin && (
            <Link
              href="/dashboard/routes"
              className="mt-1 flex items-center gap-3 rounded-xl bg-blue-950 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-800"
            >
              <LayoutDashboard size={19} />
              Mi dashboard
            </Link>
          )}

          <div className="my-2 border-t border-slate-100" />

          {logged ? (
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={19} />
              Cerrar sesión
            </button>
          ) : (
            <>
              <Link
                href="/login"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                <LogIn size={19} />
                Iniciar sesión
              </Link>

              <Link
                href="/register"
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-950 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-800"
              >
                <UserPlus size={18} />
                Registrarme
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}