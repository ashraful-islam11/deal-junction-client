"use client";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
export const AUTH_URL =
  process.env.NEXT_PUBLIC_AUTH_URL || `${API_URL}/api/auth`;

const TOKEN_KEY = "deadjunction_token";

export function getStoredToken() {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function clearToken() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

function storeToken(token) {
  if (typeof window === "undefined") return;
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

export async function fetchAuthToken(force = false) {
  if (!force) {
    const cached = getStoredToken();
    if (cached) return cached;
  }
  const res = await fetch(`${AUTH_URL}/token`, {
    method: "GET",
    credentials: "include",
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      storeToken(null);
      return null;
    }
    throw new Error("Could not retrieve authentication token.");
  }
  const data = await res.json();
  if (data?.token) {
    storeToken(data.token);
    return data.token;
  }
  return null;
}

export async function apiFetch(path, options = {}) {
  const { method = "GET", body, headers = {}, auth = true, retry = true } = options;
  const url = path.startsWith("http") ? path : `${API_URL}${path}`;

  let token = null;
  if (auth) {
    token = getStoredToken();
    if (!token) token = await fetchAuthToken();
  }

  const reqHeaders = { ...headers };
  if (auth && token) reqHeaders.Authorization = `Bearer ${token}`;
  let payload = body;
  if (body !== undefined && !(body instanceof FormData)) {
    reqHeaders["Content-Type"] = reqHeaders["Content-Type"] || "application/json";
    payload = typeof body === "string" ? body : JSON.stringify(body);
  }

  let res = await fetch(url, {
    method,
    headers: reqHeaders,
    body: payload,
    credentials: "include",
    cache: "no-store",
  });

  if (res.status === 401 && auth && retry) {
    const fresh = await fetchAuthToken(true).catch(() => null);
    if (fresh) {
      reqHeaders.Authorization = `Bearer ${fresh}`;
      res = await fetch(url, {
        method,
        headers: reqHeaders,
        body: payload,
        credentials: "include",
        cache: "no-store",
      });
    }
  }

  let data = null;
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await res.json().catch(() => null);
  } else {
    const text = await res.text().catch(() => "");
    data = text ? { message: text } : null;
  }

  if (!res.ok) {
    const err = new Error(data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}
