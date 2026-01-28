const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api/v1";

type RequestOptions = {
  method?: string;
  body?: any;
  headers?: Record<string, string>;
};

export async function api<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    method: options.method || "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

export const authApi = {
  login: (email: string, password: string) =>
    api<{ token: string; data: { user: any } }>("/auth/login", {
      method: "POST",
      body: { email, password },
    }),
  setup: (data: { email: string; password: string; firstName: string; lastName: string }) =>
    api<{ token: string; data: { user: any } }>("/auth/setup", {
      method: "POST",
      body: data,
    }),
  checkSetup: () => api<{ data: { setupComplete: boolean } }>("/auth/setup"),
};

export const usersApi = {
  getAll: () => api<{ data: { users: any[] } }>("/users"),
  getById: (id: string) => api<{ data: { user: any } }>(`/users/${id}`),
  create: (data: any) =>
    api<{ data: { user: any } }>("/users", { method: "POST", body: data }),
  update: (id: string, data: any) =>
    api<{ data: { user: any } }>(`/users/${id}`, { method: "PUT", body: data }),
  delete: (id: string) => api(`/users/${id}`, { method: "DELETE" }),
};

export const projectsApi = {
  getAll: () => api<{ data: { projects: any[] } }>("/projects"),
  getRoles: (slug: string) => api<{ data: { roles: any } }>(`/projects/${slug}/roles`),
  create: (data: any) =>
    api<{ data: { project: any } }>("/projects", { method: "POST", body: data }),
};

export interface SSOLoginResponse {
  user: {
    email: string;
    firstName: string;
    lastName: string;
    username: string;
  };
  projects: Array<{
    slug: string;
    name: string;
    roleId: string;
    adminUrl: string;
  }>;
  isSuperAdmin: boolean;
}

export const ssoApi = {
  login: (email: string, password: string) =>
    api<{ status: string; data: SSOLoginResponse }>("/sso/login", {
      method: "POST",
      body: { email, password },
    }),
  selectProject: (email: string, projectSlug: string) =>
    api<{ status: string; data: { redirectUrl: string } }>("/sso/select-project", {
      method: "POST",
      body: { email, projectSlug },
    }),
};
