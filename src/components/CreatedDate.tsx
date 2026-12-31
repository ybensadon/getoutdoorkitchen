import { formatCreatedDate, isIsoDay } from "@/lib/created-date";

/** One line under the H1: Created December 9, 2026. The date sits in a <time> element. */
export function CreatedDate({ date }: { date: string | null | undefined }) {
  if (!isIsoDay(date)) return null;
  const label = formatCreatedDate(date);
  if (!label) return null;
  return (
    <p className="small muted created-date">
      Created <time dateTime={date}>{label}</time>
    </p>
  );
}
