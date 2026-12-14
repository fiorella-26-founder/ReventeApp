import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config';

export const TOKEN_STORAGE_KEY = '@revente_token';
export const USER_STORAGE_KEY = '@revente_user';

type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  unauthorizedHandler = handler;
}

export interface ApiOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
}

export async function api<T = any>(
  path: string,
  options: ApiOptions = {},
): Promise<T> {
  const { method = 'GET', body } = options;
  const token = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let json: any = null;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
  }

  if (res.status === 401) {
    await Promise.all([
      AsyncStorage.removeItem(TOKEN_STORAGE_KEY),
      AsyncStorage.removeItem(USER_STORAGE_KEY),
    ]);
    unauthorizedHandler?.();
    throw new Error(json?.mensaje || 'Tu sesión expiró. Inicia sesión nuevamente.');
  }

  if (!res.ok) {
    const details =
      Array.isArray(json?.detalles) && json.detalles.length > 0
        ? ` (${json.detalles.join(', ')})`
        : '';
    const message =
      json?.mensaje ||
      json?.message ||
      `Error en la solicitud (${res.status})`;
    throw new Error(`${message}${details}`);
  }

  return (json?.data ?? null) as T;
}
