import type { TeamStanding } from "./data";

/**
 * Show an SP (sportsmanship points) column only for tables where Spordle gives the
 * number for every team and the league or tournament actually awards them.
 * Standings saved before we kept this number have none, so they show no column.
 */
export function showsSportsmanship(teams: Pick<TeamStanding, "sportsmanshipPoints">[]): boolean {
  return (
    teams.length > 0 &&
    teams.every((t) => typeof t.sportsmanshipPoints === "number") &&
    teams.some((t) => (t.sportsmanshipPoints ?? 0) > 0)
  );
}

export const SPORTSMANSHIP_TITLE = "Sportsmanship points";

/** Show penalty-minute columns when the table has any (leagues without game sheets have none). */
export function showsPenaltyMinutes(teams: Pick<TeamStanding, "pim">[]): boolean {
  return teams.some((t) => (t.pim ?? 0) > 0);
}

/** Penalty minutes per game, one decimal ("–" before a team has played) */
export function pimPerGame(t: Pick<TeamStanding, "pim" | "gamesPlayed">): string {
  return t.gamesPlayed > 0 ? (t.pim / t.gamesPlayed).toFixed(1) : "–";
}

/** The line under a table explaining its short column names */
export function columnLegend(sp: boolean, pim: boolean): string {
  return [sp && "SP = sportsmanship points.", pim && "PIM = penalty minutes (PIM/GP per game)."]
    .filter(Boolean)
    .join(" ");
}
