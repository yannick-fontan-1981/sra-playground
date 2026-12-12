import type { NativeRows, NativePoint } from '../logos-engine/v6-native-types.ts';
import type { ChoiceRationale, CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { ActorChoiceFacts } from './choice-actor-rationales.ts';
import type { ActorRouteForecast } from './choice-actor-expectation.ts';
import { action, count, noun, pair, reference, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

type Grid = { pitch: number; phase: NativePoint; mask: readonly number[]; floor: number };
type Boards = { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] };
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const point = (p: NativePoint) => site(p[0] + 1, p[1] + 1);
const natural = (n: unknown): n is number => Number.isSafeInteger(n) && Number(n) >= 0;
const cell = (p: unknown): p is NativePoint => Array.isArray(p) && p.length === 2 && p.every(natural);

function sample(board: NativeRows, { pitch, phase }: Grid, at: NativePoint, dx = 0, dy = 0) {
  const pixels = Array.from({length:pitch*pitch}, (_,i) =>
    board[phase[1]+pitch*at[1]+dy+Math.floor(i/pitch)]?.[phase[0]+pitch*at[0]+dx+i%pitch]);
  return pixels.every(natural) ? pixels : undefined;
}
const identical = (a: number[], b?: number[]) => !!b && a.length === b.length && a.every((v,i) => v === b[i]);

// Require one translating load pattern, the two bodies together and a
// stable open glyph at every forecast passage. The foreground of a piece
// alone cannot prove what a gate behind it is doing.
function visiblePush(f: ActorChoiceFacts, fc: Pose, grid: Grid, boards: Boards, index: number) {
  const { pitch, floor } = grid, frames = boards.frames, future = f.relay?.future;
  if (!frames || frames.length !== pitch || index !== frames.length-1 || pitch < 3 || !(pitch%2)
    || !f.to || f.relay?.swap || future?.kind !== 'contact' || future.remaining !== 0
    || future.command !== f.command || !cell(future.at) || !same(future.at,f.from)
    || !cell(future.target) || !same(future.target,f.to)
    || future.objectFrom?.length !== 1 || !cell(future.objectFrom[0]) || !same(future.objectFrom[0],f.to)
    || future.objectTo?.length !== 1 || !cell(future.objectTo[0]) || !fc.fields.length) return;
  const from = f.to, to = future.objectTo[0], dx = from[0]-f.from[0], dy = from[1]-f.from[1];
  if (Math.abs(dx)+Math.abs(dy) !== 1 || to[0]-from[0] !== dx || to[1]-from[1] !== dy
    || fc.actors.some(a => same(a.from,to)) || fc.groups.filter(g => g.kind === 'load').length !== 1) return;
  const loads = fc.groups.find(g => g.kind === 'load')!;
  const lost = loads.before.filter(p => !loads.after.some(q => same(p,q)));
  const added = loads.after.filter(p => !loads.before.some(q => same(p,q)));
  if (lost.length !== 1 || added.length !== 1 || !same(lost[0]!,from) || !same(added[0]!,to)) return;
  const pattern = sample(boards.before,grid,from);
  if (!pattern || new Set(pattern).size < 2 || identical(pattern,sample(boards.before,grid,to))
    || identical(pattern,sample(boards.after,grid,from)) || !identical(pattern,sample(boards.after,grid,to))
    || !frames.every((board,i) => identical(pattern,sample(board,grid,from,dx*(i+1),dy*(i+1))))) return;
  const passages: NativePoint[] = [];
  for (const gate of fc.fields) {
    if (gate.kind !== 'passage' || gate.before !== true || gate.after !== true || !cell(gate.at)
      || passages.some(p => same(p,gate.at)) || same(to,gate.at)
      || fc.actors.some(a => same(a.from,gate.at) || same(a.to,gate.at))) return;
    const pixels = sample(boards.before,grid,gate.at), mid = Math.floor(pitch*pitch/2);
    if (!pixels || pixels[0] === floor || pixels[mid] !== floor
      || ![pitch-1,pixels.length-pitch,pixels.length-1].every(i => pixels[i] === pixels[0])
      || ![...frames,boards.after].every(board => identical(pixels,sample(board,grid,gate.at)))) return;
    const sides = [-pitch,pitch,-1,1].map(k => pixels[mid+k]!);
    const bars = sides.filter(value => value !== floor);
    if (bars.length !== 3 || bars[0] === pixels[0] || new Set(bars).size !== 1) return;
    passages.push(gate.at);
  }
  return { kind:'push' as const, from, to, passages };
}

/** A native publication is necessary even if the forecast fits the pixels.
 * Check every body in a single image. A completion also needs the owner's
 * pre-transition board witness, never the board of the next level. */
export function measureRelayReturn(choice: ChoiceRationale | undefined, grid: Grid | undefined,
  beforeRef: string, afterRef: string, boards: Boards, won: boolean, completion?: number | null) {
  const exchange = choice?.criterion === 'actors.exchange_for_access';
  const pushing = choice?.criterion === 'actors.prepare_object_placement';
  const route = (choice?.criterion === 'actors.follow_required_route' || exchange || pushing) && !won
    && choice.facts.select === undefined && /^ACTION[1-4]$/.test(String(choice.facts.command));
  if (!choice || (!route && !choice.criterion.startsWith('actors.relay_')) || !grid || !beforeRef || !afterRef || beforeRef === afterRef
    || !boards.frames?.length || won && !natural(completion)) return;
  const { pitch, phase, mask, floor } = grid;
  if (!natural(pitch) || !pitch || pitch > boards.before.length || !cell(phase) || !natural(floor)
    || !Array.isArray(mask) || mask.length < 3 || new Set(mask).size !== mask.length || !mask.every(i => natural(i) && i < pitch * pitch)) return;
  const f = choice.facts as unknown as ActorChoiceFacts, selecting = f.select !== undefined;
  // A leg is checked by the paired scene reader, including shifts and gates.
  // Two matching silhouettes alone cannot replace that observation.
  if (f.routeLeg) return;
  if (selecting !== (choice.criterion === 'actors.relay_selection')) return;
  // These are candidates only. The image test below independently checks
  // every body, the selection mark, the vacated square and the final board.
  const forecast = choice.facts.forecast as ActorRouteForecast | undefined;
  const pieces = f.relayStep?.pieces ?? (route && forecast?.kind === 'pose'
    && forecast.guard === 'relay_pose' && !forecast.selection ? forecast.actors : undefined);
  if (route && (!cell(f.from) || !cell(f.to) || !Array.isArray(pieces) || pieces.length !== 2
    || !pieces.some(p => p?.ink === f.actor && cell(p.from) && cell(p.to)
      && same(p.from, f.from) && same(p.to, f.to!) && !same(p.from, p.to))
    || pieces.some(p => p?.ink !== f.actor && (!cell(p?.from) || !cell(p?.to) || !same(p.from, p.to))))) return;
  if (!Array.isArray(pieces) || !pieces.length || pieces.some(p => !p || !cell(p.from) || !cell(p.to) || !natural(p.ink))
    || new Set(pieces.map(p => p.ink)).size !== pieces.length || new Set(pieces.map(p => String(p.from))).size !== pieces.length
    || !pieces.some(p => p.ink === f.actor) || selecting && (!pieces.some(p => p.ink === f.select) || f.actor === f.select || won)) return;
  const read = (rows: NativeRows, loc: NativePoint, ink: number) => {
    const values = mask.map(i => rows[phase[1] + pitch * loc[1] + Math.floor(i / pitch)]?.[phase[0] + pitch * loc[0] + i % pitch]);
    const marks = values.filter(v => v !== ink);
    if (values.some(v => v === floor || !natural(v)) || marks.length > 1) return;
    return marks[0] ?? null;
  };
  const start = boards.before, active = pieces.find(p => p.ink === f.actor)!;
  const mark = read(start, active.from, active.ink);
  if (mark === undefined || mark === null && (selecting || pieces.length > 1)
    || pieces.some(p => p.ink !== f.actor && read(start, p.from, p.ink) !== null)) return;
  const positions: { ink: number; from: NativePoint; to: NativePoint }[] = pieces.map(p => ({ ink: p.ink, from: p.from, to: selecting ? p.from : p.to }));
  if (!selecting && positions.every(p => same(p.from, p.to))) return;
  if (positions.some(p => !same(p.from, p.to) && read(start, p.to, p.ink) !== undefined)) return;
  const matches = (rows: NativeRows) => rows.length === start.length && rows.every((row, y) => row.length === start[y]?.length)
    && positions.every(p => read(rows, p.to, p.ink) === (p.ink === (f.select ?? f.actor) ? mark : null)
      && (same(p.from, p.to) || read(rows, p.from, p.ink) === undefined));
  let index = boards.frames.findIndex(matches);
  let detail: ReturnType<typeof visiblePush> | { kind:'reversed'; expected:NativePoint };
  // An alignment that failed may have exchanged the two pieces instead.
  // Test the reversed endpoints with the same masks and selection mark.
  // A transient overlay on the reflector is not a final displacement.
  if (index < 0 && !won && choice.criterion === 'actors.relay_alignment'
    && /^ACTION[1-4]$/.test(f.command) && positions.length === 2
    && forecast?.kind === 'pose' && forecast.guard === 'relay_pose' && !forecast.selection
    && !forecast.fields.length && forecast.actors.length === 2 && forecast.actors.every((a,i) =>
      a.ink === positions[i]!.ink && same(a.from,positions[i]!.from) && same(a.to,positions[i]!.to))) {
    const peer = positions.find(p => p.ink !== f.actor)!;
    const reflector = forecast.groups.find(g => g.kind === 'reflector');
    if (!f.to || !same(active.from,f.from) || !same(active.to,f.to) || same(active.from,active.to)
      || !same(peer.from,peer.to) || same(peer.from,active.to)
      || reflector?.before.length !== 1 || reflector.after.length !== 1 || !same(reflector.before[0]!,active.to)) return;
    const target = reflector.after[0]!, pattern = sample(start,grid,active.to);
    if (!pattern || new Set(pattern).size < 2 || same(target,active.to)
      || !identical(pattern,sample(boards.after,grid,active.to)) || identical(pattern,sample(boards.after,grid,target))) return;
    positions.find(p => p.ink === f.actor)!.to = peer.from;
    peer.to = active.from;
    index = boards.frames.findIndex(matches);
    if (index !== boards.frames.length-1 || !identical(pattern,sample(boards.frames[index]!,grid,active.to))) return;
    detail = { kind:'reversed', expected:active.to };
  }
  if (index < 0 || (won ? index !== completion : !matches(boards.after))) return;
  if (pushing) {
    if (forecast?.kind !== 'pose' || forecast.guard !== 'relay_pose' || f.relayStep) return;
    detail = visiblePush(f,forecast,grid,boards,index);
    if (!detail) return;
  }
  if (exchange) {
    // Neither the guard nor a changed-pixel count proves an exchange.
    // Match the full load tile where the active piece used to stand, in
    // the same animation frame as both bodies and on the final board.
    const future = f.relay?.future;
    if (f.relay?.swap !== 'object' || future?.kind !== 'contact' || future.remaining !== 0
      || future.command !== f.command || future.objectFrom?.length !== 1 || future.objectTo?.length !== 1
      || !same(future.objectFrom[0]!, active.to) || !same(future.objectTo[0]!, active.from)
      || forecast?.kind !== 'pose' || forecast.fields.length || forecast.guard !== 'relay_pose') return;
    const tile = (rows: NativeRows, at: NativePoint) => Array.from({length:pitch*pitch},
      (_,i) => rows[phase[1]+pitch*at[1]+Math.floor(i/pitch)]?.[phase[0]+pitch*at[0]+i%pitch]);
    const pattern = tile(start,active.to);
    if (!pattern.every(natural) || new Set(pattern).size < 2
      || ![boards.frames[index]!,boards.after].every(rows => {
        const dest = tile(rows,active.from), origin = tile(rows,active.to);
        return pattern.every((v,i) => dest[i] === v) && pattern.some((v,i) => origin[i] !== v);
      })) return;
  }
  // A change elsewhere must not be summarized as a pure selection.
  let other: NativePoint | undefined;
  if (selecting) {
    for (let y = 0; y < start.length && !other; y++) for (let x = 0; x < start[y]!.length; x++) {
      if (start[y]![x] === boards.after[y]![x]) continue;
      if (!positions.some(p => {
        const dx = x - phase[0] - p.from[0] * pitch, dy = y - phase[1] - p.from[1] * pitch;
        return dx >= 0 && dy >= 0 && dx < pitch && dy < pitch && mask.includes(dx + dy * pitch);
      })) { other = [x, y]; break; }
    }
  }
  return { schema: 'sic.actor-relay-return.v1', beforeRef, afterRef, command: f.command, grid: { pitch, phase, mask, floor },
    positions, index, frames: boards.frames.length, won, mark, ...(other ? { other } : {}), ...(detail ? { detail } : {}) };
}

/** A refused scene forecast may still contain a verified landing. Locate
 * the extra change without assigning a role to the new mark or inferring
 * the state of a support from a colour change. */
function releaseMismatch(choice: CapturedChoiceRationale, boards: Boards, proof: NonNullable<ReturnType<typeof measureRelayReturn>>) {
  const forecast = choice.facts.forecast as ActorRouteForecast | undefined;
  const revision = (choice.facts as unknown as ActorChoiceFacts).revision;
  const retry = choice.criterion === 'actors.follow_required_route' && revision?.kind === 'refuted_effect'
    && revision.evidence?.length && revision.evidence.every(ref => choice.evidence.includes(ref));
  if ((!retry && choice.criterion !== 'actors.relay_release') || forecast?.kind !== 'pose' || forecast.guard !== 'relay_pose'
    || !boards.frames || !Array.isArray(forecast.fields) || !Array.isArray(forecast.groups)
    || !Array.isArray(forecast.actors) || forecast.actors.length !== proof.positions.length
    || !proof.positions.every(p => forecast.actors.some(q => p.ink === q?.ink && cell(q.from) && cell(q.to)
      && same(p.from, q.from) && same(p.to, q.to)))) return;
  const moving = proof.positions.find(p => p.ink === choice.facts.actor);
  if (!moving || same(moving.from, moving.to)) return;
  const supports: NativePoint[] = forecast.fields.filter(f => f?.kind === 'platform' && cell(f.control)
    && (retry ? f.before === false && f.after === true && f.heldBefore === false && f.heldAfter === true && same(f.control, moving.to)
      : f.before === true && f.after === false && f.heldBefore === true && f.heldAfter === false && same(f.control, moving.from))).map(f => f.at);
  const loads = forecast.groups.find(g => g?.kind === 'load');
  if (!supports.length || !loads || !Array.isArray(loads.before) || !Array.isArray(loads.after)
    || !loads.before.every(cell) || !loads.after.every(cell) || !supports.every(cell)
    || new Set(supports.map(String)).size !== supports.length) return;
  const { pitch, phase } = proof.grid;
  const frames = boards.frames;
  const tile = (rows: NativeRows, p: NativePoint) => {
    const x = phase[0] + pitch * p[0], y = phase[1] + pitch * p[1];
    const pixels = rows.slice(y, y + pitch).flatMap(row => Array.from(row.slice(x, x + pitch)));
    return pixels.length === pitch * pitch && pixels.every(natural) ? pixels.join(',') : undefined;
  };
  const change = (p: NativePoint) => {
    if (proof.positions.some(q => same(q.from, p) || same(q.to, p))) return;
    const before = tile(boards.before, p), after = tile(boards.after, p);
    if (!before || !after || before === after) return;
    const path = frames.map(rows => tile(rows, p));
    const first = path.findIndex(value => value !== before);
    if (first <= proof.index || path.at(-1) !== after || path.slice(first).some(v => !v || v === before)) return;
    return first;
  };
  // A second refusal may concern a location absent from this forecast.
  // Require exactly one unexplained changed tile, with no other motion or
  // forecast changes. Its function is still unknown at this point.
  const outside: NativePoint[] = [];
  if (retry) {
    if (forecast.fields.some(f => !f || !cell(f.at) || (f.before !== f.after && !supports.some(p => same(p, f.at))))
      || forecast.groups.some(g => !g || !Array.isArray(g.before) || !Array.isArray(g.after)
        || !g.before.every(cell) || !g.after.every(cell) || g.before.length !== g.after.length
        || g.before.some((p: NativePoint) => !g.after.some((q: NativePoint) => same(p,q))))) return;
    for (let y = 0; y < boards.before.length; y++) for (let x = 0; x < boards.before[y]!.length; x++) {
      if (boards.before[y]![x] === boards.after[y]?.[x]) continue;
      const p: NativePoint = [Math.floor((x - phase[0]) / pitch), Math.floor((y - phase[1]) / pitch)];
      if (proof.positions.some(q => same(q.from, p) || same(q.to, p)) || supports.some(q => same(p,q))) continue;
      if (!cell(p) || forecast.fields.some(f => same(p, f.at)) || forecast.groups.some(g => g.before.some((q: NativePoint) => same(p,q)))) return;
      if (!outside.length) outside.push(p);
      else if (!same(outside[0]!, p)) return;
    }
  }
  const sites = retry ? outside.filter(p => change(p) !== undefined) : loads.before.filter((p: NativePoint) => loads.after.some((q: NativePoint) => same(p, q)) && change(p) !== undefined
    && !forecast.fields.some(f => f && cell(f.at) && same(f.at, p)));
  if (sites.length !== 1) return;
  const spot = sites[0]!, extra = change(spot)!, start = change(supports[0]!);
  if (start === undefined || start <= extra || !supports.every(p => change(p) === start)) return;
  const locations = supports.map(point).reduce((left, right) => pair(left, right));
  return [
    retry ? action('predict', { subject: noun('model'), object: noun('change', { article: 'a', location: point(spot) }), negative: true, tense: 'past' })
      : action('expect', { subject: such('SIC'), object: noun('object', { article: 'a', modifier: 'stationary', location: point(spot) }), tense: 'past' }),
    action('show', { subject: reference('frame', extra + 1), content: action('change', { subject: noun('cell', { location: point(spot) }), tense: 'past' }) }),
    action('show', { subject: reference('frame', start + 1), content: action('change', { subject: count('support', supports.length, supports.length, 'temporary'),
      location: locations, tense: 'past' }) }),
    action('match', { subject: noun('board', { modifier: 'final' }), object: noun('prediction'), negative: true, tense: 'past' }),
  ];
}

type Pose = Extract<ActorRouteForecast, { kind: 'pose' }>;
type Reading = Record<'actors' | Pose['groups'][number]['kind'], readonly NativePoint[]>;
type RecheckedSupport = { at: NativePoint; first: NativePoint[]; later: NativePoint[]; pattern: number[] };

// Track an exact, unique public motif. A transient displacement by itself
// is not a refutation. Require loss of that imprint in the final board too.
function displacedPattern(fc: Pose, proof: NonNullable<ReturnType<typeof measureRelayReturn>>,
  boards: Boards, reading?: Reading) {
  const group = fc.groups.find(g => g.kind === 'subject');
  const frames = boards.frames;
  if (!group || group.before.length !== 1 || group.after.length !== 1 || !same(group.before[0]!, group.after[0]!)
    || !frames || frames.length < 3 || proof.index !== frames.length - 1 || (reading && reading.subject?.length !== 0)) return;
  const at = group.before[0]!;
  if (proof.positions.some(p => same(p.from,at) || same(p.to,at))) return;
  const { pitch, phase } = proof.grid;
  const x = phase[0] + pitch * at[0], y = phase[1] + pitch * at[1];
  const tile = Array.from({ length:pitch*pitch }, (_,i) => boards.before[y + Math.floor(i/pitch)]?.[x + i%pitch]);
  if (!tile.every(natural) || new Set(tile).size < 2) return;
  const locate = (rows: NativeRows) => {
    const sites: NativePoint[] = [];
    for (let j=0; j<=rows.length-pitch; j++) for (let i=0; i<=rows[j]!.length-pitch; i++) {
      if (rows[j]![i] === tile[0] && tile.every((v,k) => rows[j+Math.floor(k/pitch)]?.[i+k%pitch] === v))
        sites.push([i-x,j-y]);
    }
    return sites;
  };
  if (!frames.every(f => f.length === boards.before.length && f.every((r,j) => r.length === boards.before[j]?.length))
    || !frames[proof.index]!.every((r,j) => r.every((v,i) => v === boards.after[j]?.[i]))
    || locate(boards.before).length !== 1 || locate(boards.after).length) return;
  const first = locate(frames[0]!);
  if (first.length !== 1) return;
  const [dx,dy] = first[0]!;
  if (Math.abs(dx)+Math.abs(dy) !== 1) return;
  for (let i=1; i<proof.index; i++) {
    const next = locate(frames[i]!);
    if (next.length !== 1 || !same(next[0]!, [dx*(i+1),dy*(i+1)])) return;
  }
  return [
    action('expect', { subject:such('SIC'), object:noun('pattern', { article:'a', modifier:'stationary', location:point(at) }), tense:'past' }),
    action('show', { subject:reference('frame',1), object:noun('shift', { article:'a',
      modifier:dx ? (dx>0 ? 'rightward' : 'leftward') : (dy>0 ? 'downward' : 'upward'), of:count('pixel',1) }) }),
    action('show', { subject:reference('frame',frames.length), object:noun('pattern', { article:'no', modifier:'matching' }) }),
  ];
}

// A role missing from the final reading need not have disappeared in
// the game. Compare membership only, and require one changed tile, the
// final public image and the same two actors. No claim about the cause.
function roleDifference(fc: Pose, proof: NonNullable<ReturnType<typeof measureRelayReturn>>,
  boards: Boards, reading?: Reading) {
  const valid = (points: readonly NativePoint[]) => Array.isArray(points) && points.every(cell)
    && new Set(points.map(String)).size === points.length;
  if (!reading || !valid(reading.actors) || reading.actors.length !== fc.actors.length
    || !fc.actors.every((a,i) => same(a.to,reading.actors[i]!))
    || fc.groups.length !== 4 || proof.index + 1 !== proof.frames) return;
  const roles = { support:'foothold', subject:'pattern', load:'object', reflector:'reflector' } as const;
  const changes: { head: typeof roles[keyof typeof roles]; at: NativePoint; extra: boolean }[] = [];
  for (const group of fc.groups) {
    const seen = reading[group.kind];
    if (!valid(seen) || !valid(group.after)) return;
    const head = roles[group.kind];
    for (const at of group.after) if (!seen.some(q => same(at,q))) changes.push({ head, at, extra:false });
    for (const at of seen) if (!group.after.some(q => same(at,q))) changes.push({ head, at, extra:true });
  }
  if (changes.length !== 1) return;
  const { head, at, extra } = changes[0]!;
  const { phase, pitch } = proof.grid;
  const frame = boards.frames?.[proof.index];
  let changed = false;
  for (let j = 0; j < pitch; j++) for (let i = 0; i < pitch; i++) {
    const x = phase[0] + pitch * at[0] + i, y = phase[1] + pitch * at[1] + j;
    const a = boards.before[y]?.[x], b = boards.after[y]?.[x];
    if (!natural(a) || !natural(b) || frame?.[y]?.[x] !== b) return;
    if (a !== b) changed = true;
  }
  if (!changed) return;
  return extra
    ? action('identify', { subject:such('SIC'), object:noun(head, { article:'a', modifier:'unexpected', location:point(at) }), tense:'past' })
    : action('confirm', { subject:such('SIC'), object:noun(head, { modifier:'expected', location:point(at) }), negative:true, tense:'past' });
}

// A covered tile explains a limit of the image, not why the scene check
// failed. Require the whole former pattern to be overprinted by the body,
// with no peripheral change or competing forecast for this square.
function coveredFoothold(fc: Pose, proof: NonNullable<ReturnType<typeof measureRelayReturn>>, boards: Boards) {
  const mover = proof.positions.find(p => !same(p.from, p.to));
  const frames = boards.frames;
  if (!mover || !frames || proof.index !== frames.length - 1 || fc.groups.length !== 4
    || fc.groups.some(g => g.before.length !== g.after.length
      || g.before.some((p, i) => !same(p, g.after[i]!))
      || g.after.filter(p => same(p, mover.to)).length !== (g.kind === 'support' ? 1 : 0))
    || fc.fields.some(f => !cell(f.at) || same(f.at, mover.to)
      || f.control && (!cell(f.control) || same(f.control, mover.to)))) return;
  const { pitch, phase, mask } = proof.grid;
  const x = phase[0] + pitch * mover.to[0], y = phase[1] + pitch * mover.to[1];
  const colors = new Set<number>();
  for (let i = 0; i < pitch * pitch; i++) {
    const u = x + i % pitch, v = y + Math.floor(i / pitch);
    const before = boards.before[v]?.[u], after = boards.after[v]?.[u];
    if (!natural(before) || !natural(after) || frames[proof.index]?.[v]?.[u] !== after
      || mask.includes(i) !== (before !== after)) return;
    colors.add(before!);
  }
  if (colors.size < 2) return;
  return action('cover', { subject:noun('piece', { ink:mover.ink }),
    object:noun('pattern', { of:noun('foothold', { modifier:'expected', location:point(mover.to) }) }) });
}

// Require the first comparison to lack exactly the occupied foothold,
// and the second one to recover it from the full pre-move pattern.
function supportRestored(fc: Pose, proof: NonNullable<ReturnType<typeof measureRelayReturn>>, boards: Boards,
  report: RecheckedSupport) {
  const mover = proof.positions.find(p => !same(p.from, p.to));
  const expected = fc.groups.find(g => g.kind === 'support')!.after;
  const { pitch, phase } = proof.grid;
  const equals = (actual: NativePoint[], points: readonly NativePoint[]) => Array.isArray(actual)
    && actual.length === points.length && actual.every((p, i) => cell(p) && same(p, points[i]!));
  return mover && cell(report.at) && same(report.at, mover.to)
    && new Set(expected.map(String)).size === expected.length
    && equals(report.first, expected.filter(p => !same(p, mover.to))) && equals(report.later, expected)
    && Array.isArray(report.pattern) && report.pattern.length === pitch * pitch
    && report.pattern.every((ink, i) => natural(ink)
      && ink === boards.before[phase[1] + pitch * mover.to[1] + Math.floor(i / pitch)]?.[phase[0] + pitch * mover.to[0] + i % pitch]);
}

// Body locations can be right even when the native scene comparison fails.
// Without a separate tile witness we cannot attribute a failure to a gate,
// a partner or a missed landing. Keep only the two measured positions.
function unmatchedScene(choice: CapturedChoiceRationale, proof: NonNullable<ReturnType<typeof measureRelayReturn>>,
  boards: Boards, reading?: Reading, rechecked?: RecheckedSupport) {
  const fc = choice.facts.forecast as ActorRouteForecast | undefined;
  if (choice.criterion !== 'actors.follow_required_route' || fc?.kind !== 'pose' || fc.guard !== 'relay_pose'
    || fc.selection || !Array.isArray(fc.fields) || fc.fields.some(field => !field || field.before !== field.after)
    || !Array.isArray(fc.groups) || !['load','reflector','support','subject'].every(kind =>
      fc.groups.some(g => g?.kind === kind && Array.isArray(g.before) && Array.isArray(g.after)
        && g.before.every(cell) && g.after.every(cell)))
    || !Array.isArray(fc.actors) || fc.actors.length !== 2 || proof.positions.length !== 2
    || !proof.positions.every(p => fc.actors.some(q => q?.ink === p.ink && cell(q.from) && cell(q.to)
      && same(q.from, p.from) && same(q.to, p.to)))) return;
  const pattern = displacedPattern(fc, proof, boards, reading);
  const cover = !pattern && !reading && coveredFoothold(fc, proof, boards);
  const positions = action('match', { subject:count('position', 2, 2), object:noun('prediction'), tense:'past' });
  const revise = action('revise', { subject:such('SIC'), object:noun('route'), tense:'must',
    origin:noun('position', { modifier:'observed', plural:true }) });
  if (cover && rechecked && choice.capturedAt.stepIndex > 0 && supportRestored(fc, proof, boards, rechecked))
    return [positions, cover,
      relate('but', action('confirm', { subject:noun('check', { modifier:'first' }), object:noun('foothold'), negative:true, tense:'past' }),
        action('identify', { subject:such('SIC'), object:such('it'), origin:noun('pattern', { modifier:'recorded' }), tense:'past' }), 'comma'),
      revise];
  return [
    ...(pattern ? [positions, ...pattern] : [relate('but', positions,
      roleDifference(fc, proof, boards, reading) ?? action('confirm', { subject:such('SIC'), object:noun('board', { modifier:'predicted' }), negative:true, tense:'past' }), 'comma')]),
    ...(cover ? [cover] : []),
    revise];
}

// Date each visible transition independently of the forecast. Even a
// guard match alone cannot tell us in which frame the gate changed.
function passageReturn(choice: CapturedChoiceRationale, proof: NonNullable<ReturnType<typeof measureRelayReturn>>, boards: Boards) {
  const fc = choice.facts.forecast as ActorRouteForecast | undefined;
  if (choice.criterion !== 'actors.follow_required_route' || fc?.kind !== 'pose' || !boards.frames
    || !Array.isArray(fc.fields) || fc.guard !== 'relay_pose') return;
  const changed = fc.fields.filter(f => f?.kind === 'passage' && f.before !== f.after);
  if (changed.length !== 1) return;
  const gate = changed[0]!, { phase, pitch } = proof.grid;
  if (!cell(gate.at) || !cell(gate.control) || gate.heldAfter !== gate.after || gate.heldBefore !== gate.before
    || !proof.positions.some(p => p.ink === choice.facts.actor && same(gate.control!, gate.after ? p.to : p.from))
    || proof.positions.some(p => same(gate.at,p.from) || same(gate.at,p.to))) return;
  const tile = (board: NativeRows) => {
    const values = [];
    for (let y = 0; y < pitch; y++) for (let x = 0; x < pitch; x++) {
      const value = board[phase[1] + gate.at[1]*pitch + y]?.[phase[0] + gate.at[0]*pitch + x];
      if (!natural(value)) return;
      values.push(value);
    }
    return values.join(',');
  };
  const before = tile(boards.before), after = tile(boards.after);
  if (!before || !after || before === after) return;
  const frames = boards.frames.map(tile), index = frames.findIndex(frame => frame !== before);
  if (index <= proof.index || !frames.slice(index).every(frame => frame === after)) return;
  return action('show', { subject:reference('frame', index + 1), content:
    action(gate.after ? 'open' : 'close', { subject:noun('passage', { location:point(gate.at) }), tense:'past' }) });
}

export function actorRelayFinding(choice: CapturedChoiceRationale, receipt: DirectionalReturn, won: boolean, boards?: Boards): Clause | undefined {
  const raw = receipt.nativeCheck?.observationFacts as (ReturnType<typeof measureRelayReturn>
    & { reading?: Reading; recheckedSupport?: RecheckedSupport }) | undefined;
  if (receipt.nativeCheck?.family !== 'sic_observed_actor_composition' || !receipt.sessionId || receipt.gameOver || receipt.restart
    || choice.capturedAt.sequence !== receipt.sequence - 1 || choice.capturedAt.level !== receipt.fromLevel
    || !choice.capturedAt.observationRef.startsWith(receipt.sessionId + ':epoch:' + receipt.fromLevel + ':revision:')
    || !receipt.nativeCheck.observationRef?.startsWith(receipt.sessionId + ':epoch:' + receipt.toLevel + ':revision:')
    || !won && receipt.fromLevel !== receipt.toLevel) return;
  const earlier = /:revision:(\d+):frame:[a-f0-9]+$/.exec(choice.capturedAt.observationRef);
  const later = /:revision:(\d+):frame:([a-f0-9]+)$/.exec(receipt.nativeCheck.observationRef);
  if (!earlier || !later || Number(earlier[1]) + 1 !== Number(later[1])
    || receipt.nativeCheck.boardFingerprint && receipt.nativeCheck.boardFingerprint !== later[2]) return;
  if (!raw || !boards || raw.schema !== 'sic.actor-relay-return.v1'
    || raw.beforeRef !== choice.capturedAt.observationRef || raw.afterRef !== receipt.nativeCheck.observationRef
    || raw.command !== 'ACTION' + receipt.command || raw.won !== won) return;
  const proof = measureRelayReturn(choice, raw.grid, raw.beforeRef, raw.afterRef, boards, won, raw.index);
  if (!proof || proof.index !== raw.index || proof.frames !== raw.frames || proof.mark !== raw.mark
    || (proof.other ? !cell(raw.other) || !same(proof.other, raw.other) : raw.other !== undefined)
    || !Array.isArray(raw.positions) || raw.positions.length !== proof.positions.length
    || raw.positions.some((p, i) => !p || p.ink !== proof.positions[i]!.ink || !cell(p.from) || !cell(p.to)
      || !same(p.from, proof.positions[i]!.from) || !same(p.to, proof.positions[i]!.to))) return;
  const f = choice.facts as unknown as ActorChoiceFacts;
  if (proof.detail || raw.detail) {
    const finding = proof.detail;
    if (!finding || JSON.stringify(finding) !== JSON.stringify(raw.detail)) return;
    const actor = proof.positions.find(p => p.ink === f.actor)!;
    const peer = proof.positions.find(p => p.ink !== f.actor)!;
    const frame = reference('frame',proof.index+1);
    if (finding.kind === 'reversed') {
      if (receipt.nativeCheck.matched !== false || receipt.nativeCheck.reason !== 'actor_outcome_contradicted') return;
      return sentences(
        action('expect', {subject:such('SIC'), tense:'past', object:pair(
          noun('piece',{ink:actor.ink,location:point(finding.expected)}), noun('piece',{ink:peer.ink,location:point(peer.from)}))}),
        action('show', {subject:frame, content:action('exchange', {subject:count('piece',2,2), tense:'past',
          object:noun('position',{article:'their',plural:true})})}),
        relate('while', action('reach',{subject:noun('piece',{ink:actor.ink}),object:point(actor.to),tense:'past'}),
          action('reach',{subject:noun('piece',{ink:peer.ink}),object:point(peer.to),tense:'past'})),
        action('match',{subject:noun('pattern',{location:point(finding.expected)}),tense:'past',
          object:noun('pattern',{modifier:'earlier',of:noun('reflector')})}),
        action('revise',{subject:such('SIC'), object:noun('route'), tense:'must'}));
    }
    if (receipt.nativeCheck.matched !== true) return;
    return sentences(
      action('show',{subject:frame, content:action('move', {subject:noun('piece',{ink:actor.ink}), tense:'past',
        origin:point(actor.from),destination:{preposition:'to',term:point(actor.to)}})}),
      action('move',{subject:noun('pattern',{of:noun('load')}), tense:'past',origin:point(finding.from),
        destination:{preposition:'to',term:point(finding.to)}}),
      action('stay',{subject:noun('piece',{ink:peer.ink}),tense:'past',location:point(peer.from)}),
      action('stay',{subject:noun('passage',{plural:finding.passages.length>1?true:undefined,
        location:termList(...finding.passages.map(point))}), tense:'past',state:'open'}));
  }
  const mismatch = receipt.nativeCheck.matched === false && receipt.nativeCheck.reason === 'actor_outcome_contradicted' && !won
    ? releaseMismatch(choice, boards, proof) ?? unmatchedScene(choice, proof, boards, raw.reading, raw.recheckedSupport) : undefined;
  if (receipt.nativeCheck.matched !== true && !mismatch) return;
  const frame = reference('frame', proof.index + 1);
  const clauses: Clause[] = [];
  if (f.select !== undefined) {
    const target = proof.positions.find(p => p.ink === f.select)!;
    const { pitch, phase } = proof.grid, click = receipt.clickPosition;
    if (!click || !target.from.every((n: number, i: number) => Math.floor((click[i]! - phase[i]!) / pitch) === n)) return;
    clauses.push(action('move', { subject: noun('mark', { modifier: 'selection', ink: proof.mark ?? undefined }),
      origin: noun('piece', { ink: f.actor }), destination: { preposition: 'to', term: noun('piece', { ink: f.select, location: point(target.from) }) },
      tense: 'past' }));
    clauses.push(action('stay', { subject: count('piece', proof.positions.length, proof.positions.length), manner: 'in place', tense: 'past' }));
    if (proof.other) clauses.push(action('change', { subject: noun('board'), location: site(proof.other[0] + 1, proof.other[1] + 1, 'pixel'), tense: 'past' }));
  } else {
    for (const p of proof.positions) {
      const subject = noun('piece', { ink: p.ink });
      clauses.push(same(p.from, p.to) ? action('stay', { subject, location: point(p.from), tense: 'past' })
        : action('show', { subject: frame, content: action('move', { subject, origin: point(p.from),
          destination: { preposition: 'to', term: point(p.to) }, tense: 'past' }) }));
    }
    if (choice.criterion === 'actors.exchange_for_access') {
      clauses.push(action('match', { subject:noun('pattern', { location:point(f.from) }),
        object:noun('pattern', { modifier:'earlier', location:point(f.to!) }), tense:'past' }),
        action('confirm', { subject:noun('exchange', { article:'this' }), negative:true, tense:'past',
          content:action('open', {subject:noun('passage', { article:'a' }), tense:'past'}) }));
    }
    if (mismatch) clauses.push(...mismatch);
    if (!won && !mismatch) {
      const gate = passageReturn(choice, proof, boards);
      if (gate) clauses.push(gate);
    }
    const goals = f.relay?.goals;
    if (won && choice.criterion === 'actors.relay_destination' && goals?.length === 2
      && proof.positions.length === 2 && goals.every(cell) && !same(goals[0]!,goals[1]!)
      && goals.every(g => proof.positions.some(p => same(g, p.to)))) {
      clauses.push(action('show', { subject:frame, content:action('occupy', { subject:noun('piece',{ plural:true }),
        object:count('destination',2,2,'marked'), state:'together', tense:'past' }) }));
    }
    if (won) clauses.push(action('complete', { subject: such('SIC'), object: reference('level', receipt.fromLevel), tense: 'past' }));
  }
  return sentences(...clauses);
}
