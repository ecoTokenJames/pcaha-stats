// Tests for src/lib/career.ts (player career page tables). Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { careerTables } from "../src/lib/career.ts";

const row = (season, teamId, type, gp, g, a, pim = 0) => ({
  season, teamId, teamName: `TEAM ${teamId}`, division: "U13", number: 9, type,
  gamesPlayed: gp, goals: g, assists: a, points: g + a, pim,
});

test("one line per season and team, oldest first; tournaments kept apart; career totals", () => {
  const t = careerTables([
    row("2026-27", 3, "League", 10, 5, 5, 4),
    row("2026-27", 3, "Placement", 6, 2, 1),
    row("2026-27", 3, "Tournament", 5, 3, 0),
    row("2024-25", 1, "League", 20, 10, 10, 2),
    row("2024-25", 1, "Playoffs", 4, 1, 1),
    row("2025-26", 2, "League", 20, 4, 4),
  ]);
  assert.deepEqual(
    t.season.map((l) => [l.season, l.teamId, l.gamesPlayed, l.points, l.pim]),
    [
      ["2024-25", 1, 24, 22, 2],
      ["2025-26", 2, 20, 8, 0],
      ["2026-27", 3, 16, 13, 4],
    ]
  );
  assert.equal(t.season[0].pointsPerGame.toFixed(2), "0.92");
  assert.deepEqual([t.seasonTotal.gamesPlayed, t.seasonTotal.points], [60, 43]);
  assert.deepEqual(t.tournaments.map((l) => [l.season, l.points]), [["2026-27", 3]]);
  assert.equal(t.tournamentTotal.points, 3);
});

test("a season with no games has no points per game", () => {
  const t = careerTables([row("2026-27", 3, "League", 0, 0, 0)]);
  assert.equal(t.season[0].pointsPerGame, null);
});
