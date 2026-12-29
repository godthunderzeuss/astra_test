import { auth } from './firebase';

/** Gọi API AI kèm mã đăng nhập Firebase để máy chủ biết người gọi là ai. */
export async function aiFetch(url: string, body: unknown): Promise<Response> {
  await auth.authStateReady();
  const token = await auth.currentUser?.getIdToken();
  return fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
}
