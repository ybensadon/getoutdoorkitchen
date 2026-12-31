/** Visible Created date: "December 9, 2026" from a stored YYYY-MM-DD. Never a build or clock date. */
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDay(d: string | null | undefined): d is string {
  return !!d && DAY.test(d);
}

export function formatCreatedDate(isoDay: string): string {
  if (!isIsoDay(isoDay)) return "";
  const [y, m, d] = isoDay.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
