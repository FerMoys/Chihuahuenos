"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { login } from "@/services/auth.service";

export default function LoginPage() {
  const router = useRouter();
  const [userEmail, setEmail] = useState("");
  const [userPassword, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try { await login({ userEmail, userPassword }); router.push("/"); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-md px-4 py-16"><h1 className="text-3xl font-extrabold text-blue-950">Iniciar sesión</h1>
    <form onSubmit={submit} className="mt-6 grid gap-4 rounded-2xl border bg-white p-6">
      <label className="grid gap-1 text-sm">Correo<input type="email" required value={userEmail} onChange={e => setEmail(e.target.value)} className="rounded-lg border p-3" /></label>
      <label className="grid gap-1 text-sm">Contraseña<input type="password" required value={userPassword} onChange={e => setPassword(e.target.value)} className="rounded-lg border p-3" /></label>
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button disabled={busy} className="rounded-lg bg-blue-950 p-3 font-bold text-white">{busy ? "Ingresando..." : "Entrar"}</button>
      <p className="text-sm">¿No tienes cuenta? <Link className="font-bold text-blue-800" href="/register">Regístrate</Link></p>
    </form></main>;
}
