import type { ExchangeProof } from './exchange-projection.ts';
import { carries } from './coherence-access.ts';
import { rememberSpan, type SpanReceipt } from './inner-voice-span.ts';

type Actor = { ink: number; cell: string };
type Tile = {
  uniform: boolean;
  pixels: number[];
  mirror: unknown;
  gate: unknown;
  plate: boolean;
  preview: boolean;
};
type Scene = { actors: Actor[]; active: Actor; tiles: ReadonlyMap<string, Tile> };
type Axis = readonly [number, number];

// Only an actual reversal of the two extremities measures range. The terrain
// between them is recorded as seen. It may receive its name many frames later.
export function readStraightExchange(
  before: Scene,
  after: Scene,
  glyph: ExchangeProof,
  direction: { axis: Axis; action: string; evidence: string },
  shape: { floor: number; backing: number; pitch: number },
  origin: string,
  returned: string,
  color: (i: number) => string,
  support?: { pattern: string[]; evidence: string },
): SpanReceipt | undefined {
  const a = before.active,
    b = after.active;
  if (
    !origin ||
    !returned ||
    origin === returned ||
    !direction.evidence ||
    !direction.action ||
    !glyph.reference ||
    !glyph.mask.length ||
    glyph.pattern.length !== shape.pitch ** 2 ||
    glyph.mask.some((i) => glyph.pattern[i] === undefined) ||
    a.ink !== b.ink ||
    a.cell === b.cell ||
    before.actors.length !== after.actors.length
  )
    return;
  const [dx, dy] = direction.axis,
    [x, y] = a.cell.split(',').map(Number),
    [u, v] = b.cell.split(',').map(Number);
  const distance = Math.abs(u! - x!) + Math.abs(v! - y!);
  if (
    !Number.isSafeInteger(distance) ||
    !distance ||
    distance > before.tiles.size ||
    Math.abs(dx) + Math.abs(dy) !== 1 ||
    x! + dx * distance !== u ||
    y! + dy * distance !== v
  )
    return;
  const row = (s: Scene, i: number, p: string) =>
    s.actors.filter((z) => z.ink === i).length === 1 && s.actors.some((z) => z.ink === i && z.cell === p);
  const unique = (s: Scene) => new Set(s.actors.map((z) => z.cell)).size === s.actors.length;
  if (!unique(before) || !unique(after) || !row(before, a.ink, a.cell) || !row(after, a.ink, b.cell)) return;
  const peer = before.actors.find((z) => z.cell === b.cell);
  for (const z of before.actors)
    if (z !== before.active && z.ink !== a.ink && !row(after, z.ink, z === peer ? a.cell : z.cell)) return;
  const old = before.tiles.get(b.cell),
    now = after.tiles.get(a.cell);
  if (!old || !now || old.gate || now.gate || old.mirror || now.mirror) return;
  if (
    !peer &&
    (!carries(old.pixels, glyph.pattern, glyph.mask) || !carries(now.pixels, glyph.pattern, glyph.mask))
  )
    return;
  let gap = 0,
    medium: string | null = null,
    covered = false;
  for (let n = 1; n < distance; n++) {
    const id = [x! + n * dx, y! + n * dy].join(',');
    const t = before.tiles.get(id);
    if (
      !t ||
      t.mirror ||
      t.gate ||
      t.plate ||
      t.preview ||
      before.actors.some((z) => z.cell === id) ||
      after.tiles.get(id)?.pixels.join() !== t.pixels.join()
    )
      return;
    if (!t.uniform) {
      if (!support?.evidence || t.pixels.map(color).join() !== support.pattern.join()) return;
      covered = true;
    } else if (t.pixels[0] !== shape.floor) {
      if (t.pixels[0] === shape.backing) return;
      const shade = color(t.pixels[0]!);
      if (!shade || (medium !== null && shade !== medium)) return;
      medium = shade;
      gap++;
    }
  }
  return {
    class: peer ? 'actor' : 'cargo',
    distance,
    gap,
    medium,
    before: origin,
    after: returned,
    control: direction.evidence,
    action: direction.action,
    ...(covered ? { surface: support!.evidence } : {}),
  };
}

export function retainStraightExchange(role: { spans?: SpanReceipt[] }, receipt: SpanReceipt | undefined) {
  if (receipt) role.spans = rememberSpan(role.spans ?? [], receipt);
}
