"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { postJson } from "@/lib/client-fetch";

export function MessageToggle({ id, handled }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <button
        type="button"
        disabled={busy}
        className="btn btn-outline btn-sm"
        onClick={async () => {
          setBusy(true);
          const res = await postJson(`/api/admin/messages/${id}`, {}, "PATCH");
          setBusy(false);
          if (!res.ok) return setError(res.error);
          router.refresh();
        }}
      >
        {busy ? "Saving…" : handled ? "Reopen" : "Mark answered"}
      </button>
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
