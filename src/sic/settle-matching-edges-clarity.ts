import { edgeChoiceRationale, type EdgeChoiceFacts } from './choice-view-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, reference, sentences, site, such, type Clause } from './reasoning-english.ts';

export interface MatchingEdgePiece { x: number; y: number; ink: number }
export interface MatchingEdgeGrid { x: number; y: number; cols: number; rows: number; pitch: number; edges: readonly number[] }
export interface MatchingEdgesChoiceFacts extends Omit<EdgeChoiceFacts, 'before' | 'after' | 'nextContact'> {
  grid: MatchingEdgeGrid;
  before: readonly MatchingEdgePiece[];
  after: readonly MatchingEdgePiece[];
  nextContact?: { ink: number; side: number; inMoves: number; point: readonly [number, number]; index: number };
}

const at = (grid: MatchingEdgeGrid, p: MatchingEdgePiece) => site(grid.x + p.x * grid.pitch + 1, grid.y + p.y * grid.pitch + 1, 'pixel');
const piece = (grid: MatchingEdgeGrid, p: MatchingEdgePiece) => noun('piece', { ink: p.ink, location: at(grid, p) });
const edgeModifiers = ['top', 'lower', 'leftmost', 'rightmost'] as const;
const edge = (grid: MatchingEdgeGrid, side: number) => noun('edge', { ink: grid.edges[side], modifier: edgeModifiers[side] });
const signature = (pieces: readonly MatchingEdgePiece[]) => pieces.map(p => `${p.ink}:${p.x},${p.y}`).sort().join('|');
export function matchingEdgeSide(p: MatchingEdgePiece, grid: MatchingEdgeGrid): number {
  const touches = [p.y === 0, p.y === grid.rows - 1, p.x === 0, p.x === grid.cols - 1];
  return touches.findIndex((value, side) => value && grid.edges[side] === p.ink);
}
const motions = (f: MatchingEdgesChoiceFacts) => f.after.flatMap((p, index) => {
  const from = f.before[index]!;
  return p.x === from.x && p.y === from.y ? [] : [{ from, to: p, index }];
});

function clearedNextSlide(f: MatchingEdgesChoiceFacts) {
  const next=f.nextContact;
  if(!next||next.inMoves!==2)return;
  const start=f.before[next.index]!,still=f.after[next.index]!;
  if(start.x!==still.x||start.y!==still.y)return;
  const [x,y]=next.point;
  if(start.x!==x&&start.y!==y)return;
  const between=(p:{x:number;y:number})=>start.y===y
    ?p.y===y&&p.x>Math.min(start.x,x)&&p.x<Math.max(start.x,x)
    :p.x===x&&p.y>Math.min(start.y,y)&&p.y<Math.max(start.y,y);
  if(f.after.some((p,i)=>i!==next.index&&between(p)))return;
  if(Array.isArray(f.blockers)&&f.blockers.some(p=>p&&typeof p.x==='number'&&typeof p.y==='number'&&between(p)))return;
  const moved=motions(f).find(m=>between(m.from)&&!between(m.to));
  return moved?{moved,recipient:start}:undefined;
}

/** Keep the legacy pair, then include the movement that answers this decision's question. */
export function matchingEdgesObservedMotions(f: MatchingEdgesChoiceFacts) {
  const moved = motions(f), selected = moved.slice(0, 2);
  const decisive = moved.find(m => m.index === f.nextContact?.index)
    ?? moved.find(m => matchingEdgeSide(m.to, f.grid) >= 0);
  if (decisive && !selected.some(m => m.index === decisive.index)) selected.push(decisive);
  return selected;
}

export function matchingEdgesReturnRegions(f: MatchingEdgesChoiceFacts) {
  const box = (p: MatchingEdgePiece): [number, number, number, number] => {
    const x = f.grid.x + p.x * f.grid.pitch, y = f.grid.y + p.y * f.grid.pitch;
    return [x, y, x + f.grid.pitch - 1, y + f.grid.pitch - 1];
  };
  const regions = matchingEdgesObservedMotions(f).flatMap(m => [
    { label: 'Earlier piece position', box: box(m.from) },
    { label: 'Observed piece position', box: box(m.to) },
  ]);
  const clearance = clearedNextSlide(f);
  if (clearance) {
    const start = box(clearance.recipient);
    const target = box({ x: f.nextContact!.point[0], y: f.nextContact!.point[1], ink: clearance.recipient.ink });
    regions.push({ label: 'Corridor for the following slide', box: [
      Math.min(start[0], target[0]), Math.min(start[1], target[1]),
      Math.max(start[2], target[2]), Math.max(start[3], target[3]),
    ] });
  }
  return regions;
}

