export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
const KEY = "dinrs-session";

export const saveSession = (session) => localStorage.setItem(KEY, JSON.stringify(session));
export const clearSession = () => localStorage.removeItem(KEY);
export const hasSession = () => localStorage.getItem(KEY) !== null;

let refreshing = null;

async function refresh(refreshToken) {
  const res = await fetch(`${API_URL}/auth/refresh`, {method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refreshToken })});
  if (res.status === 401) {
    clearSession();
    window.dispatchEvent(new Event("dinrs-logout"));
    return null;
  }
  if (!res.ok) throw new Error("Couldn't renew your login.");
  const session = await res.json();
  saveSession(session);
  return session.accessToken;
}

export async function getAccessToken() {
  const session = JSON.parse(localStorage.getItem(KEY));
  if (!session) return null;
  if (session.expiresAt * 1000 - Date.now() > 60_000) return session.accessToken;
  refreshing ??= refresh(session.refreshToken).finally(() => (refreshing = null));
  return refreshing;
}