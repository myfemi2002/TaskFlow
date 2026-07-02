"use client";

import { useEffect, useState } from "react";
import { AuthResponse, DashboardStats, apiRequest } from "@/lib/taskflow-api";

const emptyStats: DashboardStats = {
  totalProjects: 0,
  totalTasks: 0,
  pendingTasks: 0,
  completedTasks: 0,
  overdueTasks: 0,
};

const statCards = [
  { key: "totalProjects", label: "Total Projects" },
  { key: "totalTasks", label: "Total Tasks" },
  { key: "pendingTasks", label: "Pending Tasks" },
  { key: "completedTasks", label: "Completed Tasks" },
  { key: "overdueTasks", label: "Overdue Tasks" },
] as const;

export function DashboardView({ auth }: { auth: AuthResponse | null }) {
  const [stats, setStats] = useState<DashboardStats>(emptyStats);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth) {
      setStats(emptyStats);
      return;
    }

    setLoading(true);
    setError(null);

    apiRequest<DashboardStats>("/api/dashboard", { token: auth.token })
      .then(setStats)
      .catch((requestError) => {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not load dashboard stats.",
        );
      })
      .finally(() => setLoading(false));
  }, [auth]);

  return (
    <section className="mt-8">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-white">Overview</h2>
          <p className="mt-2 text-sm text-slate-300">
            Your backend summary is pulled live from the protected dashboard
            endpoint.
          </p>
        </div>
      </div>

      {!auth ? (
        <div className="rounded-[2rem] border border-dashed border-white/15 bg-slate-950/35 p-8 text-sm text-slate-300">
          Sign in above to load dashboard metrics.
        </div>
      ) : error ? (
        <div className="rounded-[2rem] border border-rose-300/20 bg-rose-400/10 p-6 text-sm text-rose-100">
          {error}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {statCards.map((card) => (
            <article
              key={card.key}
              className="rounded-[1.75rem] border border-white/10 bg-white/6 p-5 shadow-lg shadow-black/20"
            >
              <p className="text-sm uppercase tracking-[0.25em] text-cyan-200/90">
                {card.label}
              </p>
              <p className="mt-4 text-4xl font-semibold text-white">
                {loading ? "--" : stats[card.key]}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