/** Own-family addition: the shared cost/comparison clause remains unchanged. */
export function matchingEdgesChoiceRationale(f: MatchingEdgesChoiceFacts, evidence: readonly string[]) {
  const base = edgeChoiceRationale(f, evidence), lead: Clause[] = [], expectations: Clause[] = [];
  const moved = motions(f), firstContact = moved.find(m => matchingEdgeSide(m.to, f.grid) >= 0);
  const clearance=clearedNextSlide(f);
  const focus = moved.find(m=>m.index===f.nextContact?.index) ?? clearance?.moved ?? firstContact ?? moved[0];
  if (focus) {
    lead.push(action('predict', { subject: noun('model'), content: action('move', {
      subject: piece(f.grid, focus.from), destination: { preposition: 'to', term: at(f.grid, focus.to) },
    }) }));
    expectations.push(check(action('appear', { subject: noun('piece', { ink: focus.to.ink }),
      destination: { preposition: 'at', term: at(f.grid, focus.to) } })));
  }
  if(clearance)lead.push(action('clear',{subject:noun('movement',{modifier:'projected',of:piece(f.grid,clearance.moved.from)}),
    object:noun('route',{of:piece(f.grid,clearance.recipient)}),tense:'can'}));
  if (f.nextContact) {
    const next = f.nextContact, target = { x: next.point[0], y: next.point[1], ink: next.ink };
    const placed=f.after[next.index]!,current=f.before[next.index]!;
    const atContact=placed.x===target.x&&placed.y===target.y&&matchingEdgeSide(placed,f.grid)===next.side;
    if(atContact&&!f.attached){
      lead.push(action('predict',{subject:noun('model'),content:action('touch',{subject:piece(f.grid,placed),object:edge(f.grid,next.side)})}),
        action('require',{subject:noun('plan'),object:noun('attachment'),
          purpose:action('preserve',{object:noun('contact',{modifier:'matching'})})}));
    } else if (!(f.kind === 'attach' && current.x === target.x && current.y === target.y)) {
      lead.push(f.attached ? action('project', { subject: noun('plan'), content: action('touch', {
        subject: piece(f.grid, current), object: edge(f.grid, next.side), location: at(f.grid, target),
        destination: { preposition: 'after', term: count('move', next.inMoves) },
      }) }) : action('project', { subject: noun('plan'),
        object: noun('contact', { modifier: 'held', of: piece(f.grid, current), with: edge(f.grid, next.side), location: at(f.grid, target) }),
        destination: { preposition: 'after', term: count('move', next.inMoves) },
      }));
    }
  }
  expectations.push(check(action('touch', { subject: count('piece', f.afterContacts, f.total),
    object: noun('edge', { modifier: 'matching', plural: true }) })));
  if (f.attached && f.fixed) expectations.push(check(action('stay', {
    subject: count('contact', f.fixed, undefined, 'earlier'), manner: 'in place',
  })));
  if (f.kind !== 'slide') expectations.push(check(action(f.attached ? 'enable' : 'release', {
    subject: noun('control', { of: noun('attachment') }), object: noun('attachment'),
  })));
  else if(!f.attached)expectations.push(check(action('be',{subject:noun('attachment'),state:'active',negative:true})));
  return choiceRationale(base.criterion, sentences(...lead, base.clause), { ...f,
    clarityFocus:focus?{index:focus.index,from:focus.from,to:focus.to}:null,
    ...(clearance?{clearedRoute:{vacated:clearance.moved.from,recipient:clearance.recipient,target:f.nextContact!.point}}:{}) }, evidence,
    { expected: sentences(...expectations) });
}

export interface MatchingEdgesReturnFacts {
  schema: 'sic.matching-edges-return.v1';
  beforeRef: string; afterRef: string;
  choice: MatchingEdgesChoiceFacts;
  observed: 'matched_positions' | 'contradicted' | 'unverified_completion';
  positions: readonly MatchingEdgePiece[] | null;
  attachmentEnabled: boolean | null;
  contacts: number | null;
  preservedContacts: number | null;
  frameIndex: number | null;
  completedLevel: number | null;
}

