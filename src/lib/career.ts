/**
 * Turns a player's rows (one per season, team and kind of games) into the two
 * tables on their career page, like the back of a hockey card. Pure, so it can
 * be tested on its own.
 */
import type { CareerRow } from "./data";

export interface CareerLine {
  season: string;
  teamId: number;
  teamName: string;
  division: string;
  number: number;
  gamesPlayed: number;
  goals: number;
  assists: number;
  points: number;
  pim: number;
  /** Points per game; null before any games */
  pointsPerGame: number | null;
}

const add = (a: CareerLine, r: CareerRow) => {
  a.gamesPlayed += r.gamesPlayed;
  a.goals += r.goals;
  a.assists += r.assists;
  a.points += r.points;
  a.pim += r.pim;
};

function lines(rows: CareerRow[]): CareerLine[] {
  const byKey = new Map<string, CareerLine>();
  for (const r of rows) {
    const key = `${r.season}|${r.teamId}`;
    if (!byKey.has(key)) {
      byKey.set(key, {
        season: r.season,
        teamId: r.teamId,
        teamName: r.teamName,
        division: r.division,
        number: r.number,
        gamesPlayed: 0,
        goals: 0,
        assists: 0,
        points: 0,
        pim: 0,
        pointsPerGame: null,
      });
    }
    add(byKey.get(key)!, r);
  }
  return [...byKey.values()]
    .map((l) => ({ ...l, pointsPerGame: l.gamesPlayed > 0 ? l.points / l.gamesPlayed : null }))
    .sort((a, b) => a.season.localeCompare(b.season) || b.gamesPlayed - a.gamesPlayed);
}

function total(list: CareerLine[]): CareerLine {
  const t: CareerLine = {
    season: "Total",
    teamId: 0,
    teamName: "",
    division: "",
    number: 0,
    gamesPlayed: 0,
    goals: 0,
    assists: 0,
    points: 0,
    pim: 0,
    pointsPerGame: null,
  };
  for (const l of list) {
    t.gamesPlayed += l.gamesPlayed;
    t.goals += l.goals;
    t.assists += l.assists;
    t.points += l.points;
    t.pim += l.pim;
  }
  t.pointsPerGame = t.gamesPlayed > 0 ? t.points / t.gamesPlayed : null;
  return t;
}

/**
 * Season stats (league, tiering and playoffs) and tournaments, each one line per
 * season and team, oldest first, with career totals.
 */
export function careerTables(rows: CareerRow[]) {
  const season = lines(rows.filter((r) => r.type !== "Tournament"));
  const tournaments = lines(rows.filter((r) => r.type === "Tournament"));
  return {
    season,
    seasonTotal: total(season),
    tournaments,
    tournamentTotal: total(tournaments),
  };
}
