"use client";

import { FormEvent, useEffect, useState } from "react";
import { AuthResponse, Project, apiRequest } from "@/lib/taskflow-api";

type ProjectForm = {
  name: string;
  description: string;
};

const initialForm: ProjectForm = {
  name: "",
  description: "",
};

export function ProjectsView({ auth }: { auth: AuthResponse | null }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [form, setForm] = useState<ProjectForm>(initialForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadProjects() {
    if (!auth) {
      setProjects([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await apiRequest<Project[]>("/api/projects", {
        token: auth.token,
      });
      setProjects(data);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load projects.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProjects();
  }, [auth]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!auth) {
      setError("Sign in before creating a project.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await apiRequest<Project>("/api/projects", {
        method: "POST",
        token: auth.token,
        body: form,
      });
      setForm(initialForm);
      await loadProjects();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not create project.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_1.4fr]">
      <section className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-xl shadow-black/20">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
          New Project
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-white">
          Capture the next delivery stream
        </h2>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm text-slate-300">
            Project Name
            <input
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({ ...current, name: event.target.value }))
              }
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
            />
          </label>
          <label className="block text-sm text-slate-300">
            Description
            <textarea
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              rows={5}
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
            />
          </label>
          <button
            type="submit"
            disabled={saving || !auth}
            className="rounded-full bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {saving ? "Creating..." : "Create Project"}
          </button>
        </form>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-xl shadow-black/20">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
              Project List
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-white">
              Live backend records
            </h2>
          </div>
          <button
            type="button"
            onClick={() => void loadProjects()}
            disabled={loading || !auth}
            className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white transition hover:border-cyan-300 hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-70"
          >
            Refresh
          </button>
        </div>

        {error ? (
          <p className="mt-5 rounded-2xl border border-rose-300/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </p>
        ) : null}

        {!auth ? (
          <p className="mt-6 rounded-2xl border border-dashed border-white/15 bg-slate-950/35 p-6 text-sm text-slate-300">
            Sign in to view and create projects.
          </p>
        ) : (
          <div className="mt-6 space-y-4">
            {projects.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-white/15 bg-slate-950/35 p-6 text-sm text-slate-300">
                {loading ? "Loading projects..." : "No projects found yet."}
              </p>
            ) : (
              projects.map((project) => (
                <article
                  key={project.id}
                  className="rounded-[1.5rem] border border-white/10 bg-slate-950/45 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-xl font-semibold text-white">
                      {project.name}
                    </h3>
                    <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs uppercase tracking-[0.25em] text-cyan-100">
                      Owner: {project.ownerName}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    {project.description || "No description provided."}
                  </p>
                  <p className="mt-4 text-xs uppercase tracking-[0.2em] text-slate-400">
                    Created {new Date(project.createdAt).toLocaleString()}
                  </p>
                </article>
              ))
            )}
          </div>
        )}
      </section>
    </div>
  );
}
