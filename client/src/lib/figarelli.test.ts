import { describe, expect, it } from "vitest";
import { checkWinner, figarelliMove } from "./figarelli";

function possibleOutcomes(mode: "warmup" | "challenge") {
  const outcomes = new Set<string>();
  function play(board: string[]) {
    for (let i = 0; i < board.length; i++) {
      if (board[i]) continue;
      const next = [...board];
      next[i] = "X";
      if (!checkWinner(next) && next.includes("")) {
        const reply = figarelliMove(next, mode);
        expect(next[reply]).toBe("");
        next[reply] = "O";
      }
      const winner = checkWinner(next);
      if (winner || !next.includes("")) outcomes.add(winner ?? "draw");
      else play(next);
    }
  }
  play(Array(9).fill(""));
  return outcomes;
}

describe("Figarelli rounds", () => {
  it("allows a warm-up win while still punishing missed lines", () => {
    expect(possibleOutcomes("warmup")).toEqual(new Set(["X", "O", "draw"]));
  });
  it("allows the advertised challenge draw without giving away wins", () => {
    expect(possibleOutcomes("challenge")).toEqual(new Set(["O", "draw"]));
  });
});
