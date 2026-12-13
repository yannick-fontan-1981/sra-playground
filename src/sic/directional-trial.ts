import { geometricComponents, type GeometricComponent as Part } from '../logos-engine/v6-native-observer.ts';
import type { NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import type { ControlComparisonFacts } from './choice-family-rationales.ts';
import type { ObservedCommandChoice } from './observed-command-frontier.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { measureComponentTranslations } from './observed-translation.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';

type Trial = { reason: Clause; pending?: Term; depth?: number; witness?: string; prepared?: true };
const natural = (x:number) => Number.isSafeInteger(x) && x>=0;
const key = (name:string) => /^ACTION[1-47]$/.test(name) ? input(Number(name.slice(-1))) : undefined;
const sic = such('SIC');
const here = noun('arrangement',{article:'this'});
const direct = action('remain',{subject:noun('control',{modifier:'direct',article:undefined}),state:'unconfirmed'});
const effect = (term:Term) => noun('effect',{of:term});
const test = (term:Term) => noun('test',{of:term});
const pixel = (part:Part) => site(part.bbox[0]+part.mask[0]![0]+1,part.bbox[1]+part.mask[0]![1]+1,'pixel');
const shape = (part:Part) => noun('shape',{ink:part.color,location:pixel(part)});
const matches = (a:Part,b:Part) => a.color===b.color && JSON.stringify(a.mask)===JSON.stringify(b.mask);
const within = (rows:Rows) => (p:Part) => p.area>=4 && p.area*4<rows.length*rows[0]!.length;

// An anchor is a place to look, never a claim of control. Prefer distinctive
// masks over a repeated indicator or an enclosing rectangular background.
function anchors(before:Rows) {
  const areaByInk = new Map<number,number>();
  for (const row of before) for (const ink of row) areaByInk.set(ink,(areaByInk.get(ink)??0)+1);
  const parts=geometricComponents(before).filter(within(before))
    .filter(p=>(areaByInk.get(p.color)??0)*4<before.length*before[0]!.length);
  const unique=parts.filter(a=>!a.rectangular && parts.filter(b=>matches(a,b)).length===1)
    .sort((a,b)=>a.area-b.area);
  const first=unique[0];
  if (!first) return [];
  const second=unique.find(p=>p.color!==first.color);
  return second ? [first,second] : [first];
}

function purpose(c:Choice,id:number,before:Rows):Trial|undefined {
  if (!Number.isInteger(id) || id<1 || id>4 || c.continuation || c.capturedAt.stepIndex!==0
    || c.evidence[0]!==c.capturedAt.observationRef) return;
  const press=input(id), op='ACTION'+id, f=c.facts;
  const learn=action('use',{object:press,purpose:check(action('move',{subject:noun('shape',{article:'a'})}))});
  const witness=c.evidence[1];
  const earlier=witness && witness.split(':revision:')[0]===c.capturedAt.observationRef.split(':revision:')[0]
    && Number(witness.split(':revision:')[1]?.split(':')[0]) < Number(c.capturedAt.observationRef.split(':revision:')[1]?.split(':')[0]);
  if (c.criterion.startsWith('controls.')) {
    const {command,available,prior}=f as unknown as ControlComparisonFacts;
    if (op!==command || !Array.isArray(available) || available.length!==2 ||
      !available.includes(op) || !available.every(s=>/^ACTION[1-4]$/.test(s)) || available[0]===available[1]) return;
    const other=key(available.find(a=>a!==op)!)!;
    if (c.criterion==='controls.first_unmeasured' && !prior && available[0]===op) {
      return {reason:relate('so',action('rank',{subject:noun('testOrder'),object:press,state:'first'}),
        action('test',{object:press,purpose:action('compare',{object:noun('response'),destination:{preposition:'with',term:effect(other)}})}),'comma')};
    }
    if (c.criterion!=='controls.compare_observed_motion' || !earlier || !prior || prior.command===op ||
      !available.includes(prior.command) || prior.from?.length!==4 || prior.to?.length!==4 ||
      prior.displacement?.length!==2 || !prior.displacement.some(Boolean) ||
      !prior.from.every((x,i)=>natural(x)&&x+prior.displacement[i%2]! ===prior.to[i]) ||
      !geometricComponents(before).some(p=>p.color===prior.color && p.bbox.every((x,i)=>x===prior.to[i]))) return;
    const at=(box:readonly number[])=>site(box[0]!+1,box[1]!+1,'pixel');
    return {reason:sentences(action('appear',{subject:noun('shape',{article:'a',modifier:'matching',ink:prior.color}),
      location:at(prior.to),tense:'past',destination:{preposition:'after',term:other}}),
      action('use',{object:press,purpose:action('compare',{object:noun('response'),
        destination:{preposition:'with',term:noun('shift',{modifier:'earlier',location:at(prior.from)})}})}))};
  }
  if (c.criterion==='prepared.return_to_open_experiment') {
    const route=f.frontier as {question?:{probe:string;target:number;arrival?:unknown;use?:unknown};next:number;use:boolean;after:boolean}|undefined;
    const q=route?.question, pending=q && key(q.probe);
    if (!route || !q || !pending || q.arrival || q.use || !earlier || f.phase!=='frontierRoute' || f.offset!==0 ||
      f.rule!=='unmeasured_control_at_reachable_configuration' || f.a!==op || f.b!==op ||
      !natural(q.target) || !natural(route.next) || route.use!==false || route.after!==false) return;
    const end=q.target===route.next;
    const goal=noun('arrangement',{modifier:end?'known':'intermediate'});
    return {prepared:true,witness,pending,reason:sentences(action('remain',{subject:effect(pending),state:'unknown',
      destination:{preposition:'in',term:noun('arrangement',{modifier:'required'})}}),
      action('repeat',{object:press,purpose:action('restore',{object:goal,
        destination:{preposition:'before',term:test(pending)}}) }))};
  }
  const {comparison:q,depth,target,peer}=f as unknown as {comparison:ObservedCommandChoice;depth:number;
    target?:{command:{action_ref:string};box:unknown};peer?:{command:{action_ref:string};box:unknown}};
  if (!c.criterion.startsWith('input.') || !q || !natural(depth) || q.discrimination || !key(q.probe)
    || !natural(q.witnessedReturns) || !natural(q.alternativeReturns) || !Array.isArray(q.nearestAlternatives)
    || !Array.isArray(q.evidence) || q.evidence.length!==q.witnessedReturns+q.alternativeReturns
    || new Set(q.evidence).size!==q.evidence.length || !q.evidence.every(ref=>c.evidence.includes(ref))
    || (!depth && (q.probe!==op || target?.command?.action_ref!==op || target.box))) return;
  if (c.criterion==='input.only' && q.criterion==='only' && !q.otherInputs && !q.alternative &&
      !q.nearestAlternatives.length && !q.alternativeReturns && !peer) {
    if (!depth) return {reason:relate('so',action('remain',{subject:count('direction',1,undefined,'untested'),
      destination:{preposition:'in',term:here}}),learn,'comma')};
    if (!earlier || target) return;
    const pending=key(q.probe)!;
    const restore=action('use',{object:press,purpose:action('restore',{object:noun('layout',{modifier:depth===1?'required':'next'})})});
    const legs=action('remain',{subject:count('step',depth,undefined,'known'),destination:{preposition:'before',term:test(pending)}});
    return {depth,witness,pending,reason:relate('so',legs,restore,'comma')};
  }
  const alt=q.alternative && key(q.alternative), next=q.nearestAlternatives[0];
  if (depth || !alt || q.alternative===op || q.otherInputs!==1 || q.nearestAlternatives.length!==1
    || peer?.command?.action_ref!==q.alternative || peer?.box || !next || next.action!==q.alternative
    || next.returns!==q.alternativeReturns || next.deferred!==false) return;
  const tests=(n:number)=>n?count('test',n,undefined,'recorded'):noun('test',{article:'no',modifier:'recorded'});
  if (c.criterion==='input.fewer_returns' && q.criterion==='fewer_returns' && q.witnessedReturns<q.alternativeReturns) {
    return {reason:sentences(relate('while',action('have',{subject:press,object:tests(q.witnessedReturns)}),
      action('have',{subject:alt,object:tests(q.alternativeReturns)}),'comma'),
      action('use',{object:press,purpose:action('test',{object:noun('response'),destination:{preposition:'in',term:here}})}))};
  }
  if (c.criterion==='input.encounter_order.input_order' && q.criterion==='encounter_order' && q.witnessedReturns===q.alternativeReturns) {
    const tied=action('have',{subject:pair(press,alt),object:q.witnessedReturns?tests(q.witnessedReturns):noun('test',{article:'no',modifier:'recorded',plural:true}),...(q.witnessedReturns?{manner:'each' as const}:{})});
    return {reason:sentences(relate('so',tied,action('rank',{subject:noun('testOrder'),object:press,state:'first'}),'comma'),
      check(action('move',{subject:press,object:noun('shape',{article:'a'}),destination:{preposition:'in',term:here}})))};
  }
}

export function directionalTrial(c:Choice,cmd:{id:number},before:Rows,after?:Rows,r?:DirectionalReturn) {
  if (!c.capturedAt || !c.evidence?.length || !before[0]?.length || before.some(row=>row.length!==before[0]!.length)) return;
  if (!/^(input\.|controls\.|prepared\.return_to_open_experiment$)/.test(c.criterion)) return;
  const trial=purpose(c,cmd.id,before);
  if (!trial) return;
  const {reason,depth,pending,prepared,witness}=trial;
  const marks=anchors(before), first=marks[0], second=marks[1];
  const terms=first && (second ? pair(shape(first),shape(second)) : shape(first));
  const press=input(cmd.id);
  const expectation=terms && sentences(action('watch',{object:terms}),
    pending ? check(action('restore',{subject:press,object:prepared?noun('layout',{modifier:'earlier'}):
      pair(noun('layout',{modifier:'earlier'}),noun('command',{plural:true,modifier:'available'}))}))
      : check(relate('or',action('shift',{subject:noun('outline',{article:'a'}),destination:{preposition:'after',term:press}}),
        action('change',{subject:noun('appearance',{of:noun('shape',{article:'a'})})}))),
    ...(!pending ? [check(action('change',{subject:noun('command',{plural:true,modifier:'available'})}))] : []));
  const intent={reason,expectation,result:undefined as Clause|undefined};
  const g=r?.nativeCheck;
  if (!after || !g || !first || r?.command!==cmd.id || r.restart || r.gameOver || r.clickPosition ||
    r.fromLevel!==r.toLevel || r.fromLevel!==c.capturedAt.level || r.sequence!==c.capturedAt.sequence+1 ||
    g.family!==(prepared?'sic_test_prepared_effects':c.criterion.startsWith('controls.')?'sic_compare_available_controls':'sic_public_input_exploration') ||
    g.matched===false || !g.boardFingerprint ||
    !g.observationRef?.endsWith(':frame:'+g.boardFingerprint) ||
    g.reason!==(prepared?'measure_prepared_return':c.criterion.startsWith('controls.')?'observe_response_to_available_input':'observed_public_input_return')) return intent;
  if (pending && (!witness?.endsWith(':frame:'+g.boardFingerprint) || (depth && g.matched!==true))) return intent;
  const moves=measureComponentTranslations(before,after,within(before));
  const focus=moves.find(x=>marks.some(m=>m.id===x.from.id)) ?? moves[0];
  const observations:Clause[]=[];
  if (focus) {
    observations.push(action('match',{subject:noun('shape',{article:'a',ink:focus.to.color,location:pixel(focus.to)}),
      object:shape(focus.from),tense:'past'}));
    const distinct=moves.find(x=>x.displacement.some((v,i)=>v!==focus.displacement[i]));
    if (distinct && !pending) observations.push(action('match',{subject:noun('shape',{article:'a',ink:distinct.to.color,location:pixel(distinct.to)}),
      object:shape(distinct.from),tense:'past'}));
  } else if (JSON.stringify(before)===JSON.stringify(after)) {
    observations.push(action('remain',{subject:noun('board',{modifier:'settled'}),state:'unchanged',tense:'past'}));
  } else if (!pending) return intent;
  if (!pending) observations.push(direct);
  else {
    observations.push(action('match',{subject:prepared?noun('board'):pair(noun('board'),noun('command',{modifier:'available',plural:true})),
      object:noun('return',{modifier:'earlier',of:press}),tense:'past'}));
    observations.push(depth && depth>1 ? action('remain',{subject:count('step',depth-1,undefined,'known'),
      destination:{preposition:'before',term:test(pending)}}) :
      depth ? action('test',{subject:sic,object:pending,tense:'can',destination:{preposition:'in',term:here}}) :
      action('remain',{subject:effect(pending),state:'unconfirmed'}));
  }
  return {reason,expectation,result:sentences(...observations)};
}
