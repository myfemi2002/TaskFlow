"use client";

import { FormEvent, useEffect, useState } from "react";
import { AuthResponse, Project, TaskItem, apiRequest } from "@/lib/taskflow-api";

type TaskForm = {
  title: string;
  description: string;
  projectId: string;
  status: string;
  priority: string;
  dueDate: string;
};

const statuses = ["Todo", "InProgress", "Review", "Done"];
const priorities = ["Low", "Medium", "High", "Urgent"];

const initialForm: TaskForm = {
  title: "",
  description: "",
  projectId: "",
  status: "Todo",
  priority: "Medium",
  dueDate: "",
};

export function TasksView({ auth }: { auth: AuthResponse | null }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [filterProjectId, setFilterProjectId] = useState("");
  const [form, setForm] = useState<TaskForm>(initialForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadProjects() {
    if (!auth) {
      setProjects([]);
      return;
    }

    const data = await apiRequest<Project[]>("/api/projects", {
      token: auth.token,
    });
    setProjects(data);
    setForm((current) => ({
      ...current,
      projectId: current.projectId || data[0]?.id.toString() || "",
    }));
  }

  async function loadTasks(projectId?: string) {
    if (!auth) {
      setTasks([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const query = projectId ? `?projectId=${projectId}` : "";
      const data = await apiRequest<TaskItem[]>(`/api/tasks${query}`, {
        token: auth.token,
      });
      setTasks(data);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load tasks.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!auth) {
      setProjects([]);
      setTasks([]);
      return;
    }

    loadProjects()
      .then(() => loadTasks())
      .catch((requestError) => {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not initialize task data.",
        );
      });
  }, [auth]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!auth) {
      setError("Sign in before creating a task.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await apiRequest<TaskItem>("/api/tasks", {
        method: "POST",
        token: auth.token,
        body: {
          title: form.title,
          description: form.description || null,
          projectId: Number(form.projectId),
          status: form.status,
          priority: form.priority,
          dueDate: form.dueDate || null,
        },
      });
      setForm((current) => ({
        ...initialForm,
        projectId: current.projectId,
      }));
      await loadTasks(filterProjectId);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not create task.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.05fr_1.45fr]">
      <section className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-xl shadow-black/20">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
          New Task
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-white">
          Plan work against active projects
        </h2>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm text-slate-300">
            Title
            <input
              value={form.title}
              onChange={(event) =>
                setForm((current) => ({ ...current, title: event.target.value }))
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
              rows={4}
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
            />
          </label>
          <label className="block text-sm text-slate-300">
            Project
            <select
              value={form.projectId}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  projectId: event.target.value,
                }))
              }
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
            >
              <option value="">Select a project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="block text-sm text-slate-300">
              Status
              <select
                value={form.status}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    status: event.target.value,
                  }))
                }
                className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-slate-300">
              Priority
              <select
                value={form.priority}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    priority: event.target.value,
                  }))
                }
                className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
              >
                {priorities.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-slate-300">
              Due Date
              <input
                type="datetime-local"
                value={form.dueDate}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    dueDate: event.target.value,
                  }))
                }
                className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={saving || !auth || !form.projectId}
            className="rounded-full bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {saving ? "Creating..." : "Create Task"}
          </button>
        </form>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-xl shadow-black/20">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
              Task Board
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-white">
              Track work in flight
            </h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={filterProjectId}
              onChange={(event) => {
                const nextValue = event.target.value;
                setFilterProjectId(nextValue);
                void loadTasks(nextValue);
              }}
              disabled={!auth}
              className="rounded-full border border-white/10 bg-slate-950/60 px-4 py-2 text-sm text-white outline-none transition focus:border-cyan-300"
            >
              <option value="">All projects</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => void loadTasks(filterProjectId)}
              disabled={loading || !auth}
              className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white transition hover:border-cyan-300 hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-70"
            >
              Refresh
            </button>
          </div>
        </div>

        {error ? (
          <p className="mt-5 rounded-2xl border border-rose-300/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </p>
        ) : null}

        {!auth ? (
          <p className="mt-6 rounded-2xl border border-dashed border-white/15 bg-slate-950/35 p-6 text-sm text-slate-300">
            Sign in to manage tasks.
          </p>
        ) : (
          <div className="mt-6 space-y-4">
            {tasks.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-white/15 bg-slate-950/35 p-6 text-sm text-slate-300">
                {loading ? "Loading tasks..." : "No tasks found for this view."}
              </p>
            ) : (
              tasks.map((task) => (
                <article
                  key={task.id}
                  className="rounded-[1.5rem] border border-white/10 bg-slate-950/45 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-semibold text-white">
                        {task.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-300">
                        {task.projectName}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs uppercase tracking-[0.2em]">
                      <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-cyan-100">
                        {task.status}
                      </span>
                      <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-amber-100">
                        {task.priority}
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    {task.description || "No description provided."}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-4 text-xs uppercase tracking-[0.2em] text-slate-400">
                    <span>
                      Assigned: {task.assignedToUserName || "Unassigned"}
                    </span>
                    <span>
                      Due:{" "}
                      {task.dueDate
                        ? new Date(task.dueDate).toLocaleString()
                        : "Not set"}
                    </span>
                  </div>
                </article>
              ))
            )}
          </div>
        )}
      </section>
    </div>
  );
}
