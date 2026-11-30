import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPlayerCareer, teamPageHref, SEASON } from "@/lib/data";
import { careerTables, type CareerLine } from "@/lib/career";
import { shortTeamNames } from "@/lib/team-names";
import { TeamName } from "@/components/TeamName";

// Built on first visit and kept until the next nightly update (there are ~35,000 players)
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

function career(id: string) {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? getPlayerCareer(n) : null;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const c = career(id);
  if (!c) return { title: "Player Not Found", robots: { index: false } };
  return {
    title: `${c.name}: career stats`,
    // Kids' pages stay out of search engines; reachable from the site only
    robots: { index: false, follow: false },
  };
}

const ppg = (v: number | null) => (v === null ? "–" : v.toFixed(2));

function TeamCell({ line, short }: { line: CareerLine; short?: string }) {
  const href = teamPageHref(line.season, line.division, line.teamId);
  const name = (
    <>
      <TeamName name={line.teamName} short={short} />
      <span className="ml-1 text-xs text-gray-500">{line.division}</span>
    </>
  );
  return href ? (
    <Link href={href} className="hover:text-blue-700 hover:underline">
      {name}
    </Link>
  ) : (
    name
  );
}

function CareerTable({
  title,
  lines,
  total,
  showTrend,
  shortNames,
}: {
  title: string;
  lines: CareerLine[];
  total: CareerLine;
  showTrend: boolean;
  /** Phone-size team names */
  shortNames: Map<number, string>;
}) {
  const best = Math.max(0.01, ...lines.map((l) => l.pointsPerGame ?? 0));
  const th = "px-1.5 sm:px-2 py-2 text-center font-medium text-gray-500";
  const td = "px-1.5 sm:px-2 py-2 text-center";
  return (
    <section className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      <h3 className="border-b border-gray-100 px-4 py-3 text-sm font-semibold text-gray-900">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm sm:min-w-[640px]">
          <thead>
            <tr className="border-b border-gray-100">
              <th className={`${th} text-left`}>Season</th>
              <th className={`${th} text-left`}>Team</th>
              <th className={th}>GP</th>
              <th className={th}>G</th>
              <th className={th}>A</th>
              <th className={th}>PTS</th>
              <th className={th}>PIM</th>
              <th className={th} title="Points per game">
                PTS/GP
              </th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={`${l.season}-${l.teamId}`} className={`border-b border-gray-50 ${i % 2 ? "bg-gray-50" : "bg-white"}`}>
                <td className={`${td} whitespace-nowrap text-left font-medium text-gray-900`}>{l.season}</td>
                <td className="px-1.5 sm:px-2 py-2 text-left leading-tight">
                  <TeamCell line={l} short={shortNames.get(l.teamId)} />
                  {l.number > 0 && <span className="ml-1 text-xs text-gray-500">#{l.number}</span>}
                </td>
                <td className={td}>{l.gamesPlayed}</td>
                <td className={`${td} font-medium text-green-700`}>{l.goals}</td>
                <td className={td}>{l.assists}</td>
                <td className={`${td} font-bold text-blue-900`}>{l.points}</td>
                <td className={td}>{l.pim}</td>
                <td className={`${td} whitespace-nowrap`}>
                  {ppg(l.pointsPerGame)}
                  {showTrend && l.pointsPerGame !== null && (
                    <span
                      aria-hidden="true"
                      className="ml-2 inline-block h-2 rounded bg-blue-200 align-middle"
                      style={{ width: `${Math.round((l.pointsPerGame / best) * 48)}px` }}
                    />
                  )}
                </td>
              </tr>
            ))}
            {lines.length > 1 && (
              <tr className="border-t border-gray-200 bg-white font-semibold">
                <td className={`${td} text-left`}>Career</td>
                <td />
                <td className={td}>{total.gamesPlayed}</td>
                <td className={td}>{total.goals}</td>
                <td className={td}>{total.assists}</td>
                <td className={`${td} text-blue-900`}>{total.points}</td>
                <td className={td}>{total.pim}</td>
                <td className={td}>{ppg(total.pointsPerGame)}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = career(id);
  if (!c) notFound();
  const { season, seasonTotal, tournaments, tournamentTotal } = careerTables(c.rows);
  const seasons = new Set(c.rows.map((r) => r.season));
  const shortNames = shortTeamNames(c.rows.map((r) => ({ teamId: r.teamId, teamName: r.teamName })));

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-gray-200 bg-white p-5">
        <h2 className="text-2xl font-bold text-gray-900">{c.name}</h2>
        <p className="mt-1 text-sm text-gray-500">
          {[
            c.number ? `#${c.number}` : null,
            c.position === "F" ? "Forward" : c.position === "D" ? "Defence" : c.position === "G" ? "Goalie" : null,
            `${seasons.size} season${seasons.size === 1 ? "" : "s"} on record`,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      {season.length > 0 && (
        <CareerTable
          title="Season stats (league, tiering and playoffs)"
          lines={season}
          total={seasonTotal}
          showTrend
          shortNames={shortNames}
        />
      )}
      {tournaments.length > 0 && (
        <CareerTable
          title="Tournaments"
          lines={tournaments}
          total={tournamentTotal}
          showTrend={false}
          shortNames={shortNames}
        />
      )}

      <div className="space-y-1 text-xs text-gray-500">
        <p>
          Stats go back to 2023-24, from game sheets. Players usually score less for a season or two after moving
          up an age group, against older players.
        </p>
        <p>
          Before {SEASON}, games played counts all of the team&apos;s games, so points per game can be a little low
          for players who missed games. {SEASON} counts only the games each player dressed for.
        </p>
        <p>
          Not shown on search engines. Families can ask for a player&apos;s name to be removed on the{" "}
          <Link href="/contact" className="underline">
            contact page
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