export function matchingEdgesReturnFacts(choice: MatchingEdgesChoiceFacts, beforeRef: string, afterRef: string,
  measured: { pieces: readonly MatchingEdgePiece[]; attached: boolean } | null,
  matched: boolean, frameIndex: number | null, completedLevel: number | null): MatchingEdgesReturnFacts {
  const confirmed = !!measured && matched && measured.attached === choice.attached
    && signature(measured.pieces) === signature(choice.after);
  const positions = measured?.pieces ?? null;
  const contacts = positions?.filter(p => matchingEdgeSide(p, choice.grid) >= 0).length ?? null;
  const preservedContacts = measured?.attached ? choice.before.filter(p => matchingEdgeSide(p, choice.grid) >= 0
    && measured.pieces.some(q => q.x === p.x && q.y === p.y && q.ink === p.ink)).length : null;
  return { schema: 'sic.matching-edges-return.v1', beforeRef, afterRef, choice,
    observed: completedLevel !== null && (!confirmed || frameIndex === null) ? 'unverified_completion'
      : confirmed ? 'matched_positions' : 'contradicted',
    positions, attachmentEnabled: measured?.attached ?? null, contacts, preservedContacts,
    frameIndex, completedLevel };
}

/** Candidate only: dispatch in the common result composer is a separate integration. */
export function composeMatchingEdgesReturn(r: MatchingEdgesReturnFacts): Clause {
  const f = r.choice, clauses: Clause[] = [];
  if (r.observed === 'matched_positions') {
    for (const m of matchingEdgesObservedMotions(f)) {
      clauses.push(action('move', { subject: piece(f.grid, m.from), tense: 'past',
        destination: { preposition: 'to', term: at(f.grid, m.to) },
        ...(r.frameIndex === null ? {} : { location: reference('frame', r.frameIndex + 1) }) }));
      const side = matchingEdgeSide(m.to, f.grid);
      if (side >= 0) clauses.push(action('touch', { subject: piece(f.grid, m.to), object: edge(f.grid, side) }));
    }
    clauses.push(action('touch', { subject: count('piece', r.contacts!, f.total), object: noun('edge', { modifier: 'matching', plural: true }) }));
    if (r.preservedContacts) clauses.push(action('stay', { subject: count('contact', r.preservedContacts, undefined, 'earlier'), manner: 'in place', tense: 'past' }));
    if (f.kind !== 'slide') clauses.push(action(r.attachmentEnabled ? 'enable' : 'release', { subject: noun('control'), object: noun('attachment'), tense: 'past' }));
    else if(!r.attachmentEnabled)clauses.push(action('be',{subject:noun('attachment'),state:'active',negative:true,tense:'past'}));
    const clearance = clearedNextSlide(f);
    if (clearance) {
      const next = f.nextContact!;
      const target = { x: next.point[0], y: next.point[1], ink: next.ink };
      clauses.push(action('clear', { subject: noun('movement', { of: piece(f.grid, clearance.moved.from) }),
        object: noun('route', { of: piece(f.grid, clearance.recipient) }), tense: 'past' }),
        action('touch', { subject: piece(f.grid, clearance.recipient), object: edge(f.grid, next.side), tense: 'may',
          destination: { preposition: 'on', term: noun('move', { modifier: 'next' }) }, location: at(f.grid, target) }));
    }
    const next = f.nextContact;
    if (!r.attachmentEnabled && next && f.after[next.index]!.x === next.point[0] && f.after[next.index]!.y === next.point[1]) {
      clauses.push(action(f.conditionalSwitch ? 'test' : 'enable', { subject: such('SIC'), object: noun('attachment'), tense: 'can',
        purpose: action('preserve', { object: noun('contact', { modifier: 'matching' }) }) }));
    }
    if (r.completedLevel === null && f.remaining > 1) clauses.push(action('allow', { subject: noun('position', { modifier: 'confirmed', plural: true }),
      object: noun('step', { modifier: 'next', of: noun('route', { modifier: 'planned' }) }) }));
  } else if (r.observed === 'unverified_completion') {
    clauses.push(action('remain', { subject: noun('contact', { modifier: 'matching', plural: true }), state: 'unconfirmed' }));
  } else {
    clauses.push(action('verify', { subject: noun('return'), object: noun('position', { modifier: 'projected', plural: true }), negative: true, tense: 'past' }),
      action('require', { subject: noun('return'), object: noun('revision', { of: noun('route') }) }));
  }
  if (r.completedLevel !== null) clauses.push(action('complete', { subject: such('SIC'), object: reference('level', r.completedLevel), tense: 'past' }));
  return sentences(...clauses);
}

