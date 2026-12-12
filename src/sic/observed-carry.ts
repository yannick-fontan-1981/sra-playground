import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox as Box, NativeRows, NativePoint } from '../logos-engine/v6-native-types.ts';
import { near } from '../logos-engine/v6-object-binding-geometry.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { CarryChoiceFacts } from './choice-navigation-rationales.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, input, noun, pair, reference, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';

type Boards = { readonly before: NativeRows; readonly after: NativeRows; readonly frames?: readonly NativeRows[] };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const hash = (rows: NativeRows) => sha256Bytes(new TextEncoder().encode(JSON.stringify(rows))).slice(0, 16);
const one = <T>(items: readonly T[]) => items.length === 1 ? items[0] : undefined;
const inBounds = (box: Box | null | undefined, rows: NativeRows): box is Box => Array.isArray(box) && box.length === 4 &&
  box.every(v => Number.isSafeInteger(v) && v >= 0) && box[0] <= box[2] && box[1] <= box[3] &&
  box[3] < rows.length && box[2] < (rows[0]?.length ?? 0);
const distance = (a: Box, b: Box) =>
  (Math.abs(a[0] + a[2] - b[0] - b[2]) + Math.abs(a[1] + a[3] - b[1] - b[3])) / 2;
const at = ([x,y]: Box) => site(x, y, 'pixel'); // Same corner as the single-pair Check.
const shifted = (subject: Term, dx: number, dy: number) => action('move', {subject, tense:'past',
  object: count('pixel', Math.abs(dx) + Math.abs(dy)), manner: dx ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up'});
const stopped = (subject: Term) => action('stay', {subject, tense:'past', manner:'in place'});

// The four sides of the target can join the moving object into a single
// component. Subtract only the verified rim, never the whole target box.
function rim([l,t,r,b]: Box, rows: NativeRows, ink: number) {
  if (r-l < 2 || b-t < 2) return false;
  for(let x=l+1;x<r;x++) if(rows[t]![x]!==ink || rows[b]![x]!==ink)return false;
  for(let y=t+1;y<b;y++) if(rows[y]![l]!==ink || rows[y]![r]!==ink)return false;
  return true;
}
function outsideRim([l,t,r,b]: Box, rows: NativeRows, ink: number) {
  const points: NativePoint[]=[];
  rows.forEach((row,y)=>row.forEach((v,x)=>{
    if(v===ink && !((x===l||x===r)&&y>t&&y<b || (y===t||y===b)&&x>l&&x<r))points.push([x,y]);
  }));
  return points;
}

/** Only the role boxes of an already captured, single-pair choice establish
 * identity. A translated pattern elsewhere on the board is insufficient. */
export function observedCarry(choice: CapturedChoiceRationale, r: DirectionalReturn, boards: Boards, won=false): Clause | undefined {
  const c=r.nativeCheck, source=choice.capturedAt, {before,after,frames}=boards;
  if(!choice.criterion.startsWith('carry.') || choice.invalid || choice.continuation?.matched===false ||
    !c || c.family!=='sic_carry_to_frame' || c.matched===false || !r.sessionId || r.restart || r.gameOver || r.clickPosition ||
    r.decision && r.decision.family!==c.family || source.sequence+1!==r.sequence || source.level!==r.fromLevel ||
    !choice.evidence.includes(source.observationRef) || !c.observationRef || !c.boardFingerprint ||
    !before.length || !before[0]?.length || before.some(row=>row.length!==before[0]!.length) ||
    !won && (r.fromLevel!==r.toLevel || !['observe_completed_motion_or_transport_interaction','approach_translation_confirmed'].includes(c.reason??'')) ||
    won && (c.reason!=='official_boundary' || c.matched!==true))return;
  const revision=Number(/:revision:(\d+):frame:/.exec(source.observationRef)?.[1]);
  const ref=(level:number,n:number)=>r.sessionId+':epoch:'+level+':revision:'+n+':frame:';
  if(!Number.isSafeInteger(revision) || source.observationRef!==ref(r.fromLevel,revision)+hash(before) ||
    c.boardFingerprint!==hash(after) || c.observationRef!==ref(r.toLevel,revision+1)+c.boardFingerprint)return;
  const f=choice.facts as unknown as CarryChoiceFacts;
  const {actor,object,frame,held,phase,movedTogether,command}=f;
  if(f.guarded || !inBounds(actor,before) || !inBounds(object,before) || !inBounds(frame,before) ||
    typeof movedTogether!=='boolean' || command!=='ACTION'+r.command ||
    (held===null ? movedTogether : !inBounds(held,before) || f.interaction!=='ACTION5' || !near(actor,held)))return;
  const initial=geometricComponents(before);
  const body=one(initial.filter(p=>same(p.bbox,actor))), load=one(initial.filter(p=>same(p.bbox,held??object)));
  if(!body || !load || body.color===load.color || !one(initial.filter(p=>p.color===body.color)) ||
    !rim(frame,before,load.color))return;
  const ink=load.color, piece=noun('piece',{ink:body.color}), cargo=noun('object',{ink}), target=noun('frame',{ink});
  const compatible=(rows:NativeRows)=>rows.length===before.length && rows.every(row=>row.length===before[0]!.length) && rim(frame,rows,ink);
  const previous=outsideRim(frame,before,ink);
  if(!previous.length || previous.some(([x,y])=>x<load.bbox[0] || x>load.bbox[2] || y<load.bbox[1] || y>load.bbox[3]))return;
  if(won){
    if(choice.criterion!=='carry.test_delivery_after_transport'||phase!=='test_delivery_at_frame'||command!==f.interaction||
      !held || !movedTogether || !near(held,frame) || !frames?.length || frames.length!==r.frameCount || !same(frames.at(-1),after))return;
    const [l,t,right,bottom]=frame;
    // A settled next level cannot witness release. Look for a newly enclosed
    // pattern in the animation, compatible with the visible held shape.
    for(const [i,rows] of frames.slice(0,-1).entries()){
      if(!compatible(rows))continue;
      const inside=one(geometricComponents(rows).filter(p=>p.color===ink && p.bbox[0]>l && p.bbox[2]<right && p.bbox[1]>t && p.bbox[3]<bottom));
      if(!inside || inside.area<previous.length || !previous.every(([x,y])=>rows[y]![x]!==ink))continue;
      const [x,y]=inside.bbox;
      const [u,v]=previous[0]!;
      const destination=new Set(inside.mask.map(([dx,dy])=>dx+','+dy));
      // The joined component's upper left corner may belong to the rim.
      // Match the visible source to the enclosed shape, not to that corner.
      const match=one(inside.mask.filter(([a,b])=>
        previous.every(([px,py])=>destination.has((a+px-u)+','+(b+py-v))) &&
        inside.mask.every(([dx,dy])=>before[v+dy-b]?.[u+dx-a]===ink)));
      if(!match || !inside.mask.some(([dx,dy])=>before[y+dy]![x+dx]!==ink))continue;
      return sentences(action('show',{subject:reference('frame',i+1),content:action('appear',{subject:noun('pattern',{ink}),
        destination:{preposition:'in',term:noun('frame',{modifier:'matching',location:at(frame)})},tense:'past'})}),
        action('complete',{subject:such('SIC'),object:reference('level',r.fromLevel),tense:'past'}));
    }
    return;
  }
  if(!compatible(after))return;
  const final=geometricComponents(after);
  const moved=one(final.filter(p=>p.color===body.color));
  if(!moved || !same(moved.mask,body.mask) || previous.length!==load.area)return;
  const dx=moved.bbox[0]-actor[0], dy=moved.bbox[1]-actor[1];
  const now=outsideRim(frame,after,ink);
  if(!now.length || dx && dy)return;
  if(phase==='test_transport_interaction' && choice.criterion==='carry.test_reachable_pickup' && command==='ACTION5' &&
    !held && !dx && !dy && near(actor,object)){
    const next=one(final.filter(p=>p.color===ink && p.area===now.length && near(p.bbox,actor)));
    if(!next || same(next.bbox,object) || !previous.some(([x,y])=>after[y]![x]!==ink) ||
      !now.every(([u,v])=>u>=next.bbox[0] && u<=next.bbox[2] && v>=next.bbox[1] && v<=next.bbox[3]))return;
    // The old object can be partly hidden by the piece. All revealed
    // pixels must fit a unique translation of that partly occluded shape.
    const [x,y]=previous[0]!;
    const match=one(now.map(([u,v])=>[u-x,v-y] as const).filter(([sx,sy])=>
      previous.every(([u,v])=>after[v+sy]?.[u+sx]===ink) &&
      now.every(([u,v])=>[ink,body.color].includes(before[v-sy]?.[u-sx]??-1))));
    if(!match)return;
    return sentences(relate('while',action('appear',{subject:noun('object',{ink,article:'a',location:at(next.bbox)}),tense:'past',
      destination:{preposition:'beside',term:piece}}),stopped(noun('piece'))),
      action('test',{subject:noun('move',{modifier:'next'}),tense:'can',object:noun('attachment')}));
  }
  if(!/^ACTION[1-4]$/.test(command) || !['measure_transport_control','approach_matching_object','carry_toward_frame'].includes(phase))return;
  if(!held){
    if(!dx && !dy || distance(actor,object)<=distance(moved.bbox,object) ||
      !previous.every(([x,y])=>after[y]![x]===ink || after[y]![x]===body.color) ||
      !now.every(([x,y])=>before[y]![x]===ink))return;
    const movement=shifted(piece,dx,dy);
    if(!same(previous,now))return near(moved.bbox,object) ? sentences(movement,
      action('reach',{subject:such('it'),object:cargo,tense:'past'})) : undefined;
    return sentences(relate('while',movement,stopped(cargo)),
      action('reduce',{subject:input(r.command),object:noun('gap'),tense:'past',
        destination:{preposition:'to',term:count('pixel',distance(moved.bbox,object))}}));
  }
  if(!dx && !dy){
    if(!same(before,after) || r.frameCount!==1 || frames?.some(rows=>!same(rows,before)))return;
    const still=action('stay',{subject:pair(piece,cargo),tense:'past',manner:'in place',destination:{preposition:'after',term:input(r.command)}});
    return movedTogether ? sentences(still,action('reduce',{subject:input(r.command),object:noun('gap'),tense:'past',negative:true}))
      : relate('so',still,action('remain',{subject:noun('attachment'),state:'unconfirmed'}),'comma');
  }
  if(same(previous,now))return relate('while',shifted(piece,dx,dy),stopped(cargo));
  // The actor may cross a gap and the object may switch sides. Require
  // exactly one translation explaining all visible pixels plus any rim overlap.
  const [x,y]=now[0]!;
  const visible=new Set(previous.map(([u,v])=>u+','+v));
  const shift=one(previous.map(([u,v])=>[x-u,y-v] as const).filter(([sx,sy])=>
    Math.sign(sx)===Math.sign(dx) && Math.sign(sy)===Math.sign(dy) &&
    previous.every(([u,v])=>after[v+sy]?.[u+sx]===ink) &&
    now.every(([u,v])=>visible.has((u-sx)+','+(v-sy)))));
  if(!shift)return;
  const [sx,sy]=shift, end:Box=[held[0]+sx,held[1]+sy,held[2]+sx,held[3]+sy];
  if(!near(moved.bbox,end))return;
  if(dx===sx && dy===sy)return shifted(pair(piece,cargo),dx,dy);
  if(movedTogether && !near(held,frame) && near(end,frame))return sentences(shifted(piece,dx,dy),
    {...shifted(cargo,sx,sy),destination:{preposition:'to',term:target}});
}
