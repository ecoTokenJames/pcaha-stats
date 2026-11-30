// Tests for src/lib/sportsmanship.ts. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { showsSportsmanship } from "../src/lib/sportsmanship.ts";

test("SP column shows only when every team has the number and some team earned points", () => {
  assert.equal(showsSportsmanship([{ sportsmanshipPoints: 3 }, { sportsmanshipPoints: 0 }]), true);
  // League doesn't award them: all zero
  assert.equal(showsSportsmanship([{ sportsmanshipPoints: 0 }, { sportsmanshipPoints: 0 }]), false);
  // Saved before we kept the number, or Spordle doesn't send it
  assert.equal(showsSportsmanship([{}, {}]), false);
  assert.equal(showsSportsmanship([{ sportsmanshipPoints: 2 }, { sportsmanshipPoints: null }]), false);
  assert.equal(showsSportsmanship([]), false);
});

test("penalty-minute columns show when a team has any, per game to one decimal", async () => {
  const { showsPenaltyMinutes, pimPerGame, columnLegend } = await import("../src/lib/sportsmanship.ts");
  assert.equal(showsPenaltyMinutes([{ pim: 0 }, { pim: 2 }]), true);
  assert.equal(showsPenaltyMinutes([{ pim: 0 }, { pim: 0 }]), false);
  assert.equal(pimPerGame({ pim: 55, gamesPlayed: 5 }), "11.0");
  assert.equal(pimPerGame({ pim: 2, gamesPlayed: 3 }), "0.7");
  assert.equal(pimPerGame({ pim: 0, gamesPlayed: 0 }), "–");
  assert.equal(columnLegend(true, true), "SP = sportsmanship points. PIM = penalty minutes (PIM/GP per game).");
  assert.equal(columnLegend(false, false), "");
});
