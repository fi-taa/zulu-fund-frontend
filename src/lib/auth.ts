import type { DemoUser, Role } from "./types";
import { API_BASE_URL, ApiError } from "./api";

const TOKEN_KEY = "zulu-fund-auth-token";
const USER_KEY = "zulu-fund-auth-user";

export interface AuthProviderInfo {
  id: string;
  label: string;
  enabled: boolean;
  demo_hint?: string;
  note?: string;
}

export interface LoginResult {
  token: string;
  user: DemoUser;
  demo: boolean;
  provider: string;
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): DemoUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as DemoUser;
  } catch {
    return null;
  }
}

export function persistSession(token: string, user: DemoUser): void {
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}

export function authHeaders(): Record<string, string> {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const unavailable = "Sign-in service unavailable. For local setup, start both servers with npm run local and retry.";

async function authRequest<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(0, unavailable);
  }
  if (res.status >= 500) throw new ApiError(res.status, unavailable);
  const data = await res.json().catch(() => { throw new ApiError(res.status, unavailable); });
  if (!res.ok) {
    const detail = (data as { detail?: string }).detail ?? (data as { error?: string }).error;
    throw new ApiError(res.status, detail ?? `Request failed: ${res.status}`);
  }
  return data as T;
}

export async function fetchAuthProviders(): Promise<{ default: string; providers: AuthProviderInfo[] }> {
  return authRequest("/api/auth/providers");
}

const AUTH_ROUTES = ["/login", "/signup", "/forgot-password"];

export function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some((path) => pathname === path);
}

type SessionPayload = {
  token: string;
  user: { id: string; name: string; email: string; role: Role; active: boolean };
  demo: boolean;
  provider: string;
};

function storeLogin(data: SessionPayload): LoginResult {
  const user: DemoUser = {
    id: data.user.id,
    name: data.user.name,
    email: data.user.email,
    role: data.user.role,
    active: data.user.active,
  };
  persistSession(data.token, user);
  return { token: data.token, user, demo: data.demo, provider: data.provider };
}

export async function loginWithPassword(email: string, password: string): Promise<LoginResult> {
  const data = await authRequest<SessionPayload>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  return storeLogin(data);
}

export async function registerAccount(name: string, email: string, password: string): Promise<LoginResult> {
  const data = await authRequest<SessionPayload>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
  return storeLogin(data);
}

export async function fetchMe(): Promise<DemoUser> {
  const data = await authRequest<{ id: string; name: string; email: string; role: Role; active: boolean }>(
    "/api/auth/me",
  );
  return {
    id: data.id,
    name: data.name,
    email: data.email,
    role: data.role,
    active: data.active,
  };
}

export async function logoutRemote(): Promise<void> {
  try {
    await authRequest("/api/auth/logout", { method: "POST" });
  } catch {
    // Client clears session regardless.
  } finally {
    clearSession();
  }
}
