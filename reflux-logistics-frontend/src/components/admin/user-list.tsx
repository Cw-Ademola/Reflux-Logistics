"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

type Account = { id: string; name: string; email: string; phone: string; status: string };

export function UserList({ role }: { role: "customer" | "driver" | "restaurant_owner" }) {
  const [users, setUsers] = useState<Account[] | null>(null);
  const [message, setMessage] = useState("");

  const load = useCallback(() => apiFetch(`admin/users?role=${role}`)
    .then((data) => setUsers(data.users))
    .catch((err: Error) => setMessage(err.message)), [role]);
  useEffect(() => { load(); }, [load]);

  async function setStatus(user: Account, status: "active" | "suspended") {
    if (!window.confirm(`${status === "active" ? "Restore" : "Suspend"} ${user.name}?`)) return;
    try {
      await apiFetch(`admin/users/${user.id}/status`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }),
      });
      setMessage("Saved.");
    } catch (err) {
      setMessage((err as Error).message);
    }
    await load();
  }

  return (
    <div className="max-w-xl space-y-3">
      <p role="status">{message}</p>
      {users?.length === 0 && <p>No accounts yet.</p>}
      {users?.map((user) => (
        <section key={user.id} className="rounded-xl border border-line p-4">
          <h2 className="font-bold">{user.name}</h2>
          <p className="break-words">{user.email} · {user.phone}</p>
          <p>{user.status}</p>
          {(user.status === "active" || user.status === "suspended") && (
            <button type="button" className="underline"
              onClick={() => setStatus(user, user.status === "active" ? "suspended" : "active")}>
              {user.status === "active" ? "Suspend" : "Restore"}
            </button>
          )}
        </section>
      ))}
    </div>
  );
}