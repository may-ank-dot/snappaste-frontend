const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080").replace(/\/$/, "");

async function parseError(res) {
  let message = `Request failed (${res.status})`;
  try {
    const data = await res.json();
    if (data?.error) message = data.error;
    else if (data?.message) message = data.message;
  } catch {
    try {
      const text = await res.text();
      if (text) message = text;
    } catch {
      // keep default
    }
  }
  const err = new Error(message);
  err.status = res.status;
  return err;
}

export async function createPaste({ title, content, language, expiryOption, password }) {
  const payload = { title, content, language, expiryOption };
  if (password && password.trim().length > 0) {
    payload.password = password;
  }

  const res = await fetch(`${API_BASE}/api/pastes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw await parseError(res);
  return res.json();
}

export async function getPaste(id) {
  const res = await fetch(`${API_BASE}/api/pastes/${encodeURIComponent(id)}`);
  if (!res.ok) throw await parseError(res);
  return res.json();
}

export async function unlockPaste(id, password) {
  const res = await fetch(`${API_BASE}/api/pastes/${encodeURIComponent(id)}/unlock`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) throw await parseError(res);
  return res.json();
}

export function getRawUrl(id, password) {
  const base = `${API_BASE}/api/pastes/${encodeURIComponent(id)}/raw`;
  if (password) {
    return `${base}?password=${encodeURIComponent(password)}`;
  }
  return base;
}

export function isProtectedResponse(paste) {
  return Boolean(paste?.passwordProtected ?? paste?.isPasswordProtected);
}