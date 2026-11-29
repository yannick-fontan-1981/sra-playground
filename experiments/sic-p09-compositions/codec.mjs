import { deflateRawSync, inflateRawSync } from 'node:zlib';
/** A declared synthetic public panel. This codec contains no world transition. */
export const PANEL_VERSION = 1;
const encoder = new TextEncoder();
const decoder = new TextDecoder();
export function encodePanel(panel) {
  // Compression only keeps the declared fixture interface small for the native
  // pixel observer. It does not add private fields or perform state lookup.
  const bytes = [...deflateRawSync(encoder.encode(JSON.stringify(panel)), { level: 9 })];
  const width = 64;
  if (bytes.length * 2 > 48 * width) throw new RangeError('The public inscription exceeds the native 64×64×16 panel capacity.');
  const rows = [[5, 0, 3, 0, 3, 9, PANEL_VERSION, bytes.length >>> 12 & 15, bytes.length >>> 8 & 15, bytes.length >>> 4 & 15, bytes.length & 15],
    ...Array.from({ length: 15 }, () => Array(width).fill(0))];
  // Real, stable public loci are separate from the encoded inscriptions. A
  // projected native click witness therefore stays bound through a prefix.
  for (const control of panel.controls ?? []) {
    const { x, y } = control.command?.data ?? {};
    if (Number.isSafeInteger(x) && Number.isSafeInteger(y) && y >= 1 && y <= 15 && x >= 0 && x < width) rows[y][x] = 15;
  }
  const nibbles = bytes.flatMap(value => [value >>> 4, value & 15]);
  for (let offset = 0; offset < nibbles.length; offset += width) rows.push(nibbles.slice(offset, offset + width));
  while (rows.length < 64) rows.push(Array(width).fill(0));
  const longest = Math.max(width, rows[0].length);
  return rows.map(row => [...row, ...Array(Math.max(0, longest - row.length)).fill(0)]);
}
export function decodeRows(rows) {
  if (!Array.isArray(rows) || rows[0]?.slice(0, 7).join(',') !== '5,0,3,0,3,9,1') return null;
  const length = rows[0][7] * 4096 + rows[0][8] * 256 + rows[0][9] * 16 + rows[0][10];
  if (!Number.isSafeInteger(length) || length < 2 || length > 48 * 32) return null;
  const values = rows.slice(16).flat().slice(0, length * 2);
  if (values.length !== length * 2 || values.some(value => !Number.isInteger(value) || value < 0 || value > 15)) return null;
  const bytes = Uint8Array.from({ length }, (_, index) => values[index * 2] * 16 + values[index * 2 + 1]);
  try { return JSON.parse(decoder.decode(inflateRawSync(bytes, { maxOutputLength: 65_536 }))); }
  catch { return null; }
}
export const decodePacket = packet => decodeRows(packet.frame_rows);

