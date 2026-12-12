import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { readSlottedCatalogue } from './catalogue-slots.ts';
import { radialOpenings } from './choice-radial-rationale.ts';
import { radialExplanationReturn, type RadialExplanationScene } from './radial-explanation-return.ts';
import { measureRadialPorts } from '../logos-engine/v6-radial-port-observation.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, noun, pair, reference, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

type Boards = { readonly before: NativeRows; readonly after: NativeRows; readonly frames?: readonly NativeRows[] };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const point = (v: unknown): v is NativePoint => Array.isArray(v) && v.length === 2
  && v.every(n => Number.isInteger(n) && n >= 0 && n < 64);
const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
type Subject = { palette: number; origin: NativePoint; scale?: number; options: { above: number; card: number }[] };

/** An official level boundary records a click, not a mark on an unseen card.
 * Read the last display from the submission board, never from the next level. */
export function catalogueSubmission(r: DirectionalReturn, choice: CapturedChoiceRationale, before: NativeRows): Clause | undefined {
  const c = r.nativeCheck, f = c?.observationFacts, pos = r.clickPosition;
  if (!c || !f || c.matched !== true || c.reason !== 'official_boundary' || r.command !== 6 || !point(pos)
    || choice.criterion !== 'catalogue.joint.submit_unique_card' || f.mode !== 'joint' || f.strategy !== 'submit'
    || f.schema !== 'sic.catalogue-return.v1' || f.beforeRef !== choice.capturedAt.observationRef
    || f.afterRef !== c.observationRef || f.officialProgress !== true || f.comparison !== 'official_boundary'
    || f.physicalAcceptance !== 'not_inferred_from_progress' || f.afterCandidates !== null) return;
  const q = choice.facts.choice as { action: unknown; card: number; palette: number; kind: string };
  const scene = readSlottedCatalogue(before);
  const prior = choice.facts.subjects as Subject[];
  if (!q || q.kind !== 'submit' || !scene || scene.palette !== q.palette || scene.selectedCard !== null
    || f.submittedCard !== q.card || f.palette !== q.palette || !same(pos,scene.cards[q.card]?.point)
    || !same(q.action,f.command) || !same(f.command,{ action_ref:'ACTION6', data:{ x:pos[0], y:pos[1] } })
    || !Array.isArray(prior) || !same(f.beforeCandidates,prior.map(({palette,origin,options})=>({palette,origin,options})))) return;
  const owner = prior.find(p=>p.palette === q.palette);
  const options = owner?.options;
  if (options?.length !== 1 || options[0]!.card !== q.card) return;
  const card = noun('card', { rankFromLeft:q.card+1, ink:q.palette, contrast:true, location:pixel(pos) });
  // The old display may show only part of a shape. The retained placement
  // must still cover every public pixel of that colour, at its stored scale.
  // Neither the next board nor the level counter supplies an outline.
  const display = choice.facts.display as { field?: unknown; visible?: { palette:number; pixels: NativePoint[] }[] } | undefined;
  const visible = display?.visible?.find(v=>v.palette===q.palette)?.pixels;
  const scale = owner?.scale, anchors:Clause[] = [];
  if (owner && point(owner.origin) && scale && Number.isSafeInteger(scale) && scale > 0
    && same(display?.field,scene.field) && Array.isArray(visible) && visible.length && visible.every(point)) {
    const [l,t,right,bottom] = scene.field, actual:NativePoint[] = [];
    for (let y=t+1; y<bottom; y++) for (let x=l+1; x<right; x++)
      if (before[y]?.[x]===q.palette) actual.push([x,y]);
    const mask = new Set(scene.cards[q.card]!.mask.map(([x,y])=>x+','+y));
    if (same(actual,visible) && visible.every(([x,y])=>mask.has(
      Math.floor((x-owner.origin[0])/scale)+','+Math.floor((y-owner.origin[1])/scale)))) {
      const ends = visible.length===1 ? pixel(visible[0]!) : pair(pixel(visible[0]!),pixel(visible.at(-1)!));
      anchors.push(action('match',{subject:noun('card',{modifier:'selected'}),tense:'past',
        object:noun('pixel',{ink:q.palette,contrast:true,modifier:'visible',...(visible.length>1?{plural:true}:{}),location:ends})}));
    }
  }
  return sentences(action('select', { subject:such('SIC'), object:card, tense:'past' }), ...anchors,
    action('complete', { subject:such('SIC'), object:reference('level', r.fromLevel), tense:'past' }));
}

/** Distinguish the first translation from any later gain in discrimination.
 * Use the retained candidates on each side, never the projected gain. */
