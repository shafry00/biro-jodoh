interface Env {
  DB: D1Database;
}

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...cors },
  });
}

export const onRequestOptions = async () => new Response(null, { headers: cors });

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const gender = url.searchParams.get("gender");
  const kota = url.searchParams.get("kota");
  const page = parseInt(url.searchParams.get("page") ?? "1");
  const limit = 12;
  const offset = (page - 1) * limit;

  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (gender) { conditions.push("jenis_kelamin = ?"); params.push(gender); }
  if (kota) { conditions.push("kota LIKE ?"); params.push(`%${kota}%`); }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const [countRes, dataRes] = await env.DB.batch([
    env.DB.prepare(`SELECT COUNT(*) as total FROM profiles ${where}`).bind(...params),
    env.DB.prepare(`SELECT * FROM profiles ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`).bind(...params, limit, offset),
  ]);

  const total = (countRes.results[0] as { total: number }).total;
  return json({ data: dataRes.results, total, page, totalPages: Math.ceil(total / limit) });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await request.json<Record<string, unknown>>();

  const { nama, usia, jenis_kelamin, kota, pekerjaan, pendidikan, bio, cari_gender, cari_usia_min, cari_usia_maks } = body;

  if (!nama || !usia || !jenis_kelamin || !kota || !pekerjaan || !pendidikan || !cari_gender) {
    return json({ error: "Field wajib tidak lengkap" }, 400);
  }
  if (!["L", "P"].includes(String(jenis_kelamin))) return json({ error: "jenis_kelamin tidak valid" }, 400);
  if (!["L", "P", "Keduanya"].includes(String(cari_gender))) return json({ error: "cari_gender tidak valid" }, 400);
  if (Number(usia) < 17 || Number(usia) > 80) return json({ error: "Usia tidak valid" }, 400);

  const result = await env.DB.prepare(
    `INSERT INTO profiles (nama, usia, jenis_kelamin, kota, pekerjaan, pendidikan, bio, cari_gender, cari_usia_min, cari_usia_maks)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    nama, Number(usia), jenis_kelamin, kota, pekerjaan, pendidikan,
    bio ?? null, cari_gender,
    Number(cari_usia_min ?? 20), Number(cari_usia_maks ?? 40)
  ).run();

  return json({ id: result.meta.last_row_id, message: "Profil berhasil didaftarkan!" }, 201);
};
