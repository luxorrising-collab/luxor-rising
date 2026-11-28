// Keeps a gallery mosaic a clean rectangle at every step. The grids use
// grid-auto-flow: row dense, so which cells stay empty depends on how many tiles
// are shown. This packs the tiles the way the browser does, so the gallery can open
// by complete rows, and reshapes the last few tiles so the end closes flush.

/** [columns, rows] a tile spans. */
export type Span = [number, number];

/** Packs the tiles row-dense into `cols` columns: the empty cells left, and how many top rows are full. */
function pack(spans: Span[], cols: number): { holes: number; rows: number; fullRows: number } {
  const grid: boolean[][] = [];
  const free = (r: number, c: number) => !(grid[r] && grid[r][c]);
  let area = 0;
  let firstFree = 0; // rows above this one are full
  for (const [w0, h] of spans) {
    const w = Math.min(w0, cols);
    area += w * h;
    place: for (let r = firstFree; ; r++) {
      for (let c = 0; c + w <= cols; c++) {
        let ok = true;
        for (let y = 0; ok && y < h; y++) for (let x = 0; x < w; x++) if (!free(r + y, c + x)) ok = false;
        if (!ok) continue;
        for (let y = 0; y < h; y++) {
          grid[r + y] ??= Array(cols).fill(false);
          for (let x = 0; x < w; x++) grid[r + y][c + x] = true;
        }
        break place;
      }
    }
    while (grid[firstFree] && grid[firstFree].every(Boolean)) firstFree++;
  }
  return { holes: grid.length * cols - area, rows: grid.length, fullRows: firstFree };
}

/** Empty cells left when these tiles are packed row-dense into `cols` columns. */
export const holes = (spans: Span[], cols: number) => pack(spans, cols).holes;

/**
 * One step of the gallery: the fewest tiles that fill the first `rows` rows completely.
 * `clip` says the grid then runs deeper than that (a tall clip reaching down), so it is
 * cut at `rows` under the fade. When hardly anything is left, everything is shown.
 */
export function fillRows(spans: Span[], cols: number, rows: number): { count: number; clip: boolean } {
  if (pack(spans, cols).rows <= rows + 1) return { count: spans.length, clip: false };
  for (let k = 1; k < spans.length; k++) {
    const p = pack(spans.slice(0, k), cols);
    if (p.fullRows >= rows) return { count: k, clip: p.rows > rows };
  }
  return { count: spans.length, clip: false };
}

/**
 * For a fully opened gallery: reshapes as few tiles as possible so the bottom edge
 * closes flush. Only the last few photos change shape; a locked tile (a subtitled
 * 9:16 clip) keeps its own. Returns the new spans by index.
 */
export function fitTail(spans: Span[], cols: number, locked: (i: number) => boolean = () => false, tail = 5): Record<number, Span> {
  const start = holes(spans, cols);
  if (!spans.length || start === 0) return {};
  const pick: number[] = [];
  for (let i = spans.length - 1; i > 0 && pick.length < tail; i--) if (!locked(i)) pick.unshift(i);
  const shapes: Span[] = [[1, 1], [2, 1], [1, 2], [2, 2]];
  let best: Record<number, Span> = {};
  let bestScore = start * 100;
  const work = spans.map((s) => [...s] as Span);
  const walk = (j: number, changed: Record<number, Span>, k: number) => {
    if (k >= bestScore) return;
    if (j === pick.length) {
      const score = holes(work, cols) * 100 + k;
      if (score < bestScore) {
        bestScore = score;
        best = { ...changed };
      }
      return;
    }
    const i = pick[j];
    walk(j + 1, changed, k);
    for (const sh of shapes) {
      if (sh[0] === spans[i][0] && sh[1] === spans[i][1]) continue;
      work[i] = sh;
      walk(j + 1, { ...changed, [i]: sh }, k + 1);
    }
    work[i] = spans[i];
  };
  walk(0, {}, 0);
  return best;
}
