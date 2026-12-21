// Browser helper for the JSON route handlers: never throws, always returns { ok, ...data }.
export async function postJson(url, body, method = "POST") {
  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, status: res.status, error: data.error || "Something went wrong. Please try again.", fields: data.fields ?? {} };
    }
    return { ok: true, status: res.status, ...data };
  } catch {
    return { ok: false, status: 0, error: "We couldn't reach the server. Check your connection and try again.", fields: {} };
  }
}
