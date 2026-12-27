const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export type Role = "customer" | "driver" | "restaurant_owner" | "restaurant_staff" | "dispatcher" | "admin" | "super_admin";
export type User = { id: string; fullName: string; email: string; role: Role; status: "active" | "pending" | "suspended" };

export const home: Record<Role, string> = {
  customer: "/customer", driver: "/driver", restaurant_owner: "/restaurant", restaurant_staff: "/restaurant",
  dispatcher: "/dispatch", admin: "/admin", super_admin: "/admin",
};

async function post(path: string, body?: object) {
  const res = await fetch(`${API}/api/v1/auth/${path}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => { throw new Error("Can’t reach the server. Check your connection and try again."); });

  if (res.status === 204) return null;
  if (res.status === 429) throw new Error("Too many attempts. Wait 15 minutes and try again.");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.details?.[0]?.message ?? data.error ?? "Something went wrong");
  return data as { user: User };
}

// One shared request, so a refresh token is never sent twice at the same time.
let session: Promise<User | null> | null = null;

export function getUser(): Promise<User | null> {
  if (!session) {
    const refresh = async () => (await post("refresh"))!.user;
    const request = (navigator.locks ? navigator.locks.request("reflux-session", refresh) : refresh()) as Promise<User>;
    session = request.catch(() => { session = null; return null; });
  }
  return session;
}

export async function signIn(path: "login" | "register", body: object) {
  const { user } = (await post(path, body))!;
  session = Promise.resolve(user);
  return user;
}

export async function signOut() {
  await post("logout");
  session = null;
}