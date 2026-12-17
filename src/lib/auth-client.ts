const runtimeHost = window.location.hostname;
const fallbackBaseUrl =
  runtimeHost === 'localhost' || runtimeHost === '127.0.0.1'
    ? 'http://localhost:8787'
    : window.location.origin;

export const authApiBaseUrl = (
  import.meta.env.VITE_API_URL || fallbackBaseUrl
).replace(/\/$/, '');

interface AuthResponse<T> {
  data?: T;
  error?: { message?: string };
}

export const authRequest = async <T>(
  path: string,
  body: Record<string, unknown>
): Promise<AuthResponse<T>> => {
  try {
    const response = await fetch(`${authApiBaseUrl}/api/auth${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) {
      return {
        error: {
          message:
            data?.message || data?.error || `Erreur ${response.status}`,
        },
      };
    }

    return { data: data as T };
  } catch {
    return {
      error: {
        message: "Connexion à l'API impossible.",
      },
    };
  }
};

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role?: string;
  emailVerified?: boolean;
}

export const getAuthSession = async (): Promise<AuthUser | null> => {
  try {
    const response = await fetch(`${authApiBaseUrl}/api/me`, {
      credentials: 'include',
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { user?: AuthUser | null };
    return data.user ?? null;
  } catch {
    return null;
  }
};

export const signOutAuth = async () => {
  try {
    await fetch(`${authApiBaseUrl}/api/auth/sign-out`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
  } catch {
    // La session locale est nettoyée par l'appelant.
  }
};
