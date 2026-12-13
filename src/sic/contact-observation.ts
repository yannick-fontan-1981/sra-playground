import type { NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import { sha256Bytes, symbolicDigest } from '../logos-engine/v6-hash.ts';
import { captureChoiceRationale, type CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import type { OrderedContactDisplay, ContactSupportDisplay } from './choice-ordered-contact-rationale.ts';
import { colorName } from './contact-discoveries.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { contactCenter } from './ordered-contact-evidence.ts';

import type { FieldInput, ExplanationPresentation } from './resolution-explanation-migration.ts';

type Proof = { before: Rows; after: Rows; returned: string; guard: string; command: number; frames: number };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const print = (r: Rows) => symbolicDigest(r).slice(0, 16);
const pixel = ([x, y]: Point) => '(' + (x + 1) + ', ' + (y + 1) + ')';
const axisName = (axis: number) => axis === 0 ? 'horizontal' : 'vertical';
const confirmed = 'contact_projection_confirmed';
const crossed = 'crossed_support_projection_confirmed';

export function captureContact(c: Choice, r: DirectionalReturn, before: Rows, after?: Rows,
  frames?: readonly Rows[]): Proof | undefined {
  const at = c.capturedAt, g = r.nativeCheck, b = r.publicBoundary;
  if (!at || !c.criterion.startsWith('ordered_contact.') || c.facts.predicted !== true
    || !after?.length || !before.length || before.length !== after.length || !frames?.length
    || r.frameCount !== frames.length || !same(frames.at(-1), after) || r.restart || r.gameOver
    || !b || b.fromState !== 'NOT_FINISHED' || b.state !== b.fromState || b.total !== b.completed
    || g?.family !== 'sic_verify_contact_order' || g.matched !== true || (g.reason !== confirmed && g.reason !== crossed)
    || (g.experimentVerdict && g.experimentVerdict !== 'supported') || !g.observationRef
    || at.level !== r.fromLevel || r.toLevel !== at.level || at.sequence + 1 !== r.sequence
    || c.facts.command !== 'ACTION' + r.command || r.command < 1 || r.command > 4 || r.clickPosition) return;
  const prefix = r.sessionId + ':epoch:' + at.level + ':revision:';
  const rev = Number(/:revision:(\d+):frame:/.exec(at.observationRef)?.[1]);
  if (!Number.isSafeInteger(rev) || at.observationRef !== prefix + rev + ':frame:' + print(before)
    || g.boardFingerprint !== print(after) || g.observationRef !== prefix + (rev + 1) + ':frame:' + g.boardFingerprint) return;
  return { before, after, returned: g.observationRef, guard: g.reason, command: r.command, frames: frames.length };
}

function motion(start: ContactSupportDisplay, end: ContactSupportDisplay) {
  const movingBase = !same(start.root, end.root);
  const subject = 'The ' + axisName(start.axis) + ' support';
  if (!movingBase) return subject + ' stayed anchored at ' + pixel(start.root) +
    '. Its tip moved from ' + pixel(start.tip) + ' to ' + pixel(end.tip) + '.';
  return subject + ' moved from ' + pixel(start.root) + ' to ' + pixel(end.root) +
    ', bringing its tip to ' + pixel(end.tip) + '.';
}

// The progress ticks can obscure the centres of the reference samples. Read
// the playable squares above the divider, using the target order recorded at
// decision time. The native comparison independently checks roots and tips.
function squares(rows: Rows, inks: number[], unit: number) {
  const divider = rows.flatMap((row, y) => y > rows.length / 2 && y < rows.length - unit
    && row.filter(ink => ink === row[0]).length >= row.length * 0.75
    && rows[y - 1]![0] !== row[0] && rows[y + 1]![0] !== row[0] ? [y] : []);
  if (divider.length !== 1 || unit < 3 || !Number.isInteger(unit)) return;
  const candidates = geometricComponents(rows).filter(p => p.bbox[3] < divider[0]! && inks.includes(p.color));
  if (!candidates.length || candidates.some(p => !p.rectangular || p.bbox[2] - p.bbox[0] + 1 !== unit
    || p.bbox[3] - p.bbox[1] + 1 !== unit)) return;
  return candidates.map(p => ({ ink: p.color, point: contactCenter(p.bbox) }));
}

const list = (items: string[]) => items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + ' and ' + items.at(-1);
function onGuides(d: OrderedContactDisplay, proof: Proof, palette: readonly string[], moved: unknown) {
  const start = d.before[0], end = d.after?.[0];
  if (!start || !end || d.before.length !== 1 || d.after?.length !== 1 || !d.receivers?.length
    || d.landings.length !== moved || d.activeBefore !== 0 || d.activeAfter !== 0 || same(start, end)) return;
  const pieces = d.receivers.flatMap(g => g.pieces), inks = pieces.map(p => p.ink);
  const colours = inks.map(i => colorName(i, palette));
  if (!inks.length || inks.some(i => !palette[i]) || new Set(colours).size !== pieces.length) return;
  const stride = Math.abs(start.tip[0] - end.tip[0]) + Math.abs(start.tip[1] - end.tip[1]);
  const prior = squares(proof.before, inks, stride - 2), now = squares(proof.after, inks, stride - 2);
  if (prior?.length !== inks.length || now?.length !== inks.length) return;
  const changed: string[] = [], unchanged: string[] = [];
  for (const [index, { ink, point }] of pieces.entries()) {
    const from = prior.find(p => p.ink === ink)?.point;
    if (!from || !same(now.find(p => p.ink === ink)?.point, point)) return;
    if (same(from, point)) unchanged.push(colours[index]!);
    else {
      const hits = d.landings.filter(l => same(l.point, point));
      if (hits.length !== 1 || (hits[0]!.ink !== null && hits[0]!.ink !== ink)) return;
      changed.push('the ' + colours[index] + ' piece moved from ' + pixel(from) + ' to ' + pixel(point));
    }
  }
  if (changed.length !== moved) return;
  const words = [motion(start, end)];
  if (changed.length) words.push('As predicted, ' + changed.join('. ').replace(/\. the /g, '. The ') + '.');
  if (unchanged.length) words.push(!changed.length ? 'All pieces stayed in place as predicted.' :
    'The ' + list(unchanged) + (unchanged.length === 1 ? ' piece stayed put.' : ' pieces stayed put.'));
  for (const guide of d.receivers) {
    const [x, top, , bottom] = guide.box;
    const complete = (points: typeof prior) => {
      let last = -1;
      return guide.pieces.every(({ ink }) => {
        const [cx, cy] = points.find(p => p.ink === ink)!.point;
        const y = cy - Math.floor((stride - 4) / 2);
        if (cx !== x || y <= top || y + stride - 2 > bottom || (y - top - 1) % stride || y <= last) return false;
        last = y;
        return true;
      });
    };
    if (!guide.pieces.length || complete(now) !== guide.complete) return;
    const order = guide.pieces.map(p => colorName(p.ink, palette)).join(' above ');
    const column = 'column ' + (x + 1);
    if (guide.complete) words.push('The guide in ' + column + (complete(prior) ? ' still shows ' : ' now shows ') + order + ', as required.');
    else words.push('The guide in ' + column + ' still needs ' + order + '.');
  }
  return words.join(' ');
}

// When the support slides under an unchanged set of cubes, only the loaded
// prefix can establish progress. The next planned landing is not an observation.
function onCrossed(d: OrderedContactDisplay, p: Proof, palette: readonly string[], c: Choice) {
  const active = d.activeBefore, claim = c.facts.crossed as Record<string, unknown> | undefined;
  if ((active !== 0 && active !== 1) || d.activeAfter !== active || d.landings.length || !d.after
    || !claim?.knownSelection || claim.select !== false || claim.axis !== d.before[active]?.axis || !d.before[active] || !d.after[active]) return;
  const start = d.before[active], end = d.after[active];
  const stride = Math.abs(start.tip[0] - end.tip[0]) + Math.abs(start.tip[1] - end.tip[1]);
  const inks = d.before.flatMap(s => s.referenceColors);
  const left = squares(p.before, inks, stride - 2), right = squares(p.after, inks, stride - 2);
  if (!left || !right || !same(left, right) || d.before.length !== 2 || d.after.length !== 2
    || !same(d.before[1 - active], d.after[1 - active]) || !same(start.referenceColors, end.referenceColors)) return;
  const progress = (s: ContactSupportDisplay) => {
    const i = s.axis, j = 1 - i;
    const loaded = left.filter(({point}) => point[j] === s.root[j] && point[i] >= s.root[i] && point[i] <= s.tip[i])
      .sort((a, b) => a.point[i] - b.point[i]);
    const total = s.referenceColors.length;
    const fault = s.referenceColors.findIndex((ink, n) => loaded[n]?.ink !== ink);
    return { matched: fault < 0 ? total : fault, total };
  };
  const before = d.before.map(progress), now = d.after.map(progress);
  if (!same(before, claim.progressBefore) || !same(now, claim.progressAfter)) return;
  const words = [motion(start, end), 'As predicted, the ' + axisName(1 - start.axis) +
    ' support and all the cubes stayed in place.'];
  const { matched, total } = now[active]!, was = before[active]!.matched;
  const colors = end.referenceColors;
  if (!total || colors.length !== total || colors.some(i => !palette[i]) || matched > total) return;
  const next = matched < total ? colorName(colors[matched]!, palette) : undefined;
  if (!matched) words.push('The ' + axisName(start.axis) + ' support ' + (was ? 'no longer' : 'still does not') +
    (was ? ' has' : ' have') + ' the required ' + next + ' cube in first position.');
  else {
    const prefix = matched === 1 ? 'The first cube matches' : 'The first ' + matched + ' cubes match';
    words.push(prefix + ' the reference order from the base' + (was !== matched ? ', compared with ' + was + ' before' : ', as before') + '.');
    if (next) words.push('The next required cube is ' + next + '.');
  }
  return words.join(' ');
}

export function contactCandidate(input: FieldInput, proof: Proof, prior: ExplanationPresentation) {
  const { choice: c, field, knownEvidence: refs, palette, legacy } = input;
  if (field !== 'result' || input.criteria || prior.status !== 'prewritten' || !legacy || !palette
    || !c?.capturedAt || !c.criterion.startsWith('ordered_contact.') || c.facts.predicted !== true
    || c.facts.command !== 'ACTION' + proof.command || !captureChoiceRationale(c, c.capturedAt, c.continuation)
    || !refs?.has(c.capturedAt.observationRef) || !c.evidence.every(e => refs.has(e))
    || input.returnedRef !== proof.returned || !refs.has(proof.returned)) return;
  const ref = c.capturedAt.observationRef, session = ref.split(':epoch:')[0]!;
  const rev = Number(/:revision:(\d+):frame:/.exec(ref)?.[1]);
  const prefix = session + ':epoch:' + c.capturedAt.level + ':revision:';
  if (!session || !Number.isSafeInteger(rev) || ref !== prefix + rev + ':frame:' + print(proof.before)
    || proof.returned !== prefix + (rev + 1) + ':frame:' + print(proof.after)) return;
  const display = c.facts.display as OrderedContactDisplay | undefined;
  if (!display || !Array.isArray(display.before) || !Array.isArray(display.after) || !Array.isArray(display.landings)) return;
  const valid = (pt: Point) => Array.isArray(pt) && pt.length === 2 && pt.every(Number.isSafeInteger)
    && proof.before[pt[1]]?.[pt[0]] !== undefined;
  if (![...display.before, ...display.after].every(s => s && valid(s.root) && valid(s.tip) && Array.isArray(s.referenceColors))
    || !display.landings.every(l => l && valid(l.point))
    || (display.receivers !== undefined && (!Array.isArray(display.receivers) || !display.receivers.every(g =>
      g && Array.isArray(g.box) && g.box.length === 4 && Array.isArray(g.pieces) && g.pieces.every((p: {point: Point}) => p && valid(p.point)))))) return;
  const text = proof.guard === confirmed && c.facts.receivers === true
    ? onGuides(display, proof, palette, c.facts.moved)
    : proof.guard === crossed && c.facts.moved === 0 ? onCrossed(display, proof, palette, c) : undefined;
  if (!text || text === legacy || text === prior.text) return;
  const signed = JSON.stringify(['contact.v1', field, c, legacy, prior.status, prior.text, proof.command,
    proof.guard, proof.returned, proof.frames, text], (_, v: unknown) =>
    typeof v === 'string' && v.startsWith(session + ':epoch:') ? v.slice(session.length) : v);
  return { text, digest: sha256Bytes(new TextEncoder().encode(signed)) };
}
