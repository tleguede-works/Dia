// Appelée chaque minute par pg_cron (ADR-09). Branchée en E7 (T-54).
export async function POST() {
  return Response.json({ ok: false, reason: "not_implemented" }, { status: 501 });
}
