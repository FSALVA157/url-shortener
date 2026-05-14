const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

function getToken(): string | null {
  return localStorage.getItem('token');
}

function getRole(): string | null {
  return localStorage.getItem('role');
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  auth = false,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw error;
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export interface RegisterResponse {
  id: string;
  email: string;
}

export interface LoginResponse {
  access_token: string;
  expires_in: number;
}

export interface UrlResponse {
  id: string;
  short_code: string;
  destination_url: string;
  short_url: string;
  expires_at: string | null;
  click_count: number;
  created_at: string;
}

export interface PaginatedResponse {
  data: UrlResponse[];
  total: number;
  page: number;
  limit: number;
}

export interface AdminUrlResponse extends UrlResponse {
  owner_email: string;
}

export interface AdminPaginatedResponse {
  data: AdminUrlResponse[];
  total: number;
  page: number;
  limit: number;
}

export function register(email: string, password: string) {
  return request<RegisterResponse>('POST', '/auth/register', { email, password });
}

export function login(email: string, password: string) {
  return request<LoginResponse>('POST', '/auth/login', { email, password });
}

export function createUrl(dto: { destination_url: string; custom_code?: string; expires_at?: string }) {
  return request<UrlResponse>('POST', '/urls', dto, true);
}

export function getUrls(page = 1, limit = 20) {
  return request<PaginatedResponse>('GET', `/urls?page=${page}&limit=${limit}`, undefined, true);
}

export function deleteUrl(id: string) {
  return request<void>('DELETE', `/urls/${id}`, undefined, true);
}

export function getAdminUrls(page = 1, limit = 50, userId?: string) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (userId) params.set('user_id', userId);
  return request<AdminPaginatedResponse>('GET', `/admin/urls?${params}`, undefined, true);
}

export function adminDeleteUrl(id: string) {
  return request<void>('DELETE', `/admin/urls/${id}`, undefined, true);
}

export function storeAuthData(token: string, role: string) {
  localStorage.setItem('token', token);
  localStorage.setItem('role', role);
}

export function clearAuthData() {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
}

export { getToken, getRole };