export function catalogueFinding(r: DirectionalReturn, choice: CapturedChoiceRationale): Clause | undefined {
  const c = r.nativeCheck, f = c?.observationFacts;
  if (choice.criterion === 'catalogue.single.seek_distinguishing_view' && c && f) {
    const selected=choice.facts.selected as {candidates:number[];command:unknown};
    const display=choice.facts.display as {palette:number;cards:{point:NativePoint}[]};
    const a=f.beforeCandidates,b=f.afterCandidates;
    if(f.schema!=='sic.catalogue-return.v1'||f.mode!=='single'||f.strategy!=='seek_distinguishing_view'
      ||f.comparable!==true||f.officialProgress!==false||f.beforeRef!==choice.capturedAt.observationRef||f.afterRef!==c.observationRef
      ||!same(f.command,selected.command)||!same(f.command,{action_ref:'ACTION'+r.command,data:{}})
      ||!same(f.fieldBefore,f.fieldAfter)||f.activeBefore!==display.palette||f.activeAfter!==display.palette
      ||!Array.isArray(a)||!Array.isArray(b)||!b.length||a.length<2||!same(a,selected.candidates)
      ||!Array.isArray(f.backgroundsAfter)||!f.backgroundsAfter.length||new Set(b).size!==b.length
      ||new Set(a).size!==a.length||!a.every(i=>Number.isSafeInteger(i)&&point(display.cards[i]?.point))
      ||!b.every(i=>a.includes(i)))return;
    const ink=display.palette;
    const eliminated=a.length-b.length;
    const keep=b.length===1 ? noun('card',{rankFromLeft:b[0]+1,ink,contrast:true,location:pixel(display.cards[b[0]]!.point)})
      : {...count('card',b.length),ink,contrast:true as const};
    const remainingCard=(index:number)=>noun('card',{rankFromLeft:index+1,ink,contrast:true,location:pixel(display.cards[index]!.point)});
    const exposed=f.exposedBackgrounds;
    const fresh=Array.isArray(exposed) && exposed.length===1 && Number.isSafeInteger(exposed[0])
      && exposed[0]!==ink && f.backgroundsAfter.includes(exposed[0]);
    const background=noun('background',{modifier:fresh?'exposed':'measured'});
    return sentences(
      ...(fresh?[action('expose',{subject:noun('shift'),object:noun('background',{ink:exposed[0],contrast:true}),tense:'past'})]:[]),
      action('exclude',{subject:pair(noun('shape',{ink,contrast:true,modifier:'visible'}),background),
        object:eliminated?count('card',eliminated):noun('card',{article:'no',plural:true}),tense:'past'}),
      b.length===1?action('remain',{subject:keep,object:noun('match',{modifier:'unique'})}):action('fit',{subject:keep,object:noun('view',{modifier:'new'})}),
      ...(b.length===2 && !same(display.cards[b[0]]!.point, display.cards[b[1]]!.point)
        ? [action('remain',{subject:pair(remainingCard(b[0]),remainingCard(b[1])),object:noun('match',{plural:true,modifier:'possible',article:undefined})})] : []));
  }
  if (!c || !f || choice.criterion !== 'catalogue.joint.test_projected_shift'
    || f.schema !== 'sic.catalogue-return.v1' || f.beforeRef !== choice.capturedAt.observationRef
    || f.afterRef !== c.observationRef || f.mode !== 'joint' || f.strategy !== 'move' || f.officialProgress !== false
    || f.comparable !== true || f.comparison !== 'catalogue_translation_compared_for_all_subjects'
    || !same(f.fieldBefore, f.fieldAfter) || f.activeBefore !== f.palette || f.activeAfter !== f.palette) return;
  const q = choice.facts.choice as { action: { action_ref: string }; palette: number; kind: string };
  const prior = choice.facts.subjects as Subject[], a = f.beforeCandidates as Subject[], b = f.afterCandidates as Subject[];
  if (q.palette !== f.palette || q.kind !== 'move' || q.action.action_ref !== 'ACTION' + r.command
    || !same(q.action, f.command) || !same(a, prior.map(({ palette, origin, options }) => ({ palette, origin, options })))
    || !a.length || b.length !== a.length || new Set(a.map(y => y.palette)).size !== a.length) return;
  const i = a.findIndex(y => y.palette === q.palette), from = a[i]?.origin, to = b[i]?.origin;
  if (!point(from) || !point(to) || same(from, to) || from[1] !== to[1] || Math.abs(to[0] - from[0]) !== f.measuredStepAfter) return;
  let removed = 0;
  const affected: Term[] = [], remaining: Term[] = [];
  const resolved:Clause[]=[];
  const cards=(choice.facts.display as {cards?:{point:NativePoint}[]}|undefined)?.cards;
  for (const [j, before] of a.entries()) {
    const after = b[j]!;
    if (before.palette !== after.palette || (i !== j && !same(before.origin, after.origin))
      || !after.options.length || after.options.length > before.options.length
      || after.options.some(option => !before.options.some(old => Number.isSafeInteger(old.above) && Number.isSafeInteger(option.above) && old.above >= 0 && option.above >= 0
        && (old.above | option.above) === option.above && old.card === option.card))) return;
    // The occlusion mask can gain bits when a new overlap becomes visible.
    const lost = before.options.length - after.options.length;
    if (new Set(after.options.map(o=>o.card)).size !== after.options.length
      || new Set(before.options.map(o=>o.card)).size !== before.options.length) return;
    if (lost) {
      affected.push({ ...count('card',lost), ink:before.palette, contrast:true });
      remaining.push({ ...count('card',after.options.length), ink:before.palette, contrast:true });
      const last=after.options[0]!.card, location=cards?.[last]?.point;
      if (after.options.length===1 && Number.isSafeInteger(last) && last>=0 && point(location)
        && cards?.filter(card=>same(card.point,location)).length===1) {
        resolved.push(action('be',{subject:noun('card',{rankFromLeft:last+1,ink:before.palette,
          location:pixel(location),contrast:true}),object:noun('match',{modifier:'unique'})}));
      }
    }
    removed += lost;
  }
  const horizon = (choice.facts.projection as {shifts:number} | null)?.shifts;
  const pending = horizon && Number.isSafeInteger(horizon) && horizon > 1 && same(f.predicted,(q as {preview?:unknown}).preview)
    ? [action('require',{subject:noun('view',{modifier:'projected'}),object:count('shift',horizon-1,undefined,'additional')})] : [];
  const anchor=(choice.facts.display as {visible?:{palette:number;anchor?:NativePoint}[]}|undefined)?.visible?.find(s=>s.palette===q.palette)?.anchor;
  const shift=to[0]-from[0];
  return sentences(
    action('move', {subject:noun('shape',{modifier:'selected',ink:q.palette,contrast:true,...(point(anchor)?{location:pixel(anchor)}:{})}),
      object:count('pixel',Math.abs(shift)),destination:{preposition:'toward',term:noun('edge',{
        modifier:shift>0?'rightmost':'leftmost',of:noun('field')})},tense:'past'}),
    action('stay', { subject: noun('shape', { modifier: 'other', plural: true }), manner: 'in place', tense: 'past' }),
    ...(affected.length>1 ? [action('exclude',{subject:noun('shift'),object:count('arrangement',removed,undefined,'possible'),
      destination:{preposition:'for',term:count('shape',affected.length)},tense:'past'})] : []),
    ...(removed ? [action('exclude',{subject:noun('view',{modifier:'new'}),object:termList(...affected),tense:'past'})] : [action('fit',{subject:noun('arrangement',{modifier:'all',plural:true}),
      object:noun('view',{modifier:'new'}),tense:'past'}),...pending]),
    ...(remaining.length && (affected.length>1 || !resolved.length)
      ? [action('fit',{subject:remaining.length===1 ? remaining[0]! : termList(...remaining),object:noun('view',{modifier:'new'})})] : []),
    ...resolved);
}

