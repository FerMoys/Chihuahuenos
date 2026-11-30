"use client";
import { useEffect, useState } from "react";
import {
  createUser,
  deleteUser,
  getUsers,
  updateUser,
} from "@/services/users.service";
import type { User } from "@/entities/User";

export default function UsersAdminPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userPhoneNumber, setUserPhoneNumber] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [rolesText, setRolesText] = useState("Client");

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try {
      setError("");
      setUsers(await getUsers());
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  function resetForm() {
    setEditingId(null);
    setUserName("");
    setUserEmail("");
    setUserPhoneNumber("");
    setUserPassword("");
    setRolesText("Client");
  }

  function startEdit(user: User) {
    setEditingId(user.id);
    setUserName(user.userName);
    setUserEmail(user.userEmail);
    setUserPhoneNumber(user.userPhoneNumber ?? "");
    setUserPassword("");
    setRolesText((user.userRoles ?? ["Client"]).join(", "));
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const parsedRoles = rolesText
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean);

      if (editingId) {
        const updatePayload: {
          userName: string;
          userEmail?: string;
          userPhoneNumber: string;
          userRoles: string[];
          userPassword?: string;
        } = {
          userName: userName.trim(),
          userPhoneNumber: userPhoneNumber.trim(),
          userRoles: parsedRoles.length ? parsedRoles : ["Client"],
        };
        if (userEmail.trim()) updatePayload.userEmail = userEmail.trim();
        if (userPassword.trim()) updatePayload.userPassword = userPassword;

        await updateUser(editingId, updatePayload);
      } else {
        await createUser({
          userName: userName.trim(),
          userEmail: userEmail.trim() || undefined,
          userPhoneNumber: userPhoneNumber.trim(),
          userPassword,
          userRoles: parsedRoles.length ? parsedRoles : ["Client"],
        });
      }

      resetForm();
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setBusy(true);
    setError("");
    try {
      await deleteUser(id);
      if (editingId === id) resetForm();
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h1 className="mb-5 text-3xl font-extrabold text-blue-950">
        Administrar usuarios
      </h1>

      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <form
          onSubmit={handleSubmit}
          className="grid h-fit gap-4 rounded-2xl border bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-bold text-blue-950">
            {editingId ? "Editar usuario" : "Nuevo usuario"}
          </h2>

          <label className="grid gap-1 text-sm font-semibold">
            Nombre
            <input
              required
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Ej. María Fernanda"
              className="rounded-lg border p-2.5 font-normal"
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold">
            Correo electrónico
            <input
              type="email"
              required={!editingId}
              value={userEmail}
              onChange={(e) => setUserEmail(e.target.value)}
              placeholder="correo@ejemplo.com"
              className="rounded-lg border p-2.5 font-normal"
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold">
            Teléfono
            <input
              required
              value={userPhoneNumber}
              onChange={(e) => setUserPhoneNumber(e.target.value)}
              placeholder="4421234567"
              className="rounded-lg border p-2.5 font-normal"
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold">
            Contraseña {editingId && "(déjala vacía para no cambiarla)"}
            <input
              type="password"
              required={!editingId}
              minLength={6}
              value={userPassword}
              onChange={(e) => setUserPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="rounded-lg border p-2.5 font-normal"
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold">
            Rol
            <select
              value={rolesText}
              onChange={(e) => setRolesText(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white p-2.5 font-normal outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            >
              <option value="Client">Client</option>
              <option value="Admin">Admin</option>
            </select>
          </label>

          <div className="flex gap-2">
            <button
              disabled={busy}
              className="flex-1 rounded-lg bg-blue-950 p-2.5 text-sm font-bold text-white disabled:bg-slate-300"
            >
              {busy ? "Guardando..." : editingId ? "Actualizar" : "Crear"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border px-3 py-2.5 text-sm font-semibold text-slate-700"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>

        <div className="grid content-start gap-3">
          {users.map((u) => (
            <article
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-4 shadow-sm"
            >
              <div>
                <b className="text-blue-950">{u.userName}</b>
                <p className="text-sm text-slate-600">
                  {u.userEmail} · {u.userPhoneNumber ?? "Sin teléfono"}
                </p>
                <p className="text-xs text-slate-500">
                  Roles: {(u.userRoles ?? ["Client"]).join(", ")}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(u)}
                  className="rounded-lg border px-3 py-1.5 text-xs font-semibold text-blue-950 hover:bg-slate-50"
                >
                  Editar
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDelete(u.id)}
                  className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}