import { measureCoupledPairs } from '../logos-engine/v6-coupled-pair-observation.ts';
import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import type { NativeBox as Box, NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import { supportParts } from '../logos-engine/v6-support-measurements.ts';
import { operandCompositionChoice } from './choice-composition-rationales.ts';
import { coupledClarityRationale, type CoupledClarityFacts } from './choice-coupled-clarity.ts';
import { gravityClarityRationale, type GravityClarityFacts } from './choice-gravity-clarity.ts';
import type { CapturedChoiceRationale as Choice, ChoiceRationale } from './choice-rationale.ts';
import { colorName } from './contact-discoveries.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { OperandPlan } from './operand-composition.ts';
import { readPreparedReturn } from './prepared-return.ts';
import { publicActionLabels } from './public-command-label.ts';
import { action, check, color, count, input, noun, sentences, site, termList, type Clause } from './reasoning-english.ts';
import type { ReadOffer } from './witnessed-preview-transfer.ts';

type Boards = {before:Rows; after:Rows; frames?:readonly Rows[]};
type Evidence = {before:Rows; after:Rows; frames:readonly Rows[]};
type Guard = NonNullable<DirectionalReturn['nativeCheck']>;
type Palette = readonly string[];
type Reading = {
  command:number; click?:Point;
  reason:(palette:Palette)=>string|undefined;
  expectation:(palette:Palette)=>string|undefined;
  observe:(guard:Guard, boards:Evidence)=>Clause|undefined;
  render:(clause:Clause,palette:Palette)=>string|undefined;
};
const same = (a:unknown,b:unknown) => JSON.stringify(a)===JSON.stringify(b);
const natural = (n:unknown):n is number => Number.isSafeInteger(n) && Number(n)>=0;
const point = (p:unknown):p is Point => Array.isArray(p) && p.length===2 && p.every(natural);
const box = (p:unknown):p is Box => Array.isArray(p) && p.length===4 && p.every(natural) && p[0]!<=p[2]! && p[1]!<=p[3]!;
const ref = (s:string) => /^(.+):epoch:(\d+):revision:(\d+):frame:([a-f0-9]{16})$/.exec(s);
const hash = (rows:Rows) => sha256Bytes(new TextEncoder().encode(JSON.stringify(rows))).slice(0,16);
const xy = ([x,y]:Point) => `(${x+1}, ${y+1})`;
const pixel = ([x,y]:Point) => site(x+1,y+1,'pixel');
const cell = ([x,y]:Point) => `row ${y+1}, column ${x+1}`;
const source = (c:Choice, r:ChoiceRationale|undefined) => r && c.criterion===r.criterion
  && same(c.clause,r.clause) && same(c.expected,r.expected) && same(c.goal,r.goal);
const patch = (rows:Rows,[x,y,u,v]:Box) => x>=0 && y>=0 && v<rows.length && u<rows[0]!.length
  ? rows.slice(y,v+1).map(row=>row.slice(x,u+1)) : undefined;

// An inversion command can be useful while the piece is already resting against
// the next support. Compare the piece AND its support after the camera scroll.
function reversal(c:Choice):Reading|undefined {
  const f=c.facts as unknown as GravityClarityFacts, s=f.sites;
  const b=f.scene as {origin:Point; width:number; pitch:number; at:number; tiles:string[]; actor:Box; inverterInk:number};
  if (!s || !b || f.edit!=='invert' || f.unknownEdit || f.frontier || f.direction!==1 || s.previousDirection!==-1
    || !natural(f.at) || f.at!==f.landing || b.at!==f.at || !natural(b.width) || !b.width || !natural(b.pitch) || !b.pitch
    || !point(b.origin) || !box(b.actor) || !Array.isArray(b.tiles) || !natural(b.inverterInk)
    || !s.supportPresentBefore || !point(s.support) || !point(s.landing) || !point(s.selected)
    || !same(s.newSupports,[]) || !Array.isArray(f.inversionEvidence) || !f.inversionEvidence.length || !f.inversionEvidence.every(v=>v!==c.capturedAt.observationRef && c.evidence.includes(v))) return;
  const [x,y]=s.landing, [u,v]=s.selected;
  if (x>=b.width || u>=b.width || y*b.width+x!==f.at || !same(s.support,[x,y+1]) || v>=y
    || b.tiles[v*b.width+u]!=='inverter' || !['wall','propagating','removable','ceiling_solid'].includes(b.tiles[f.at+b.width]!)
    || !source(c,gravityClarityRationale(f,c.evidence))) return;
  const click:Point=[b.origin[0]+b.pitch*u,b.origin[1]+b.pitch*v];
  const finding=(shift:number)=>sentences(
    action('shift',{subject:noun('view'),object:count('row',shift),manner:'down',tense:'past'}),
    action('stay',{subject:noun('piece'),location:site(x+1,y-shift+1),tense:'past',
      destination:{preposition:'with',term:noun('support',{location:site(x+1,y-shift+2)})}}),
    action('remain',{subject:noun('inversion'),state:'unconfirmed',tense:'past'}));
  return {command:6,click,
    reason:()=>`The route now calls for a downward fall. SIC clicks the tile at ${cell(s.selected)} because a similar tile reversed the fall earlier. The support at ${cell(s.support!)} may keep the piece in place.`,
    expectation:()=>`Watch the piece at ${cell(s.landing!)} and the support just below it. Do they stay together as the view changes? If the clicked tile at ${cell(s.selected)} stays in view, does it open?`,
    observe(g,{before,after}) {
      const a=g.observationFacts;
      if (g.family!=='sic_protect_gravity_route' || g.matched!==true || g.reason!=='blocking_tile_removed_in_gravity_path'
        || a?.schema!=='sic.aligned-fall.v1' || a.beforeRef!==c.capturedAt.observationRef || a.afterRef!==g.observationRef
        || a.start!==f.at || a.selected!==v*b.width+u || a.width!==b.width || a.landing!==y
        || !natural(a.shift) || a.shift<=v || a.shift>y || a.end!==f.at-a.shift*b.width
        || a.cleared!==false || a.opened!==false || a.inverted!==false || a.spreadInstead!==false
        || a.solidified!==false || !same(a.supports,[]) || before[click[1]]?.[click[0]]!==b.inverterInk) return;
      const cx=b.origin[0]+x*b.pitch, cy=b.origin[1]+y*b.pitch, radius=Math.floor((b.pitch-1)/2);
      const [l,t,r,d]=b.actor;
      if (radius<1 || l<cx-radius || r>cx+radius || t<cy-radius || d>cy+radius) return;
      const sample=(rows:Rows,start:number)=>patch(rows,[cx-radius,start,cx+radius,start+b.pitch+2*radius]);
      const top=cy-radius, pattern=sample(before,top);
      if (!pattern || new Set(pattern.flat()).size<2) return;
      const matches=after.flatMap((_,i)=>same(pattern,sample(after,i))?[i]:[]);
      if (matches.length===1 && Math.abs(matches[0]!-top+a.shift*b.pitch)<b.pitch/2) return finding(a.shift);
    },
    render(clause) {
      const first=clause.kind==='sentences' && clause.clauses[0];
      if (!first || first.kind!=='action' || first.object?.kind!=='count') return;
      const n=first.object.count;
      if (natural(n) && n>v && n<=y && same(clause,finding(n)))
        return `The view shifted down ${n} ${n===1?'row':'rows'}. The piece is now at ${cell([x,y-n])}, still on the same support. The clicked tile scrolled out of view, so the reversal still needs a movement test.`;
    }
  };
}

// A failed correspondence is informative. Do not assign a displacement by
// selecting the two closest squares when the returned group has grown.
function ambiguousPair(c:Choice):Reading|undefined {
  const f=c.facts as unknown as CoupledClarityFacts, s=f.sites;
  const order=['ACTION1','ACTION2','ACTION3','ACTION4'], i=order.indexOf(f.input);
  if (f.kind!=='probe' || i<1 || f.route || f.projected || f.field || s?.unit!=='pixel' || s.projected || s.meeting
    || !s.matchingAppearance || !Array.isArray(s.pieces) || s.pieces.length!==2 || !s.pieces.every(point)
    || !same(f.untested,order.slice(i)) || !Array.isArray(f.samples) || f.samples.length!==i
    || !f.samples.every((v,k)=>v?.input===order[k] && same(v.first,[0,0]) && same(v.second,[0,0]))
    || !Array.isArray(f.previous) || f.previous.length!==2 || !f.previous.every(box)) return;
  // The native pair observer stores inclusive row/column bounds.
  const [a,b]=s.pieces, size=f.previous[0]![2]-a[1]+1;
  if (size<2 || size>16 || a[1]!==b[1] || a[0]+size>=b[0] || f.gapBefore!==b[0]-a[0]
    || !same(f.previous,s.pieces.map(([x,y])=>[y,x,y+size-1,x+size-1]))
    || !source(c,coupledClarityRationale(f,c.evidence))) return;
  const last=publicActionLabels[order[i-1]!]!, command=publicActionLabels[f.input]!;
  const finding=(points:Point[])=>sentences(
    action('appear',{subject:count('square',points.length,undefined,'matching'),location:termList(...points.map(pixel)),tense:'past'}),
    action('remain',{subject:noun('displacement'),state:'unclear',tense:'past'}));
  return {command:i+1,
    reason:()=>`${last} left both matching squares in place. ${command} comes next in the test order. SIC needs to know how each square responds before planning how to bring them together.`,
    expectation:()=>`Start at the top left corners of the ${size}×${size} squares at pixels ${xy(a)} and ${xy(b)}. After ${command}, can you still identify both? Compare how far and in which direction each moved, if at all.`,
    observe(g,{before,after}) {
      if (g.family!=='sic_verify_coupled_route' || g.reason!=='compare_both_piece_returns' || g.matched!==null) return;
      const previous=measureCoupledPairs(before).find(pair=>same(pair.boxes,f.previous));
      if (!previous) return;
      const points=supportParts(after).filter(part=>part.value===previous.value && part.area===size*size
        && part.bbox.width===size && part.bbox.height===size).map(({bbox}):Point=>[bbox.left,bbox.top]);
      if (points.length===3) return finding(points);
    },
    render(clause) {
      const first=clause.kind==='sentences' && clause.clauses[0];
      if (!first || first.kind!=='action' || first.location?.kind!=='list' || first.location.items.length!==3) return;
      const points=first.location.items.flatMap((p):Point[]=>p.kind==='site'?[[p.column-1,p.row-1]]:[]);
      if (points.every(point) && new Set(points.map(String)).size===3 && same(clause,finding(points)))
        return `After ${command}, three ${size}×${size} squares match the original pair, at pixels ${xy(points[0]!)}, ${xy(points[1]!)} and ${xy(points[2]!)}. SIC cannot tell which two to track, so it cannot use this test to predict their motion.`;
    }
  };
}

// In a click transfer, the mark is the target of each click. The coordinates
// can change between episodes and are stored as doubled centers in the offer.
function markedClick(c:Choice):Reading|undefined {
  const f=c.facts, p=f.preview as Pick<ReadOffer,'from'|'indicated'|'command'|'basis'|'peers'|'witness'>, w=p?.witness;
  if (!w || f.phase!=='witnessedPreview' || f.rule!=='subject_reaches_visible_indicator' || f.offset!==0
    || f.a!==p.command || f.b!==p.command || p.basis!=='observed_in_previous_level' || !same(p.peers,[]) || !same(w.peers,[])
    || ![p.from,p.indicated,w.from,w.indicated,w.arrived].every(v=>point(v) && v.every(n=>n%2===0))
    || !box(w.fromBox) || !box(w.arrivedBox) || !w.subjectForm || !w.indicatorForm || w.indicatorChanged!==true
    || !same(w.arrived,w.indicated) || same(p.from,p.indicated) || same(w.from,w.indicated)
    || !natural(w.epoch) || w.epoch<1 || w.epoch>=c.capturedAt.level || !c.evidence.includes(w.before)
    || !c.evidence.includes(w.after)) return;
  const old=ref(w.before), end=ref(w.after), now=ref(c.capturedAt.observationRef);
  if (!old || !end || !now || Number(old[2])!==w.epoch || old[2]!==end[2] || old[4]===end[4]
    || Number(end[3])!==Number(old[3])+1 || Number(end[3])>=Number(now[3])) return;
  const half=([x,y]:Point):Point=>[x/2,y/2], name=([x,y]:Point)=>`ACTION6:${x},${y}`;
  const click=half(p.indicated), from=half(p.from), previous=half(w.indicated);
  const dx=w.fromBox[2]-w.fromBox[0], dy=w.fromBox[3]-w.fromBox[1];
  const bounds=([x,y]:Point):Box=>[x-dx/2,y-dy/2,x+dx/2,y+dy/2];
  const dst=pixel(click);
  const separate=(a:Point,b:Point)=>Math.abs(a[0]-b[0])>dx || Math.abs(a[1]-b[1])>dy;
  if (!separate(from,click) || !separate(half(w.from),previous) || !dx || !dy || dx%2 || dy%2 || !same(bounds(half(w.from)),w.fromBox) || !same(bounds(previous),w.arrivedBox)
    || p.command!==name(click) || w.command!==name(previous) || !box(bounds(from)) || !box(bounds(click))
    || !same(c.expected,check(action('cover',{subject:noun('piece',{location:pixel(from)}),object:dst})))
    || !same(c.goal,check(action('reach',{subject:noun('piece'),object:dst})))
    || !same(c.clause,sentences(
      action('predict',{subject:noun('indicator',{modifier:'matching'}),object:noun('arrival',{article:'a'}),tense:'past',
        destination:{preposition:'in',term:noun('level',{article:'a',modifier:'earlier'})}}),
      action('mark',{subject:noun('indicator',{modifier:'current'}),object:dst}),
      action('test',{subject:input(6,click),object:noun('rule',{modifier:'observed'}),
        destination:{preposition:'at',term:noun('arrangement',{modifier:'current'})},tense:'can'})))) return;
  const finding=sentences(
    action('move',{subject:noun('piece',{location:pixel(from)}),destination:{preposition:'to',term:dst},tense:'past'}),
    action('appear',{subject:noun('mark'),location:pixel(from),tense:'past'}));
  return {command:6,click,
    reason:()=>`In level ${w.epoch}, clicking the mark at pixel ${xy(previous)} brought a piece onto it. SIC clicks the matching mark at ${xy(click)} to test whether it still predicts where the piece will land.`,
    expectation:()=>`Watch the piece centered at pixel ${xy(from)}. Does it leave that spot and cover the mark at ${xy(click)} when the board settles?`,
    observe(g,{before,after}) {
      if (g.family!=='sic_test_prepared_effects' || g.reason!=='measure_prepared_return'
        || g.matched!==null || g.experimentVerdict!=='supported' || !g.observationRef) return;
      const e=readPreparedReturn(g.observationFacts,c.capturedAt.observationRef,g.observationRef);
      if (e?.schema!=='sic.preview-return.v1' || e.status!=='realized' || e.peers!==0
        || !same(e.from,p.from) || !same(e.indicated,p.indicated) || !same(e.actual,p.indicated)) return;
      const piece=patch(before,bounds(from)), mark=patch(before,bounds(click));
      if (piece && mark && !same(piece,mark) && same(piece,patch(after,bounds(click))) && same(mark,patch(after,bounds(from)))) return finding;
    },
    render:clause=>same(clause,finding)
      ? `The piece from ${xy(from)} now covers ${xy(click)}, and the mark is visible at the old position. The mark correctly predicted the landing in this layout too.` : undefined
  };
}

// Direct click on a single remaining candidate with two previously verified
// examples below it. A positive correspondence score uses a different ranking.
function strips(c:Choice):Reading|undefined {
  const o=c.facts.operand as OperandPlan;
  if (!o || !o.role || o.index!==0 || o.actor || o.correspondence!==0 || o.steps?.length!==1 || o.steps[0]?.at
    || !box(o.target) || !Array.isArray(o.kept) || o.kept.length!==2 || !o.kept.every(box)
    || !Array.isArray(o.keptRefs) || o.keptRefs.length!==o.kept.length
    || !o.keptRefs.every(pair=>Array.isArray(pair) && pair.length===2 && pair.every(v=>c.evidence.includes(v))
      && Number(ref(pair[0]!)?.[3])<Number(ref(pair[1]!)?.[3]))
    || !same(o.sourceRefs,[...new Set(o.keptRefs.flat())]) || !o.steps[0]) return;
  const [x,y,u,v]=o.target, click:Point=[x,(y+v)/2], h=v-y+1, lower=o.kept[0]![1];
  const [left,right]=o.kept.map(b=>b[0]).sort((a,b)=>a-b);
  if (x!==u || h<3 || !point(click) || lower<=v || left===right || (x!==left && x!==right)
    || !o.kept.every(([a,b,d,e])=>a===d && b===lower && e-b===v-y)
    || o.steps[0].input!==`ACTION6:${x},${click[1]}` || !source(c,operandCompositionChoice(o,c.evidence))) return;
  const uniform=(s:string)=>{
    if (typeof s!=='string' || !/^\d+(?:\/\d+)*$/.test(s)) return;
    const inks=s.split('/').map(Number);
    if (inks.length===h && inks.every(n=>n===inks[0] && natural(n))) return inks[0];
  };
  const from=uniform(o.before), to=uniform(o.after);
  if (from===undefined || to===undefined || from===to) return;
  const places=`columns ${left!+1} and ${right!+1}`, target=`column ${x+1} (rows ${y+1}–${v+1})`;
  const colored=(palette:Palette)=>{
    if (![from,to].every(i=>/^#[\da-f]{6}$/i.test(palette[i]??''))) return;
    const a=colorName(from,palette), b=colorName(to,palette);
    if (a!==b) return {a,b};
  };
  const finding=sentences(action('change',{subject:count('pixel',h),location:pixel([x,y]),origin:color(from),
      destination:{preposition:'to',term:color(to)},tense:'past'}),
    action('remain',{subject:noun('site',{plural:true,location:termList(...o.kept.map(([a,b])=>pixel([a,b])))}),
      state:'unchanged',tense:'past'}));
  return {command:6,click,
    reason(palette) {
      const inks=colored(palette);
      if (inks) return `The two lower strips are already ${inks.b}. The ${inks.a} strip in column ${x+1} matches their earlier pattern. SIC clicks its center at ${xy(click)} to repeat the change while keeping both lower strips intact.`;
    },
    expectation(palette) {
      const inks=colored(palette);
      if (inks) return `Do all ${h} ${inks.a} pixels in ${target} turn ${inks.b}? Check that the lower strips in ${places} (rows ${lower+1}–${lower+h}) stay ${inks.b}.`;
    },
    observe(g,{before,frames}) {
      const has=(rows:Rows,b:Box,ink:number)=>patch(rows,b)?.every(row=>row[0]===ink);
      if (g.family==='sic_test_observed_compositions' && g.matched===true && g.reason==='operand_and_preserved_sites_confirmed'
        && has(before,o.target,from) && frames.every(r=>has(r,o.target,to))
        && [before,...frames].every(r=>o.kept.every(b=>has(r,b,to)))) return finding;
    },
    render(clause,palette) {
      const inks=colored(palette);
      if (inks && same(clause,finding)) return `The strip in ${target} turned ${inks.b}. The lower strips in ${places} stayed ${inks.b} throughout, so all three now match.`;
    }
  };
}

function reading(c:Choice) {
  const make=c.criterion==='gravity_clarity.invert.local'?reversal:
    c.criterion==='coupled_clarity.measure_direction'?ambiguousPair:
    c.criterion==='prepared.recheck_witnessed_preview'?markedClick:
    c.criterion==='composition.reuse_operand_at_new_site'?strips:undefined;
  if (!make || c.invalid || !c.facts || c.continuation || c.capturedAt?.stepIndex!==0
    || !Array.isArray(c.evidence) || !c.evidence.includes(c.capturedAt.observationRef)) return;
  const here=ref(c.capturedAt.observationRef);
  if (!here || Number(here[2])!==c.capturedAt.level || !c.evidence.every(v=>{
    const source=ref(v);
    return source && source[1]===here[1] && Number(source[2])<=Number(here[2])
      && (v===c.capturedAt.observationRef || Number(source[3])<Number(here[3]));
  })) return;
  return make(c);
}

export function isolatedReading(c:Choice, field:'reason'|'expectation', palette:Palette=[]):string|undefined {
  if (field==='reason' || field==='expectation') return reading(c)?.[field](palette);
}

export function isolatedReturn(c:Choice, r:DirectionalReturn, b:Boards):Clause|undefined {
  const plan=reading(c), g=r.nativeCheck;
  if (!plan || !g?.observationRef || r.sequence!==c.capturedAt.sequence+1 || r.fromLevel!==c.capturedAt.level
    || r.toLevel!==r.fromLevel || r.gameOver || r.restart || r.command!==plan.command || !same(plan.click,r.clickPosition)
    || g.matched===false || (g.experimentVerdict && g.experimentVerdict!=='supported')
    || !b.frames?.length || r.frameCount!==b.frames.length || !same(b.frames.at(-1),b.after)) return;
  const before=ref(c.capturedAt.observationRef)!, after=ref(g.observationRef), width=b.before?.[0]?.length;
  if (!after || before[1]!==r.sessionId || after[1]!==r.sessionId || before[2]!==after[2]
    || Number(after[3])!==Number(before[3])+1 || !width || [b.before,...b.frames].some(rows=>
      !Array.isArray(rows) || rows.length!==b.before.length || rows.some(row=>!Array.isArray(row) || row.length!==width || !row.every(natural)))
    || before[4]!==hash(b.before) || after[4]!==hash(b.after) || g.boardFingerprint!==after[4]) return;
  return plan.observe(g,{before:b.before,after:b.after,frames:b.frames});
}

export function isolatedResultText(c:Choice,clause:Clause,palette:Palette=[]):string|undefined {
  if (clause?.kind==='sentences') return reading(c)?.render(clause,palette);
}
