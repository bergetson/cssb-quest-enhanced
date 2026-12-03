export function checkWinner(board: string[]): string | null {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c])
      return board[a];
  }
  return null;
}

export function figarelliMove(
  board: string[],
  mode: "warmup" | "challenge"
): number {
  const player = "O";
  const opponent = "X";
  const open = board.map((cell, i) => (cell ? -1 : i)).filter(i => i >= 0);
  if (mode === "warmup") {
    // He spots a completed line, but scans the board in reading order otherwise.
    for (const mark of [player, opponent]) {
      for (const i of open) {
        const next = [...board];
        next[i] = mark;
        if (checkWinner(next) === mark) return i;
      }
    }
    return open[0];
  }
  function minimax(position: string[], mark: string, depth: number): number {
    const winner = checkWinner(position);
    if (winner === player) return 10 - depth;
    if (winner === opponent) return depth - 10;
    if (position.every(Boolean)) return 0;

    const scores: number[] = [];
    for (const [index, cell] of position.entries()) {
      if (cell) continue;
      const next = [...position];
      next[index] = mark;
      scores.push(
        minimax(next, mark === player ? opponent : player, depth + 1)
      );
    }
    return mark === player ? Math.max(...scores) : Math.min(...scores);
  }

  let bestScore = -Infinity;
  let bestMove = open[0];
  for (const index of open) {
    const next = [...board];
    next[index] = player;
    const score = minimax(next, opponent, 0);
    if (score > bestScore) {
      bestScore = score;
      bestMove = index;
    }
  }
  return bestMove;
}
