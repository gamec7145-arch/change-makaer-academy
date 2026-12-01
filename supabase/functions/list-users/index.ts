// list-users: Admin Panel-er Dashboard > Users-er jonno.
// Admin-er access token diye call korle Supabase Auth-er shob user-er
// id, email, sign-up date (created_at) ar last sign-in ferot dey.
// Email shudhu Auth-ei thake (kono table-e na), tai ei function chara
// Admin Panel theke mail-er list pawa jay na.
//
// Auth: Bearer <admin access token> -> /auth/v1/user verify ->
// cma_admin_users table-e thakle tobei admin. Tarpor service_role key
// diye Auth Admin API call kora hoy (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
// Edge Function-e auto thake — kono notun secret lage na).

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(status: number, data: unknown): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

async function isAdmin(accessToken: string): Promise<boolean> {
  try {
    const me = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${accessToken}` },
    });
    if (!me.ok) return false;
    const user = await me.json();
    if (!user?.id) return false;
    const r = await fetch(
      `${SUPABASE_URL}/rest/v1/cma_admin_users?select=user_id&user_id=eq.${encodeURIComponent(user.id)}`,
      { headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` } },
    );
    if (!r.ok) return false;
    const rows = await r.json();
    return Array.isArray(rows) && rows.length > 0;
  } catch {
    return false;
  }
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json(405, { error: "POST only" });
  if (!SUPABASE_URL || !SERVICE_KEY) {
    return json(500, { error: "Supabase env missing in Edge Function" });
  }

  const auth = req.headers.get("authorization") || "";
  const token = auth.replace(/^Bearer /i, "");
  if (!token || !(await isAdmin(token))) {
    return json(401, { error: "Admin only" });
  }

  const body = await req.json().catch(() => ({}));
  const page = Math.max(1, Number(body.page) || 1);
  const perPage = Math.min(200, Math.max(1, Number(body.per_page) || 100));

  const r = await fetch(
    `${SUPABASE_URL}/auth/v1/admin/users?per_page=${perPage}&page=${page}`,
    { headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` } },
  );
  if (!r.ok) return json(r.status, { error: "Auth admin API failed" });
  const data = await r.json();
  const users = (data.users || []).map((u: Record<string, unknown>) => ({
    id: u.id,
    email: u.email,
    created_at: u.created_at,
    last_sign_in_at: u.last_sign_in_at,
  }));
  return json(200, { users, total: data.total ?? users.length, page, per_page: perPage });
});
