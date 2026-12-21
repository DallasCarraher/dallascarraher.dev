import { Suspense, useState, type CSSProperties } from "react";
import { Await } from "react-router";

export interface ContributionDay {
  date: string;
  level: number;
  count: number;
}

const WEEKS = 13;
const dayLabel = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const monthLabel = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const utc = (date: string) => new Date(`${date}T00:00:00Z`);

/** Without days, shows an empty card of the same size with `status` in place of the readout. */
function Graph({ days = [], status }: { days?: ContributionDay[]; status?: string }) {
  const [active, setActive] = useState<ContributionDay>();
  const total = days.reduce((sum, day) => sum + day.count, 0).toLocaleString("en-US");
  const months = days.flatMap((day, index) =>
    index % 7 === 0 && utc(day.date).getUTCDate() <= 7
      ? [{ column: index / 7 + 1, label: monthLabel.format(utc(day.date)) }]
      : [],
  );
  const cells = days.length ? days : Array.from({ length: WEEKS * 7 }, () => undefined);
  return (
    <section className="memory-card" aria-labelledby="memory-card-title">
      <header>
        <div>
          <p className="small-label">MEMORY CARD (PS2) / SLOT 1</p>
          <h2 id="memory-card-title">GitHub activity</h2>
        </div>
        {days.length > 0 && <p className="memory-card-total">{total} SAVES</p>}
      </header>
      <div
        className="memory-card-grid"
        style={{ "--weeks": Math.ceil(cells.length / 7) } as CSSProperties}
      >
        <div className="memory-card-months" aria-hidden="true">
          {months.map((month) => (
            <span key={month.column} style={{ gridColumn: month.column }}>
              {month.label}
            </span>
          ))}
        </div>
        <div
          className="memory-card-blocks"
          role="img"
          aria-label={
            days.length
              ? `${total} contributions since ${dayLabel.format(utc(days[0].date))}`
              : "No contribution data"
          }
          data-empty={!days.length || undefined}
          onPointerLeave={() => setActive(undefined)}
        >
          {cells.map((day, index) => (
            <i
              key={day?.date ?? index}
              data-level={day?.level ?? 0}
              data-active={(day && active?.date === day.date) || undefined}
              style={{ "--column": Math.floor(index / 7) } as CSSProperties}
              onPointerEnter={() => day && setActive(day)}
            />
          ))}
        </div>
      </div>
      <footer>
        {status ? (
          <p className="memory-card-readout memory-card-status" role="status">
            {status}
          </p>
        ) : (
          <p className="memory-card-readout" aria-hidden="true">
            {active
              ? `${active.count || "No"} contribution${active.count === 1 ? "" : "s"} · ${dayLabel.format(utc(active.date))}`
              : "LAST 3 MONTHS"}
          </p>
        )}
        <div className="memory-card-legend" aria-hidden="true">
          LESS
          {[0, 1, 2, 3, 4].map((level) => (
            <i key={level} data-level={level} />
          ))}
          MORE
        </div>
      </footer>
    </section>
  );
}

export function ContributionGraph({
  contributions,
}: {
  contributions: Promise<ContributionDay[] | null>;
}) {
  return (
    <Suspense fallback={<Graph status="READING MEMORY CARD…" />}>
      <Await resolve={contributions}>
        {(days) =>
          days?.length ? <Graph days={days} /> : <Graph status="MEMORY CARD NOT DETECTED" />
        }
      </Await>
    </Suspense>
  );
}
