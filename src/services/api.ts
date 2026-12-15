// The one shared helper between services and the network (see CODING_STANDARDS.md §2).
// Not called yet: services return mock data until the Node/Express API exists.

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000';

export async function apiRequest<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // send the auth cookie set by the Express API
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  if (!response.ok) {
    // Express handlers should respond with { message: '...' } on errors.
    const data = await response.json().catch(() => null);
    throw new Error(data?.message || `Request failed (${response.status}).`);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
