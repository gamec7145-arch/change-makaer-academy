// ============================================================
// CMA ranking — Supabase Edge Function (Deno, no dependencies)
// POST /functions/v1/ranking
//
//   { "classNo": "8", "subject": "science" }
//   -> { classNo, subject, section, count, ranking: [
//        { rank, user_id, memberId, name, avatar,
//          point, seconds, exam_title, created_at } ] }
//
//   { "listSubjects": true, "classNo"?: "8" }
//   -> { subjects: [{ classNo, subject, count }] }
//      kon class-e kon subject-e result ache (count beshi age) —
//      client default Class/Subject beche neyar jonno. classNo na
//      dile shob class-er ta dey.
//
//   { "attempts": true, "classNo": "6", "subject": "math",
//     "userId": "<uuid>" }
//   -> { attempts: [{ exam_title, point, seconds, created_at }] }
//      ekjon student oi subject-e joto exam dise — shobar topic,
//      point ar somoy (latest age). Ranking-e MOT point + MOT
//      somoy dekhay, kintu detail card-e shob attempt thake.
//
// Point (redeem point NA — eta alada, background-e chola ranking
// point): exam-er percent / 100. 100% = 1.00, 60% = 0.60.
// Proti student-er proti subject-e SHOB attempt-er point JOG
// hoy — 2 ta exam-e full mark = 2.00, 3 ta full mark = 3.00,
// 2 ta full + 1 ta 60% = 2.60. Point shoman hole MOT somoy
// (shob attempt-er seconds-er jogfol) je kom, she age jabe.
//
// Public leaderboard — kono auth lage na; shudhu nam, avatar,
// Member ID, point ar time ferot dey (mail/password kichu na).
// (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY auto thake.)
// ============================================================

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

