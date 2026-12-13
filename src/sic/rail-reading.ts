import type { NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import { sha256Bytes, symbolicDigest } from '../logos-engine/v6-hash.ts';
import { captureChoiceRationale, type CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import { crossedContactDisplay, type OrderedContactDisplay } from './choice-ordered-contact-rationale.ts';
import { crossedReferenceProgress, predictCrossedPiercing, readCrossedPiercing,
  type CrossedPiercingLayout } from './crossed-piercing.ts';
import { colorName } from './contact-discoveries.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { FieldInput, ExplanationPresentation } from './resolution-explanation-migration.ts';

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const stamp = (r: Rows) => symbolicDigest(r).slice(0, 16);
const pixel = ([x,y]: Point) => '(' + (x+1) + ', ' + (y+1) + ')';
const axis = (i: number) => i === 0 ? 'horizontal' : 'vertical';
const reason = 'crossed_rail_connections_changed';
const vectors: readonly Point[] = [[0,-1],[0,1],[-1,0],[1,0]];
type RailProof = { before: Rows; after: Rows; returned: string; command: number; frames: number };

export function captureRails(c: Choice, r: DirectionalReturn, before: Rows, after?: Rows,
  frames?: readonly Rows[]): RailProof | undefined {
  const at = c.capturedAt, g = r.nativeCheck, b = r.publicBoundary;
  if (!at || !c.criterion.startsWith('ordered_contact.') || c.facts.predicted !== true || !r.sessionId
    || !after?.length || !before.length || before.length !== after.length || !frames?.length
    || r.frameCount !== frames.length || !same(frames.at(-1), after) || r.restart || r.gameOver
    || !b || b.fromState !== 'NOT_FINISHED' || b.state !== b.fromState || b.total !== b.completed
    || g?.family !== 'sic_verify_contact_order' || g.matched !== true || g.reason !== reason
    || (g.experimentVerdict && g.experimentVerdict !== 'supported') || !g.observationRef
    || at.level !== r.fromLevel || r.toLevel !== at.level || at.sequence + 1 !== r.sequence
    || c.facts.command !== 'ACTION' + r.command || !vectors[r.command-1] || r.clickPosition) return;
  const prefix = r.sessionId + ':epoch:' + at.level + ':revision:';
  const rev = Number(/:revision:(\d+):frame:/.exec(at.observationRef)?.[1]);
  if (!Number.isSafeInteger(rev) || at.observationRef !== prefix + rev + ':frame:' + stamp(before)
    || g.boardFingerprint !== stamp(after) || g.observationRef !== prefix + (rev+1) + ':frame:' + g.boardFingerprint) return;
  return { before, after, returned: g.observationRef, command: r.command, frames: frames.length };
}

// Progress ticks can mask the target swatches. Use only the captured target
// colours. Require an unambiguous rectangular floor and reread both handles,
// support lengths, rail marks and all cubes independently on both boards.
function layout(rows: Rows, stride: number, supports: OrderedContactDisplay['before']): CrossedPiercingLayout | undefined {
  const mid = stride/2-1;
  if (stride < 4 || stride > 12 || stride%2 || !Number.isInteger(mid)) return;
  const x = supports[0]!.root[0]-mid, y = supports[1]!.root[1]-mid;
  const canvas = rows[y]?.[x], floor = rows[y+stride]?.[x+stride];
  if (canvas === undefined || floor === undefined || floor === canvas) return;
  let width=1, height=1;
  while (rows[y+stride]?.[x+width*stride] === floor) width++;
  while (rows[y+height*stride]?.[x+stride] === floor) height++;
  if (width < 3 || height < 3 || width*height > 144) return;
  for (let i=1; i<=width; i++) for (let j=1; j<=height; j++)
    if (rows[y+j*stride]?.[x+i*stride] !== (i===width || j===height ? canvas : floor)) return;
  const materials = [...new Set(supports.flatMap(s=>s.referenceColors))];
  if (materials.includes(canvas) || materials.includes(floor)) return;
  const shafts = supports.map(s=>({axis:s.axis, select:s.reference!, links:[],
    targets:s.referenceColors.map(ink=>materials.indexOf(ink))}));
  return {origin:[x,y], stride, width, height, floor, materials, obstacles:[], shafts};
}

type Scene = NonNullable<ReturnType<typeof readCrossedPiercing>>;
// The native guard compares to the *start of the ticket*. A handle rim
// can light the same two pixels as a link. Never infer a new route from it.
function marks(b: Scene, a: Scene, active: number) {
  const other = 1-active;
  if (!same(b.layout.shafts[other]!.links,a.layout.shafts[other]!.links)) return;
  const old = b.layout.shafts[active]!.links, now = a.layout.shafts[active]!.links;
  const changed = now.flatMap((lit,i)=>lit===old[i] ? [] : [i]);
  const {origin:[x,y],stride:s} = b.layout, mid=s/2-1;
  const spot = (i: number): Point => active===0 ? [x+mid,y+(i+1)*s-1] : [x+(i+1)*s-1,y+mid];
  if (!changed.length) {
    const line = a.pose.heads[active]!.line;
    const i = [line-1,line].find(n=>now[n]);
    if (i !== undefined) return 'The rail marks stayed the same, including the one at ' + pixel(spot(i)) + '.';
    return;
  }
  const i = changed[0]!;
  if (changed.length!==1 || b.pose.heads[active]!.line===a.pose.heads[active]!.line
    || (now[i] ? a : b).pose.heads[active]!.line!==i) return;
  return now[i] ? 'The handle now covers ' + pixel(spot(i)) + ', so its edge alone cannot confirm a new connection.'
    : 'When the handle moved away, no rail mark remained at ' + pixel(spot(i)) + '.';
}

function describe(c: Choice, p: RailProof, palette: readonly string[]) {
  const d = c.facts.display as OrderedContactDisplay | undefined;
  // claim.active belongs to the ticket, while display and axis are per command.
  const claim = c.facts.crossed as Record<string, unknown> | undefined, i = d?.activeBefore;
  if (!d || (i!==0 && i!==1) || d.activeAfter!==i || claim?.knownSelection!==true || claim.select!==false
    || claim.axis!==i || (c.facts.index===0 && claim.active!==i) || d.selectionPoint!==null || !Array.isArray(d.landings)
    || !Array.isArray(d.before) || !Array.isArray(d.after) || d.before.length!==2 || d.after.length!==2) return;
  const valid = (pt: Point|null) => Array.isArray(pt) && pt.length===2 && pt.every(Number.isSafeInteger)
    && p.before[pt[1]]?.[pt[0]]!==undefined;
  if (![...d.before,...d.after].every((s,n)=>s && s.axis===n%2 && valid(s.root) && valid(s.tip) && valid(s.reference)
    && Array.isArray(s.referenceColors) && s.referenceColors.length && s.referenceColors.every((ink:number)=>!!palette[ink]))) return;
  const start=d.before[i]!, end=d.after[i]!;
  const stride=Math.abs(start.tip[0]-end.tip[0])+Math.abs(start.tip[1]-end.tip[1]);
  const base=layout(p.before,stride,d.before);
  if (!base || !same(base,layout(p.after,stride,d.before))) return;
  const b=readCrossedPiercing(p.before,stride,base), a=readCrossedPiercing(p.after,stride,base);
  const v=vectors[p.command-1];
  if (!a || !b || !v || !same(a.tints,b.tints) || !same(predictCrossedPiercing(b.layout,b.pose,i,v),a.pose)) return;
  const measured=crossedContactDisplay(b.layout,b.pose,a.pose,i,i,null,null,[],[]);
  const before=crossedReferenceProgress(b.layout,b.pose), now=crossedReferenceProgress(a.layout,a.pose);
  const slide=!same(start.root,end.root), rail=marks(b,a,i);
  if (!rail || slide!==(d.crossesLink===true) || !same(measured.before,d.before) || !same(measured.after,d.after)
    || !same(measured.landings,d.landings) || !same(before,claim.progressBefore) || !same(now,claim.progressAfter)) return;
  const words=['The '+axis(i)+' support '+(slide?'slid from '+pixel(start.root)+' to '+pixel(end.root)
    :'stayed anchored at '+pixel(end.root))+'. Its tip moved from '+pixel(start.tip)+' to '+pixel(end.tip)+'.',rail];
  const moved=measured.landings.map(l=>colorName(l.ink!,palette)+(measured.landings.length===1?' cube landed at ':' at ')+pixel(l.point));
  const held=a.pose.cubes.length-moved.length;
  const list = moved.length<3 ? moved.join(' and ') : moved.slice(0,-1).join(', ')+', and '+moved.at(-1);
  if (!moved.length) words.push('As predicted, all the cubes and the '+axis(1-i)+' support stayed in place.');
  else {
    words.push(moved.length===1 ? 'As predicted, the '+list+'.'
      : 'The cubes landed as predicted — '+list+'.');
    words.push('The '+axis(1-i)+' support'+(held?' and '+(held===1?'the remaining cube':'the other '+held+' cubes'):'')+' stayed in place.');
  }
  for (const k of [i,1-i]) {
    const {matched:n,total}=now[k]!, old=before[k]!.matched;
    if (k!==i && n===old) continue;
    const order=d.after[k]!.referenceColors.map((ink:number)=>colorName(ink,palette)).join(' then ');
    const subject='From the '+axis(k)+' base, ';
    if (n===0) words.push('The '+axis(k)+' support '+(old?'lost':'still lacks')+' the required first cube ('+
      colorName(d.after[k]!.referenceColors[0]!,palette)+').');
    else words.push(subject+(n===total?'the full sequence matches':n===1?'only the first cube matches':'the first '+n+' cubes match')
      +' the target order ('+order+').');
  }
  return words.join(' ');
}

export function railCandidate(input: FieldInput, proof: RailProof, prior: ExplanationPresentation) {
  const {choice:c,field,knownEvidence:refs,palette,legacy}=input;
  if (field!=='result' || input.criteria || prior.status!=='prewritten' || !legacy || !palette || !c?.capturedAt
    || !c.criterion.startsWith('ordered_contact.') || c.facts.predicted!==true || c.facts.command!=='ACTION'+proof.command
    || !captureChoiceRationale(c,c.capturedAt,c.continuation) || !refs?.has(c.capturedAt.observationRef)
    || !c.evidence.every(e=>refs.has(e)) || input.returnedRef!==proof.returned || !refs.has(proof.returned)) return;
  const ref=c.capturedAt.observationRef, session=ref.split(':epoch:')[0]!;
  const rev=Number(/:revision:(\d+):frame:/.exec(ref)?.[1]);
  const prefix=session+':epoch:'+c.capturedAt.level+':revision:';
  if (!session || !Number.isSafeInteger(rev) || ref!==prefix+rev+':frame:'+stamp(proof.before)
    || proof.returned!==prefix+(rev+1)+':frame:'+stamp(proof.after)) return;
  const text=describe(c,proof,palette);
  if (!text || text===legacy || text===prior.text) return;
  const signed=JSON.stringify(['rails.v1',field,c,legacy,prior.status,prior.text,proof.command,reason,
    proof.returned,proof.frames,text],(_,v:unknown)=>typeof v==='string' && v.startsWith(session+':epoch:') ? v.slice(session.length) : v);
  return {text,digest:sha256Bytes(new TextEncoder().encode(signed))};
}
