// Recode the palette, translate the whole view and lengthen the top
// of the repeated vertical supports into the previously empty margin.
// Every point of the original interface keeps the inverse translation.
export const inverse = (x, y) => [(x + 63) % 64, (y + 3) % 64];
export function extend(rows, n = 16) {
  const upper = rows.findIndex((row) => row.some((pixel) => pixel !== rows[0][0]));
  return rows.map((r, y) =>
    r.map((v, x) => {
      const [i, j] = inverse(x, y);
      const row = upper > 2 && j >= upper - 2 && j < upper ? upper : j;
      return (rows[row][i] + 5) % n;
    }),
  );
}
export function shifted(raw) {
  const n = raw.palette.length;
  return {
    ...raw,
    palette: raw.palette.map((_, i) => raw.palette[(i + n - 5) % n]),
    frame: extend(raw.frame, n),
    frames: raw.frames.map((rows) => extend(rows, n)),
  };
}
