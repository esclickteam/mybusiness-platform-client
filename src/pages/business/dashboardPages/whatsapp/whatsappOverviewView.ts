export function messageWindowDelta(
  current: number,
  previous: number | null | undefined
) {
  const prev = Number(previous || 0);
  if (!Number.isFinite(prev) || prev <= 0) return null;
  const now = Number(current || 0);
  if (!Number.isFinite(now)) return null;
  return Math.round(((now - prev) / prev) * 100);
}
