"use client";

import { FormEvent, useEffect, useState } from "react";
import { AuthResponse, LoginRequest, apiRequest } from "@/lib/taskflow-api";

const STORAGE_KEY = "taskflow.auth";

const defaultCredentials: LoginRequest = {
  email: "admin@taskflow.local",
  password: "Password123!",
};

export function getStoredAuth(): AuthResponse | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.sessionStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as AuthResponse) : null;
}

export function AuthPanel({
  auth,
  onAuthChanged,
}: {
  auth: AuthResponse | null;
  onAuthChanged: (auth: AuthResponse | null) => void;
}) {
  const [form, setForm] = useState<LoginRequest>(defaultCredentials);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = getStoredAuth();
    if (stored && !auth) {
      onAuthChanged(stored);
    }
  }, [auth, onAuthChanged]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const nextAuth = await apiRequest<AuthResponse>("/api/auth/login", {
        method: "POST",
        body: form,
      });

      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
      onAuthChanged(nextAuth);
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Login failed.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    window.sessionStorage.removeItem(STORAGE_KEY);
    onAuthChanged(null);
  }

  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-xl shadow-black/20 backdrop-blur">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xl">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
            Access
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-white">
            Sign in to your TaskFlow workspace
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            The development seeder is active, so you can log in immediately with
            the seeded admin account or switch to the manager or employee
            account later in Swagger.
          </p>
          <div className="mt-4 rounded-2xl border border-cyan-300/20 bg-slate-950/40 p-4 text-sm text-slate-200">
            <p>Email: admin@taskflow.local</p>
            <p>Password: Password123!</p>
          </div>
        </div>

        {auth ? (
          <div className="w-full max-w-md rounded-[1.5rem] border border-emerald-300/20 bg-emerald-300/10 p-5">
            <p className="text-sm uppercase tracking-[0.25em] text-emerald-200">
              Logged In
            </p>
            <h3 className="mt-2 text-xl font-semibold text-white">
              {auth.fullName}
            </h3>
            <p className="mt-1 text-sm text-emerald-100/85">
              {auth.email} · {auth.role}
            </p>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-5 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white transition hover:border-white/40 hover:bg-white/10"
            >
              Sign out
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5"
          >
            <label className="block text-sm text-slate-300">
              Email
              <input
                value={form.email}
                onChange={(event) =>
                  setForm((current) => ({ ...current, email: event.target.value }))
                }
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
              />
            </label>
            <label className="mt-4 block text-sm text-slate-300">
              Password
              <input
                type="password"
                value={form.password}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    password: event.target.value,
                  }))
                }
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
              />
            </label>
            {error ? (
              <p className="mt-4 rounded-2xl border border-rose-300/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={loading}
              className="mt-5 w-full rounded-full bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
