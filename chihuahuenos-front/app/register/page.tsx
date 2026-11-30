"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { register } from "@/services/auth.service";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ userName: "", userPhoneNumber: "", userEmail: "", userPassword: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  function change(e: React.ChangeEvent<HTMLInputElement>) { setForm({ ...form, [e.target.name]: e.target.value }); }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try { await register(form); router.push("/login"); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-md px-4 py-12"><h1 className="text-3xl font-extrabold text-blue-950">Crear cuenta</h1>
    <form onSubmit={submit} className="mt-6 grid gap-3 rounded-2xl border bg-white p-6">
      {([{name:"userName",label:"Nombre completo",type:"text"},{name:"userPhoneNumber",label:"Teléfono",type:"tel"},{name:"userEmail",label:"Correo",type:"email"},{name:"userPassword",label:"Contraseña",type:"password"}] as const).map(f =>
        <label key={f.name} className="grid gap-1 text-sm">{f.label}<input required name={f.name} type={f.type} value={form[f.name]} onChange={change} className="rounded-lg border p-3" /></label>)}
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button disabled={busy} className="mt-2 rounded-lg bg-blue-950 p-3 font-bold text-white">{busy ? "Creando..." : "Registrarme"}</button>
      <p className="text-sm">¿Ya tienes cuenta? <Link href="/login" className="font-bold text-blue-800">Inicia sesión</Link></p>
    </form></main>;
}
