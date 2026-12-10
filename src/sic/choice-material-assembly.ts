import { choiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import type { materialAssemblyChoice } from './choice-access-rationales.ts';
import { action, check, count, input, noun, pair, sentences, site, termList, type Clause, type Term } from './reasoning-english.ts';
import { typedMaterialDigest } from '../logos-engine/v6-typed-material-observation.ts';
import { pythonEqual } from '../logos-engine/v6-operations.ts';
import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';

type Facts = Parameters<typeof materialAssemblyChoice>[0];
type Piece = {
  id: string; bbox: NativeBox; center: NativePoint; point: NativePoint; body_palette: number;
  marks: readonly (readonly number[])[]; signature?: string; fringe?: readonly (readonly number[])[];
};
type Request = { bbox: NativeBox; point: NativePoint; descriptor: {
  palette: number; width: number; height: number; mask: readonly NativePoint[];
} };
type Receipt = { core: string; destination: Request['descriptor']; evidence: readonly string[] };
export type AssemblySelectionWitness = {
  kind: 'material' | 'child'; pieceId: string; box: NativeBox; beforeRef: string; afterRef: string;
};
type Replacement = { selected: Piece & { embedded_substructures?: readonly {
  source_id: string; source_signature: string; possible_anchors: readonly NativePoint[];
}[] }; removed: readonly Piece[]; evidence: readonly string[] };
export type AssemblyNarrativeContext = {
  ref: string; rows: NativeRows;
  scene: { carriers: readonly Piece[]; source_ref: string } | null;
  choice: { piece: { bbox: NativeBox; point: NativePoint }; child?: Piece; request?: Request;
    recalled?: Receipt | null; reorient?: boolean; assignment?: { totalTurns: number; pieceTurns: number } };
  marked: Piece | null; replacement: Replacement | null; selected: Piece | null;
  selectionWitness?: AssemblySelectionWitness;
  requests: readonly Request[]; filled: readonly NativeBox[]; deliveries: readonly Receipt[];
};
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const pieceTerm = (piece: Pick<Piece, 'point'>): Term => noun('piece', { location: at(piece.point) });
const point = (p: unknown): p is NativePoint => Array.isArray(p) && p.length === 2
  && p.every(n => Number.isFinite(n) && n >= 0);
const box = (b: unknown): b is NativeBox => Array.isArray(b) && b.length === 4 && b.every(Number.isSafeInteger)
  && b[0] >= 0 && b[1] >= 0 && b[2] >= b[0] && b[3] >= b[1];
const inside = (p: NativePoint, b: NativeBox) => b[0] <= p[0] && p[0] <= b[2] && b[1] <= p[1] && p[1] <= b[3];
const marks = (p: Piece) => Array.isArray(p.marks) && p.marks.length >= 2
  && p.marks.every(m => m.length === 3 && m.every(Number.isFinite));
const visible = (p: Piece, rows: NativeRows) => !!p && typeof p.id === 'string' && box(p.bbox)
  && point(p.point) && point(p.center) && inside(p.point, p.bbox) && marks(p)
  && rows[p.point[1]]?.[p.point[0]] === p.body_palette
  && p.marks.every(([ink, dx, dy]) => rows[Math.trunc(p.center[1] + dy!)]?.[Math.trunc(p.center[0] + dx!)] === ink);
const identity = (a: Piece, b: Piece) => a.id === b.id && same(a.bbox, b.bbox) && same(a.marks, b.marks);
const counts = (piece: Piece): Record<number, number> | undefined => {
  if (!Array.isArray(piece.fringe) || !piece.fringe.every(m => m.length === 3 && m.every(Number.isFinite))) return;
  const result: Record<number, number> = {};
  for (const [, , ink] of piece.fringe) result[ink!] = (result[ink!] ?? 0) + 1;
  return result;
};
const cited = (refs: readonly string[] | undefined, evidence: readonly string[]) => !!refs?.length
  && refs.every(ref => typeof ref === 'string' && ref.length > 0 && evidence.includes(ref));
function selectedWitness(context: AssemblyNarrativeContext, piece: Piece, kind: AssemblySelectionWitness['kind'], evidence: readonly string[]) {
  const w = context.selectionWitness;
  return w?.kind === kind && w.pieceId === piece.id && same(w.box, piece.bbox)
    && w.beforeRef !== w.afterRef && cited([w.beforeRef, w.afterRef], evidence) ? w : undefined;
}
function markCheck(piece: Piece, others: readonly Piece[]): Clause {
  const target = pieceTerm(piece);
  return sentences(check(action('appear', { subject: noun('mark', { article: 'a' }),
    destination: { preposition: 'around', term: target } })),
  check(action('stay', { subject: noun('mark', { modifier: 'internal', plural: true, of: target }), manner: 'in place' })),
  check(action('stay', { subject: target, location: at(piece.point) })),
  ...others.map(other => check(action('stay', { subject: pieceTerm(other), location: at(other.point) }))));
}

/** A certificate from the material producer's current selected objects and
 * acquired local witnesses. It never reads the command's future return or
 * inherited prose, and cannot invent a recipe from a matching color alone. */
export function materialAssemblyRationale(facts: Facts, evidence: readonly string[], context: AssemblyNarrativeContext): ChoiceRationale | undefined {
  const { choice, scene, marked, replacement, requests, rows } = context;
  if (!evidence.includes(context.ref) || !point(choice.piece.point) || !box(choice.piece.bbox)
    || !inside(choice.piece.point, choice.piece.bbox) || facts.strategy === 'orient_produced_core'
    || facts.carriers !== (scene?.carriers.length ?? 0) || facts.marked !== !!marked || facts.replacement !== !!replacement
    || facts.openRequests !== requests.length || scene && scene.source_ref !== context.ref) return;
  const carriers = scene?.carriers ?? [];
  const clauses: Clause[] = []; let expected: Clause; let retained: Record<string, unknown>;
  if (facts.strategy === 'test_marked_material') {
    if (marked || replacement || context.selected || carriers.length < 2 || !carriers.every(p => visible(p, rows))) return;
    const ordered = [...carriers].sort((a, b) => a.center[1] - b.center[1] || a.center[0] - b.center[0]);
    const chosen = ordered[0]!;
    const uppermost = ordered.filter(p => p.center[1] === chosen.center[1]);
    if (!same(chosen.bbox, choice.piece.bbox) || !same(chosen.point, choice.piece.point)) return;
    clauses.push(action('have', { subject: count('piece', carriers.length, undefined, 'visible'),
      object: noun('mark', { modifier: 'internal', plural: true }) }),
    action('rank', { subject: noun('order', { modifier: uppermost.length > 1 ? 'leftmost' : 'uppermost' }),
      object: pieceTerm(chosen), state: 'first', destination: { preposition: 'among',
        term: count('piece', uppermost.length > 1 ? uppermost.length : carriers.length, undefined,
          uppermost.length > 1 ? 'uppermost' : 'visible') } }),
    action('test', { subject: input(6, chosen.point), object: noun('selection', { of: pieceTerm(chosen) }) }));
    expected = markCheck(chosen, carriers.filter(p => p.id !== chosen.id));
    retained = { selectedPiece: chosen, alternatives: ordered.slice(1), effect: 'unmeasured_selection', order: 'uppermost_then_leftmost' };
  } else if (facts.strategy === 'combine_compatible_material') {
    if (!marked || replacement || !scene || !carriers.every(p => visible(p, rows))) return;
    const witness = selectedWitness(context, marked, 'material', evidence), profile = counts(marked);
    const current = carriers.find(p => identity(p, marked));
    if (!witness || witness.afterRef !== context.ref || !current || !profile || !Object.keys(profile).length || !same(counts(current), profile)
      || !same(profile, facts.fringe)) return;
    const peers = carriers.filter(p => !same(p.bbox, marked.bbox) && same(counts(p), profile));
    const partner = peers[0];
    if (peers.length !== 1 || !partner || !same(partner.bbox, choice.piece.bbox) || !same(partner.point, choice.piece.point)) return;
    const pixelCounts = termList(...Object.entries(profile).map(([ink, n]) => ({ ...count('pixel', n), ink: Number(ink) })));
    clauses.push(action('show', { subject: noun('return', { modifier: 'earlier', evidenceActionRef: witness.afterRef }),
      object: noun('mark', { article: 'a' }), destination: { preposition: 'around', term: pieceTerm(marked) }, tense: 'past' }),
    action('find', { subject: noun('comparison', { of: noun('border', { plural: true }) }),
      object: count('piece', 1, undefined, 'matching'), location: at(partner.point) }),
    action('contain', { subject: noun('border', { article: 'each' }), object: pixelCounts }),
    action('test', { subject: input(6, partner.point), object: noun('combination', { of: count('piece', 2) }) }));
    expected = sentences(check(action('disappear', { subject: pair(pieceTerm(marked), pieceTerm(partner)) })),
      check(action('contain', { subject: noun('piece', { article: 'a', modifier: 'new' }),
        object: noun('mark', { modifier: 'internal', plural: true, of: noun('piece', { modifier: 'both' }) }) })));
    retained = { selection: witness, selectedPiece: marked, clickedPartner: partner, matchingCount: peers.length,
      comparedPieces: carriers.filter(p => !same(p.bbox, marked.bbox)), borderCounts: profile,
      matchScope: 'color_counts_only_not_spatial_border_arrangement', effect: 'unmeasured_combination' };
  } else if (facts.strategy === 'open_replacement_material') {
    if (!replacement || marked || replacement.removed.length !== 2 || !cited(replacement.evidence, evidence)) return;
    const made = replacement.selected, embedded = made.embedded_substructures;
    if (!box(made.bbox) || !point(made.point) || !same(made.bbox, choice.piece.bbox) || !same(made.point, choice.piece.point)
      || !Array.isArray(embedded) || embedded.length !== replacement.removed.length
      || !replacement.removed.every(old => marks(old) && embedded.some(e => e.source_id === old.id && e.source_signature === old.signature
        && e.possible_anchors.some((anchor: NativePoint) => point(anchor) && old.marks.every(([ink, dx, dy]) => {
          const p: NativePoint = [Math.trunc(anchor[0] + dx!), Math.trunc(anchor[1] + dy!)];
          return inside(p, made.bbox) && rows[p[1]]?.[p[0]] === ink;
        }))))) return;
    clauses.push(action('show', { subject: noun('return', { modifier: 'earlier', evidenceActionRef: replacement.evidence.at(-1)! }),
      object: noun('piece', { modifier: 'new', location: at(made.point) }), tense: 'past' }),
    action('disappear', { subject: count('piece', replacement.removed.length, undefined, 'earlier'), tense: 'past' }),
    action('contain', { subject: pieceTerm(made), object: noun('mark', { modifier: 'internal', plural: true,
      of: noun('piece', { modifier: 'both' }) }) }),
    action('need', { subject: count('frame', requests.length, undefined, 'open'), object: noun('piece', { plural: true }) }),
    action('test', { subject: input(6, made.point), object: noun('release', { of: noun('piece', { modifier: 'smaller', plural: true }) }) }));
    expected = check(action('contain', { subject: noun('piece', { modifier: 'smaller', plural: true }),
      object: noun('mark', { modifier: 'internal', plural: true, of: noun('piece', { modifier: 'earlier', plural: true }) }) }));
    retained = { replacement, effect: 'unmeasured_release', openFrames: requests };
  } else if (facts.strategy === 'select_produced_piece' || facts.strategy === 'deliver_produced_piece') {
    const child = choice.child, request = choice.request, selecting = facts.strategy === 'select_produced_piece';
    if (!child || !request || !visible(child, rows) || choice.reorient || facts.reorient
      || !requests.some(r => same(r.bbox, request.bbox) && same(r.point, request.point) && pythonEqual(r.descriptor, request.descriptor))) return;
    const recipe = choice.recalled ?? context.deliveries.filter(r => r.core === typedMaterialDigest(child.marks)
      && pythonEqual(r.destination, request.descriptor)).at(-1);
    if (facts.recalled && (!recipe || recipe.core !== typedMaterialDigest(child.marks)
      || !pythonEqual(recipe.destination, request.descriptor) || !cited(recipe.evidence, evidence))) return;
    const matches = requests.filter(r => facts.recalled ? pythonEqual(r.descriptor, recipe!.destination)
      : r.descriptor.palette === child.body_palette);
    if (matches.length !== 1 || !same(matches[0]!.bbox, request.bbox)) return;
    const target = selecting ? child : request;
    if (!same(choice.piece.bbox, target.bbox) || !same(choice.piece.point, target.point)) return;
    const witness = selectedWitness(context, child, 'child', evidence);
    if (selecting ? context.selected !== null : !context.selected || context.selected.id !== child.id
      || !same(context.selected.bbox, child.bbox) || !witness) return;
    const frame = noun('frame', { modifier: 'matching', location: at(request.point) });
    if (facts.recalled) clauses.push(action('match', { subject: noun('mark', { modifier: 'internal', plural: true, of: pieceTerm(child) }),
      object: noun('pattern', { modifier: 'recorded' }) }),
    action('connect', { subject: noun('delivery', { modifier: 'earlier',
      evidenceActionRef: recipe!.evidence.at(-1)! }), object: noun('mark', { modifier: 'internal', plural: true }),
      destination: { preposition: 'to', term: noun('type', { of: noun('frame') }) }, tense: 'past' }),
    action('match', { subject: noun('orientation', { modifier: 'current' }), object: noun('delivery', { modifier: 'earlier' }) }));
    else clauses.push(action('match', { subject: noun('color', { of: pieceTerm(child) }), object: count('frame', 1, undefined, 'open') }));
    clauses.push(action('be', { subject: noun('frame', { modifier: 'matching' }), location: at(request.point) }));
    if (choice.assignment) {
      if (choice.assignment.totalTurns !== facts.totalTurns || choice.assignment.pieceTurns !== facts.pieceTurns
        || choice.assignment.pieceTurns !== 0) return;
      clauses.push(choice.assignment.totalTurns === 0
        ? action('need', { subject: noun('assignment', { modifier: 'selected' }), object: count('turn', 0) })
        : action('minimize', { subject: noun('assignment', { modifier: 'selected' }), object: noun('rotation'),
          extent: count('turn', choice.assignment.totalTurns), destination: { preposition: 'among', term: noun('match', { modifier: 'supported', plural: true }) } }));
    }
    if (!selecting) clauses.push(action('show', { subject: noun('return', { modifier: 'earlier', evidenceActionRef: witness!.afterRef }),
      object: noun('mark', { article: 'a' }), destination: { preposition: 'around', term: pieceTerm(child) }, tense: 'past' }));
    clauses.push(action('test', { subject: input(6, target.point), object: noun(selecting ? 'selection' : 'delivery',
      { of: pieceTerm(child) }), ...(selecting ? {} : { destination: { preposition: 'to' as const, term: frame } }) }));
    expected = selecting ? markCheck(child, []) : sentences(
      check(action('disappear', { subject: noun('mark', { modifier: 'internal', plural: true, of: pieceTerm(child) }) })),
      check(action('appear', { subject: noun('mark', { modifier: 'same', plural: true }), destination: { preposition: 'in', term: frame } })),
      ...context.filled.map(b => check(action('stay', { subject: noun('frame', { modifier: 'filled', location: at([b[0], b[1]]) }), state: 'unchanged' }))));
    retained = { selectedPiece: child, matchingFrame: request, recipe: facts.recalled ? recipe : null,
      selection: selecting ? null : witness, assignment: choice.assignment ?? null, alreadyFilled: context.filled,
      effect: selecting ? 'selection_test' : 'delivery_test' };
  } else return;
  return choiceRationale('material-assembly.bound-selection-and-marks.v1', sentences(...clauses),
    { ...facts, material: retained }, evidence, { expected });
}
