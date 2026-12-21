import type { ContributionDay } from "../components/console/contribution-graph";

const CALENDAR_URL = "https://github.com/users/DallasCarraher/contributions";
const WEEKS = 13;
const CACHE_MS = 60 * 60 * 1000;

let cache: { at: number; days: ContributionDay[] } | undefined;

/** The last 13 weeks of the public GitHub contribution calendar, starting on a Sunday. */
export async function getContributions(): Promise<ContributionDay[]> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.days;
  const response = await fetch(CALENDAR_URL, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`GitHub contributions: ${response.status}`);
  const html = await response.text();

  const counts = new Map<string, number>();
  for (const [, id, label] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)</g)) {
    counts.set(id, Number(label.match(/^(\d+) contribution/)?.[1] ?? 0));
  }
  const days: ContributionDay[] = [];
  for (const [tag] of html.matchAll(/<td\b[^>]*ContributionCalendar-day[^>]*>/g)) {
    const date = tag.match(/data-date="([^"]+)"/)?.[1];
    const level = Number(tag.match(/data-level="(\d)"/)?.[1] ?? 0);
    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    if (date) days.push({ date, level, count: (id && counts.get(id)) || 0 });
  }
  if (!days.length) throw new Error("GitHub contributions: calendar not found");
  days.sort((a, b) => a.date.localeCompare(b.date));

  const last = new Date(`${days.at(-1)!.date}T00:00:00Z`);
  last.setUTCDate(last.getUTCDate() - last.getUTCDay() - (WEEKS - 1) * 7);
  const start = last.toISOString().slice(0, 10);
  cache = { at: Date.now(), days: days.filter((day) => day.date >= start) };
  return cache.days;
}
