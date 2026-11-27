/**
 * Server-side check of the browser's session token against the site's own
 * Supabase auth (`app_me`). Returns the user id, or null when not signed in.
 */
export async function verifyUser(token: string | null): Promise<string | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!token || !url || !key) return null;
  try {
    const res = await fetch(`${url}/rest/v1/rpc/app_me`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        'x-session-token': token,
      },
      body: '{}',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const user = (await res.json()) as { id?: string } | null;
    return user?.id ?? null;
  } catch {
    return null;
  }
}