async function rest(path: string): Promise<unknown[]> {
  const out: unknown[] = [];
  let offset = 0;
  for (;;) {
    const sep = path.includes("?") ? "&" : "?";
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/${path}${sep}limit=1000&offset=${offset}`,
      {
        headers: {
          apikey: SERVICE_KEY,
          Authorization: `Bearer ${SERVICE_KEY}`,
        },
      },
    );
    if (!res.ok) {
      throw new Error(`REST ${path} failed: ${res.status}`);
    }
    const rows = (await res.json()) as unknown[];
    out.push(...rows);
    if (rows.length < 1000) break;
    offset += 1000;
  }
  return out;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS });
  }
  try {
    if (!SUPABASE_URL || !SERVICE_KEY) {
      return json({ error: "server misconfigured" }, 500);
    }
    let classNo = "";
    let subject = "";
    let userId = "";
    let listSubjects = false;
    let attempts = false;
    if (req.method === "POST") {
      const body = (await req.json().catch(() => ({}))) as Record<
        string,
        unknown
      >;
      classNo = String(body.classNo || "");
      subject = String(body.subject || "");
      userId = String(body.userId || "");
      listSubjects = body.listSubjects === true;
      attempts = body.attempts === true;
    } else {
      const url = new URL(req.url);
      classNo = url.searchParams.get("classNo") || "";
      subject = url.searchParams.get("subject") || "";
      userId = url.searchParams.get("userId") || "";
      listSubjects = url.searchParams.get("listSubjects") === "true";
      attempts = url.searchParams.get("attempts") === "true";
    }

    // Kon class-e kon subject-e result ache (client-er default
    // Class/Subject beche neyar jonno)
    if (listSubjects) {
      const n = classNo ? Number(classNo) : NaN;
      const sectionFilter = Number.isInteger(n) && n >= 6 && n <= 12
        ? `&section=eq.${encodeURIComponent("Class " + (n === 12 ? 11 : n))}`
        : "";
      const all = (await rest(
        `cma_exam_results?select=section,subject${sectionFilter}`,
      )) as { section: string; subject: string }[];
      const counts = new Map<string, { classNo: string; subject: string; count: number }>();
      for (const r of all) {
        const m = String(r.section || "").match(/^Class (\d+)$/);
        if (!m || !r.subject) continue;
        const key = m[1] + "|" + r.subject;
        const cur = counts.get(key);
        if (cur) cur.count += 1;
        else counts.set(key, { classNo: m[1], subject: r.subject, count: 1 });
      }
      const subjects = [...counts.values()].sort((a, b) => {
        if (a.classNo !== b.classNo) return Number(a.classNo) - Number(b.classNo);
        return b.count - a.count;
      });
      return json({ subjects });
    }

    // Ekjon-er oi subject-er shob exam attempt (detail card-er jonno)
    if (attempts) {
      const n = Number(classNo);
      if (
        !Number.isInteger(n) || n < 6 || n > 12 || !subject.trim() || !userId.trim()
      ) {
        return json({ error: "classNo, subject ar userId lagbe" }, 400);
      }
      const sectionNo = n === 12 ? 11 : n;
      const rows = (await rest(
        `cma_exam_results?select=exam_title,total,correct,seconds,created_at` +
          `&section=eq.${encodeURIComponent("Class " + sectionNo)}` +
          `&subject=eq.${encodeURIComponent(subject.trim())}` +
          `&user_id=eq.${encodeURIComponent(userId.trim())}` +
          `&order=created_at.desc`,
      )) as {
        exam_title: string;
        total: number;
        correct: number;
        seconds: number;
        created_at: string;
      }[];
      return json({
        attempts: rows
          .filter((r) => Number(r.total || 0) > 0)
          .map((r) => ({
            exam_title: r.exam_title || "",
            point: Math.round((Number(r.correct || 0) / Number(r.total)) * 10000) / 10000,
            seconds: Math.max(0, Number(r.seconds || 0)),
            created_at: r.created_at || "",
          })),
      });
    }

    const n = Number(classNo);
    if (!Number.isInteger(n) || n < 6 || n > 12 || !subject.trim()) {
      return json({ error: "classNo (6-12) ar subject lagbe" }, 400);
    }
    // Class 12-er exam Class 11-er (একাদশ–দ্বাদশ) post-e thake
    const sectionNo = n === 12 ? 11 : n;
    const section = `Class ${sectionNo}`;
    const sub = subject.trim();

    type Row = {
      user_id: string;
      total: number;
      correct: number;
      seconds: number;
      exam_title: string;
      created_at: string;
    };
    const rows = (await rest(
      `cma_exam_results?select=user_id,total,correct,seconds,exam_title,created_at` +
        `&section=eq.${encodeURIComponent(section)}` +
        `&subject=eq.${encodeURIComponent(sub)}` +
        `&order=created_at.desc`,
    )) as Row[];

    // Proti user: shob attempt-er point + somoy-er JOGFOL;
    // point shoman hole MOT somoy kom je, she age
    const totals = new Map<string, {
      point: number;
      seconds: number;
      exam_title: string;
      created_at: string;
    }>();
    for (const r of rows) {
      const total = Number(r.total || 0);
      if (!total) continue;
      const point = Number(r.correct || 0) / total;
      const seconds = Math.max(0, Number(r.seconds || 0));
      const cur = totals.get(r.user_id);
      if (!cur) {
        // rows created_at desc — prothom row-i latest attempt
        totals.set(r.user_id, {
          point,
          seconds,
          exam_title: r.exam_title || "",
          created_at: r.created_at || "",
        });
      } else {
        cur.point += point;
        cur.seconds += seconds;
      }
    }
    const sorted = [...totals.entries()]
      .sort((a, b) => {
        if (b[1].point !== a[1].point) return b[1].point - a[1].point;
        if (a[1].seconds !== b[1].seconds) return a[1].seconds - b[1].seconds;
        return String(a[1].created_at).localeCompare(String(b[1].created_at));
      });

    // Profile: nam + avatar (na thakle Member ID diye dekhabe)
    const ids = sorted.map(([id]) => id);
    const profiles = new Map<string, { name: string; avatar: string }>();
    for (let i = 0; i < ids.length; i += 100) {
      const chunk = ids.slice(i, i + 100);
      const prs = (await rest(
        `cma_community_profiles?select=user_id,full_name,avatar_url` +
          `&user_id=in.(${chunk.map(encodeURIComponent).join(",")})`,
      )) as { user_id: string; full_name: string; avatar_url: string }[];
      for (const p of prs) {
        profiles.set(p.user_id, {
          name: p.full_name || "",
          avatar: p.avatar_url || "",
        });
      }
    }

    const ranking = sorted.map(([user_id, b], i) => {
      const prof = profiles.get(user_id);
      return {
        rank: i + 1,
        user_id,
        memberId: String(user_id || "").slice(0, 8).toUpperCase(),
        name: (prof && prof.name) || "Student",
        avatar: (prof && prof.avatar) || "",
        point: Math.round(b.point * 10000) / 10000,
        seconds: b.seconds,
        exam_title: b.exam_title,
        created_at: b.created_at,
      };
    });

    return json({
      classNo: String(n),
      subject: sub,
      section,
      count: ranking.length,
      ranking,
    });
  } catch (error) {
    return json({ error: String((error as Error).message || error) }, 500);
  }
});