const record = (x: unknown): Record<string, unknown> | undefined => x && typeof x === 'object' && !Array.isArray(x) ? x as Record<string, unknown> : undefined;
const integer = (x: unknown): x is number => Number.isSafeInteger(x) && Number(x) >= 0;
const isPiece = (x: unknown): x is MatchingEdgePiece => { const p = record(x); return !!p && integer(p.x) && integer(p.y) && integer(p.ink); };
export function readMatchingEdgesReturn(value: unknown, beforeRef: string, afterRef: string): MatchingEdgesReturnFacts | undefined {
  const r = record(value), f = record(r?.choice), g = record(f?.grid);
  const before = /^(.*):epoch:(\d+):revision:(\d+):frame:[a-f0-9]+$/.exec(beforeRef), after = /^(.*):epoch:(\d+):revision:(\d+):frame:[a-f0-9]+$/.exec(afterRef);
  if (!r || r.schema !== 'sic.matching-edges-return.v1' || r.beforeRef !== beforeRef || r.afterRef !== afterRef
    || !before || !after || before[1] !== after[1] || Number(before[2]) > Number(after[2]) || Number(before[3]) >= Number(after[3])
    || !f || !g || !['slide', 'attach', 'release'].includes(String(f.kind)) || typeof f.attached !== 'boolean'
    || ![g.x, g.y, g.cols, g.rows, g.pitch].every(integer) || !Number(g.cols) || !Number(g.rows) || !Number(g.pitch)
    || !Array.isArray(g.edges) || g.edges.length !== 4 || !g.edges.every(integer)
    || !Array.isArray(f.before) || !Array.isArray(f.after) || f.before.length < 2 || f.before.length !== f.after.length
    || !f.before.every(isPiece) || !f.after.every(isPiece) || f.total !== f.before.length || !integer(f.remaining)
    || f.before.some((p, index) => p.ink !== (f.after as MatchingEdgePiece[])[index]!.ink)
    || [...f.before, ...f.after].some(p => p.x >= Number(g.cols) || p.y >= Number(g.rows))
    || !['matched_positions', 'contradicted', 'unverified_completion'].includes(String(r.observed))
    || !(r.frameIndex === null || integer(r.frameIndex)) || !(r.completedLevel === null || integer(r.completedLevel))) return;
  const candidate = value as MatchingEdgesReturnFacts;
  if (f.nextContact !== undefined) {
    const next = record(f.nextContact);
    if (!next || !integer(next.index) || next.index >= f.before.length || !integer(next.side) || next.side > 3
      || !integer(next.inMoves) || next.inMoves < 1 || next.ink !== f.before[next.index]!.ink
      || !Array.isArray(next.point) || next.point.length !== 2 || !next.point.every(integer)
      || next.point[0]! >= Number(g.cols) || next.point[1]! >= Number(g.rows)
      || g.edges[next.side] !== next.ink || ![next.point[1] === 0, next.point[1] === Number(g.rows)-1,
        next.point[0] === 0, next.point[0] === Number(g.cols)-1][next.side]) return;
  }
  if (r.completedLevel !== null && (r.completedLevel === 0 || r.observed === 'contradicted')
    || r.completedLevel === null && r.observed === 'unverified_completion') return;
  if (r.observed === 'matched_positions') {
    if (!Array.isArray(r.positions) || !r.positions.every(isPiece) || signature(r.positions) !== signature(candidate.choice.after)
      || typeof r.attachmentEnabled !== 'boolean' || r.attachmentEnabled !== f.attached
      || r.contacts !== r.positions.filter(p => matchingEdgeSide(p, candidate.choice.grid) >= 0).length
      || (r.completedLevel !== null && (r.frameIndex === null || r.contacts !== f.total))) return;
    const preserved = r.attachmentEnabled ? candidate.choice.before.filter(p => matchingEdgeSide(p, candidate.choice.grid) >= 0
      && candidate.positions!.some(q => q.x === p.x && q.y === p.y && q.ink === p.ink)).length : null;
    if (r.preservedContacts !== preserved) return;
  }
  return candidate;
}