const openings = (v: unknown): v is number[] => Array.isArray(v) && v.length >= 1 && v.length <= 3
  && v.every((d, i) => Number.isInteger(d) && d >= 0 && d < 4 && (!i || v[i - 1] < d));

/** Check the actual tile, its neighbors and both reference identities. Never
 * replace the final turn with the first board from the next level. */
export function radialFinding(r: DirectionalReturn, choice: CapturedChoiceRationale, won: boolean, boards: Boards): Clause | undefined {
  const c = r.nativeCheck, f = c?.observationFacts, q = choice.facts;
  if (!c?.observationRef || c.matched === false || !f || !['ports.measure_rotation', 'ports.reuse_rotation'].includes(choice.criterion)
    || f.schema !== 'sic.radial-return.v1' || f.beforeObservationRef !== choice.capturedAt.observationRef
    || f.observationRef !== c.observationRef || f.kind !== (won ? 'completion_frame' : 'settled_turn')
    || r.command !== 6 || !point(q.grid) || !point(q.point) || !same(r.clickPosition, q.point)
    || !openings(q.target) || !same(q.target, f.target) || !same(q.before, f.before)
    || typeof q.selectedCell !== 'number' || f.selectedCell !== q.selectedCell || f.tileCount !== q.tileCount
    || f.otherTilesUnchanged !== true || !Array.isArray(f.tiles) || f.tiles.length !== q.tileCount
    || f.knownTurn !== q.turn || (q.turn !== null && q.turn !== 1 && q.turn !== 3)) return;

  const index = f.completionFrameIndex;
  if (won ? typeof index !== 'number' || !Number.isSafeInteger(index) || index < 0 : index !== undefined) return;
  const frame = typeof index === 'number' ? boards.frames?.[index] : boards.after;
  const scene = measureRadialPorts(boards.before) as RadialExplanationScene | null;
  const selected = scene?.cells[q.selectedCell];
  if (!frame || !scene || !selected || scene.geometry_ref !== f.geometryRef || scene.cells.length !== q.tileCount
    || !same(selected.point, q.point) || !same(selected.grid, q.grid) || !same(selected.ports, q.before)
    || !f.tiles.every(t => openings(t?.target)) || !same(f.tiles[q.selectedCell]?.target, q.target)) return;
  const measured = radialExplanationReturn({
    scene, cell: q.selectedCell, connected: f.tiles.map(t => t.target), knownTurn: q.turn,
    beforeObservationRef: choice.capturedAt.observationRef, observationRef: c.observationRef,
    completionFrameIndex: typeof index === 'number' ? index : undefined,
  }, frame);
  if (!measured || !measured.otherTilesUnchanged || !same(measured.after, f.after)
    || !same(measured.focus, f.focus) || !same(measured.tiles, f.tiles) || measured.matchesKnownTurn !== f.matchesKnownTurn
    || !same(measured.possibleQuarterTurns, f.possibleQuarterTurns) || measured.uniqueQuarterTurn !== f.uniqueQuarterTurn
    || !measured.possibleQuarterTurns.length || (q.turn !== null && !measured.matchesKnownTurn)
    || (q.predicted !== undefined && !same(measured.after, q.predicted))) return;

  const tile = noun('tile', { location: site(q.grid[0] + 1, q.grid[1] + 1) });
  const turn = measured.uniqueQuarterTurn;
  const ambiguous = action('produce', { subject: noun('direction', { modifier: 'both', plural: true }),
    object: noun('opening', { article: 'these', plural: true }), tense: 'would' });
  const result: Clause[] = turn === null ? [
    action('have', { subject: tile, object: radialOpenings(measured.after) }),
    q.turn !== null && typeof q.rotationProofRef === 'string' && choice.evidence.includes(q.rotationProofRef) && q.predicted
      ? relate('but', action('predict', { subject: such('SIC'), tense: 'past',
        object: noun('rotation', { article: 'a', modifier: q.turn === 1 ? 'clockwise' : 'counterclockwise' }) }),
        ambiguous, 'comma') : ambiguous,
  ] : [
    action('rotate', { subject: tile, object: count('turn', 1, undefined, 'quarter'),
      destination: { preposition: 'in', term: noun('direction', { modifier: turn === 1 ? 'clockwise' : 'counterclockwise' }) }, tense: 'past' }),
    // Cite the settled image that distinguished the two predictions. Use
    // the receipt number, never an observation revision or animation index.
    !won && q.turn === null && choice.criterion === 'ports.measure_rotation'
      && Number.isSafeInteger(r.sequence) && r.sequence > 0 && r.sequence === choice.capturedAt.sequence + 1
      ? action('show', { subject: noun('return', { of: reference('action', r.sequence) }),
        object: radialOpenings(measured.after), tense: 'past' })
      : action('have', { subject: such('it'), object: radialOpenings(measured.after) }),
  ];
  if (!won) result.push(same(measured.after, q.target)
    ? action('match', { subject: noun('opening', { article: 'its', plural: true }), object: noun('plan') })
    : action('need', { subject: noun('layout', { modifier: 'planned' }), object: radialOpenings(q.target),
      destination: { preposition: 'on', term: noun('tile', { article: 'this' }) } }));
  result.push(action('keep', { subject: noun('tile', { modifier: 'other', plural: true }),
    object: noun('opening', { article: 'their', plural: true }), tense: 'past' }));
  if (!won) return sentences(...result);
  if (typeof index !== 'number' || !measured.everyOpeningPaired || f.everyOpeningPaired !== true
    || measured.tileCount !== measured.connectedTileCount || measured.tileCount !== measured.tilesMatchingPlan
    || f.tileCount !== f.connectedTileCount || f.tileCount !== f.tilesMatchingPlan || !same(f.unmatchedOpenings, [])) return;
  return sentences(...result, action('show', { subject: reference('frame', index + 1), tense: 'past',
    object: count('tile', measured.tileCount, measured.tileCount, 'connected') }),
    action('match', { subject: noun('tile', { article: 'each' }), object: noun('orientation', { article: 'its', modifier: 'planned' }), tense: 'past' }),
    action('match', { subject: noun('opening', { article: 'each' }), object: noun('opening', { article: 'a', modifier: 'neighboring' }), tense: 'past' }),
    action('complete', { subject: such('SIC'), object: reference('level', r.fromLevel), tense: 'past' }));
}
