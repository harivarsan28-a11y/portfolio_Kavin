import type {
  ContactMessage,
  ContactPayload,
  PortfolioData,
  Profile,
  Project,
} from "@/types/portfolio";

// Defaults to this app's own Next.js API routes (works on Vercel with no PHP server).
// Set NEXT_PUBLIC_API_URL=http://localhost:8000/api to use the PHP backend instead.
const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "/api";

interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  adminToken?: string
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (adminToken) {
    headers["X-Admin-Token"] = adminToken;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  const payload = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!res.ok || !payload?.ok) {
    throw new Error(payload?.error || `API request failed (${res.status})`);
  }

  return payload.data as T;
}

export async function fetchHealth(): Promise<{
  status: string;
  php_version: string;
  db_connected: boolean;
}> {
  return apiRequest("/health");
}

export async function fetchPortfolioOverview(): Promise<PortfolioData> {
  return apiRequest<PortfolioData>("/portfolio");
}

export async function fetchProjectBySlug(slug: string): Promise<Project> {
  return apiRequest<Project>(`/projects/${encodeURIComponent(slug)}`);
}

export async function submitContactMessage(
  data: ContactPayload
): Promise<{ id: number; message: string }> {
  return apiRequest("/messages", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// --- Admin endpoints ---

export async function adminLogin(
  email: string,
  password: string
): Promise<{
  authenticated: boolean;
  role: string;
  email: string;
  token: string;
}> {
  return apiRequest("/admin/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function createProject(
  project: Partial<Project>,
  adminToken: string
): Promise<Project> {
  return apiRequest<Project>(
    "/projects",
    {
      method: "POST",
      body: JSON.stringify(project),
    },
    adminToken
  );
}

export async function updateProject(
  id: number,
  project: Partial<Project>,
  adminToken: string
): Promise<Project> {
  return apiRequest<Project>(
    `/projects/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(project),
    },
    adminToken
  );
}

export async function deleteProject(
  id: number,
  adminToken: string
): Promise<{ deleted: boolean; id: number }> {
  return apiRequest(
    `/projects/${id}`,
    {
      method: "DELETE",
    },
    adminToken
  );
}

export async function fetchMessages(adminToken: string): Promise<ContactMessage[]> {
  return apiRequest<ContactMessage[]>("/messages", {}, adminToken);
}

export async function updateMessageStatus(
  id: number,
  status: "unread" | "read" | "archived",
  adminToken: string
): Promise<{ id: number; status: string }> {
  return apiRequest(
    `/messages/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
    adminToken
  );
}

export async function deleteMessage(
  id: number,
  adminToken: string
): Promise<{ deleted: boolean; id: number }> {
  return apiRequest(
    `/messages/${id}`,
    {
      method: "DELETE",
    },
    adminToken
  );
}

export async function updateProfile(
  profile: Partial<Profile>,
  adminToken: string
): Promise<Profile> {
  return apiRequest<Profile>(
    "/profile",
    {
      method: "PUT",
      body: JSON.stringify(profile),
    },
    adminToken
  );
}
