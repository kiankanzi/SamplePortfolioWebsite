"use client";

import { useCallback, useState } from "react";
import { postJson } from "@/lib/client-fetch";

// Shared request state for atelier forms: busy flag, field errors, a message line.
export function useSubmit() {
  const [state, setState] = useState({ busy: false, fields: {}, error: null, message: null });
  const submit = useCallback(async (url, body, method = "POST", success = "Saved.") => {
    setState({ busy: true, fields: {}, error: null, message: null });
    const res = await postJson(url, body, method);
    if (!res.ok) {
      setState({ busy: false, fields: res.fields ?? {}, error: res.error, message: null });
      return null;
    }
    setState({ busy: false, fields: {}, error: null, message: success });
    return res;
  }, []);
  const clear = useCallback(() => setState((s) => ({ ...s, message: null, error: null })), []);
  return { ...state, submit, clear };
}

export function SaveLine({ busy, error, message, label = "Save", busyLabel = "Saving…", extra = null }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-10 flex flex-wrap items-center gap-4 border-t border-line bg-obsidian/95 px-4 py-4 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
      <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
        {busy ? busyLabel : label}
      </button>
      {extra}
      <p aria-live="polite" className={`text-sm ${error ? "text-danger" : "text-success"}`}>
        {error ?? message}
      </p>
    </div>
  );
}
