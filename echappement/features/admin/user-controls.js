"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { postJson } from "@/lib/client-fetch";

// Role and suspension for one account. The server refuses self-changes and removing the last admin.
export function UserControls({ user, self }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function update(patch) {
    setBusy(true);
    setError(null);
    const res = await postJson(`/api/admin/users/${user.id}`, patch, "PATCH");
    setBusy(false);
    if (!res.ok) return setError(res.error);
    router.refresh();
  }

  if (self) return <span className="text-xs text-muted">You</span>;
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor={`role-${user.id}`}>
          Role for {user.name}
        </label>
        <select
          id={`role-${user.id}`}
          value={user.role}
          disabled={busy}
          onChange={(e) => update({ role: e.target.value })}
          className="input-box h-9 !w-auto bg-obsidian px-2 text-xs text-ivory"
        >
          <option value="CUSTOMER">Client</option>
          <option value="STAFF">Staff</option>
          <option value="ADMIN">Admin</option>
        </select>
        <button type="button" disabled={busy} onClick={() => update({ status: user.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" })} className="btn btn-outline btn-sm">
          {user.status === "ACTIVE" ? "Suspend" : "Reinstate"}
        </button>
      </div>
      {error && <p className="max-w-64 text-right text-xs text-danger">{error}</p>}
    </div>
  );
}
