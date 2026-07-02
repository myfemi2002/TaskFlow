"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { AuthPanel, getStoredAuth } from "@/components/auth-panel";
import { DashboardView } from "@/components/dashboard-view";
import { ProjectsView } from "@/components/projects-view";
import { TasksView } from "@/components/tasks-view";
import { AuthResponse } from "@/lib/taskflow-api";

type WorkspaceSection = "dashboard" | "projects" | "tasks";

const copyBySection: Record<
  WorkspaceSection,
  { title: string; subtitle: string }
> = {
  dashboard: {
    title: "Delivery Dashboard",
    subtitle:
      "Monitor the health of your projects, tasks, and overdue work from one browser-based control room.",
  },
  projects: {
    title: "Projects",
    subtitle:
      "Create and review project spaces that the API persists in SQL Server through your existing TaskFlow backend.",
  },
  tasks: {
    title: "Tasks",
    subtitle:
      "Plan work, assign priorities, and keep the task stream connected directly to the protected API endpoints.",
  },
};

export function WorkspaceClient({ section }: { section: WorkspaceSection }) {
  const [auth, setAuth] = useState<AuthResponse | null>(() => getStoredAuth());
  const pageCopy = copyBySection[section];

  return (
    <AppShell title={pageCopy.title} subtitle={pageCopy.subtitle}>
      <AuthPanel auth={auth} onAuthChanged={setAuth} />
      <div className="mt-8">
        {section === "dashboard" ? <DashboardView auth={auth} /> : null}
        {section === "projects" ? <ProjectsView auth={auth} /> : null}
        {section === "tasks" ? <TasksView auth={auth} /> : null}
      </div>
    </AppShell>
  );
}
