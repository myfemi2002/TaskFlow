export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5167";

export type LoginRequest = {
  email: string;
  password: string;
};

export type AuthResponse = {
  token: string;
  expiresAt: string;
  userId: number;
  fullName: string;
  email: string;
  role: string;
};

export type DashboardStats = {
  totalProjects: number;
  totalTasks: number;
  pendingTasks: number;
  completedTasks: number;
  overdueTasks: number;
};

export type Project = {
  id: number;
  name: string;
  description: string | null;
  ownerId: number;
  ownerName: string;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string | null;
  archivedAt: string | null;
};

export type TaskItem = {
  id: number;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  projectId: number;
  projectName: string;
  assignedToUserId: number | null;
  assignedToUserName: string | null;
  isArchived: boolean;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string | null;
  archivedAt: string | null;
};

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  token?: string | null;
  body?: unknown;
};

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    const payload = (await tryReadJson(response)) as { message?: string } | null;
    throw new Error(payload?.message ?? "The request could not be completed.");
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

async function tryReadJson(response: Response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}
