// Isolated handoff for the common Observed reader. No game, action number,
// English sentence or admission key is used as a dispatch condition.
import { createHash } from 'node:crypto';
import { isDeepStrictEqual as same } from 'node:util';
import { action, count, noun, pair, sentences, site, such, renderSentence,
  hasBoundWording, isReasoningClause } from '../../../../../src/sic/reasoning-english.ts';

export const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const point = p => Array.isArray(p) && p.length === 2 && p.every(x => Number.isSafeInteger(x) && x >= 0 && x < 64);
const box = b => Array.isArray(b) && b.length === 4 && point(b.slice(0,2)) && point(b.slice(2))
  && b[0] <= b[2] && b[1] <= b[3];
const at = ([x,y]) => site(x+1,y+1,'pixel');
const center = ([x,y,r,b]) => [(x+r)/2,(y+b)/2];
const to = term => ({preposition:'to',term});
const past = (verb,subject,fields={}) => action(verb,{subject,tense:'past',...fields});
const move = (subject,from,end) => past('move',subject,{origin:at(from),destination:to(at(end))});
const distinct = xs => new Set(xs.map(x=>JSON.stringify(x))).size === xs.length;
const changed = (subject,from,end) => past('change',subject,{origin:from,destination:to(end)});

function linked(c,r,f,q) {
  if (c.family !== 'sic_route_by_linked_groups' || c.reason !== 'compare_both_linked_groups_after_click'
    || ![f.marker,f.from,f.actual,f.plannedPlacement,f.predicted].every(point)
    || !same(f.marker,q.anchor) || !same(f.from,q.center) || !same(f.plannedPlacement,q.move)
    || !same(r.clickPosition,q.selecting ? f.marker : f.plannedPlacement)) return;
  if (f.kind === 'selected') {
    const still = f.stationaryCenters;
    if (c.matched!==true || q.selecting!==true || !same(f.marker,f.activeMarker)
      || !same(f.from,f.actual) || !same(f.predicted,f.from) || !still.every(point)
      || still.length!==q.otherGroups+1 || !distinct(still) || !still.some(p=>same(p,f.actual))) return;
    const central = noun('piece',{modifier:'central',location:at(f.actual)});
    const pieces = still.length===1 ? central : pair(central,count('piece',still.length-1,undefined,'other'));
    return sentences(past('become',noun('mark',{location:at(f.activeMarker)}),{state:'active'}),
      past('stay',pieces,{manner:'in place'}));
  }
  if (q.selecting !== false || !same(f.predicted,q.nextCenter)) return;
  if (f.kind === 'refused_pattern' && c.matched === false && f.excluded === true
    && same(f.testedCenter,q.nextCenter) && same(f.actual,f.from) && !same(f.actual,f.testedCenter)) {
    return sentences(past('appear',noun('pattern',{modifier:'expected',of:noun('color',{plural:true,article:undefined})}),
      {negative:true,location:at(f.testedCenter)}),
      past('remain',noun('piece'),{location:at(f.actual)}),
      past('exclude',such('SIC'),{object:noun('placement',{location:at(f.plannedPlacement)}),
        origin:noun('search',{modifier:'next'})}));
  }
  if (f.kind !== 'moved' || c.matched !== true || !same(f.actual,f.predicted)
    || same(f.from,f.actual) || !same(f.activeMarker,f.plannedPlacement)) return;
  return sentences(move(noun('mark',{modifier:'active'}),f.marker,f.activeMarker),
    past('move',noun('piece'),{origin:at(f.from),destination:to(noun('center',{modifier:'predicted',location:at(f.actual)}))}));
}

function access(c,r,f,q) {
  const t = f.tracked;
  if (c.family !== 'sic_verify_compartment_growth' || c.reason !== 'door_changed_and_turn_spent'
    || c.matched !== true || f.kind !== 'joined_compartments' || !point(f.gate)
    || !same(f.gate,r.clickPosition) || !same(f.gate,q.gate) || f.opened !== true || q.opens !== true
    || !Number.isSafeInteger(f.turnsBefore) || f.turnsBefore !== q.turns || f.turnsAfter !== f.turnsBefore-1
    || f.turnsAfter < 0 || !same(t.from,q.tracked.box) || t.color !== q.tracked.color
    || ![t.from,t.to].every(b=>box(b) && point(center(b))) || same(t.from,t.to)
    || ![f.priorRooms,f.reachableRooms,f.targetRooms].every(xs=>distinct(xs) && xs.every(Number.isSafeInteger))
    || !f.priorRooms.every(id=>f.reachableRooms.includes(id))
    || !same(f.reachableRooms.filter(id=>!f.priorRooms.includes(id)),f.targetRooms)
    || f.targetRooms.length !== 1 || !f.targetsBefore.length || !distinct(f.targetsBefore.map(p=>p.box))
    || f.targetsBefore.length !== q.newlyReachable
    || !same(f.targetsBefore,q.companions.filter(p=>f.targetRooms.includes(p.room))
      .map(({room,color,box})=>({room,color,box})))) return;
  return sentences(past('open',noun('passage',{location:at(f.gate)})),
    action('give',{subject:noun('route',{modifier:'measured'}),object:noun('access',{article:undefined}),
      destination:to(noun('compartment',{article:'a',modifier:'additional'}))}),
    past('show',noun('observation',{modifier:'earlier'}),{object:count('piece',f.targetsBefore.length,undefined,'targeted'),
      destination:{preposition:'in',term:noun('compartment',{article:'this'})}}),
    move(noun('piece',{ink:t.color}),center(t.from),center(t.to)),
    changed(noun('reserve'),count('turn',f.turnsBefore),count('turn',f.turnsAfter)));
}

function panel(c,r,f,q,criterion,before,after) {
  const setting = q.settings[q.selected];
  const known = f.positions.filter(p=>point(p.targetBefore));
  const moved = f.positions.filter(p=>!same(p.from,p.to)).length;
  const filled = known.filter(p=>same(p.to,p.targetBefore)).length;
  if (c.family !== 'sic_adjust_observed_shared_relations' || c.reason !== 'shared_relation_effect_confirmed'
    || c.matched !== true || f.kind !== 'measured_panel_change' || !same(f.control,r.clickPosition)
    || !same(f.control,setting.point) || ![1,-1].includes(f.previousSign) || f.previousSign !== setting.sign
    || f.previousSign !== q.sign || f.currentSign !== -f.previousSign
    || !same(f.samplesBefore.map(x=>x.box),setting.samples)
    || !same(f.positions.flatMap((p,room)=>p.targetBefore ? [{room,point:p.targetBefore}] : []),q.context.frames)
    || !same(f.positions.map(p=>p.from),q.positions) || !same(f.positions.map(p=>p.to),q.expected)
    || !f.positions.every(p=>point(p.from) && point(p.to) && (p.targetBefore===null || point(p.targetBefore)))
    || !moved || moved !== f.moved || moved !== q.moved || filled !== f.seated || filled !== q.seated
    || known.length !== f.targets || f.targets !== q.targets || !known.length) return;
  const a = f.samplesBefore, b = f.samplesAfter;
  const samples = (xs,grid) => xs.length===2 && xs.every(p=>box(p.box)
    && p.box[2]-p.box[0]===1 && p.box[3]-p.box[1]===1
    && [p.box[1],p.box[3]].every(y=>[p.box[0],p.box[2]].every(x=>grid[y][x]===p.ink)));
  if (!samples(a,before) || !samples(b,after) || a[0].ink===a[1].ink
    || !a.every((p,i)=>p.ink===b[i].ink)) return;
  // Measure on the active axis. The two sample rows/columns can be staggered.
  const axes = [0,1].filter(k=>a[0].box[k]!==b[0].box[k]);
  const k=axes[0], diff=(xs,i)=>xs[1].box[i]-xs[0].box[i];
  if (axes.length!==1 || diff(a,k)*diff(b,k)<=0 || diff(a,1-k)!==diff(b,1-k)
    || a[0].box[k]+a[1].box[k]!==b[0].box[k]+b[1].box[k]) return;
  const old=Math.abs(diff(a,k)), now=Math.abs(diff(b,k)), apart=now>old;
  if (now===old || apart!==(f.previousSign===1)
    || criterion!=='relations.addressed_minimum_toggles_'+(apart?'apart':'toward')) return;
  const sample = p=>noun('sample',{ink:p.ink});
  return sentences(past(apart?'increase':'reduce',noun('control',{location:at(f.control)}),{
    object:noun('separation',{modifier:k===0?'horizontal':'vertical'}),
    destination:{preposition:'between',term:pair(sample(a[0]),sample(a[1]))}}),
    changed(noun('spacing'),count('pixel',old),count('pixel',now)),
    past('reach',count('piece',moved),{object:noun('position',{article:moved===1?'its':'their',
      modifier:'predicted',...(moved===1?{}:{plural:true})})}),
    past('be',count('frame',filled,known.length,'tracked'),{state:'occupied'}));
}

// A diagnostic adapter over the retained audit and its independent review row.
// Never use an animation frame, inferred final state, generic match or later action
// to replace a missing settled observation.
export function candidate(x,row) {
  try {
    const r=x.receipt, c=r.nativeCheck, f=c.observationFacts;
    const choice=x.decision.resolutionEvidence.choice, stamp=choice.capturedAt;
    const {facts:q,criterion}=choice, before=x.publicBefore.frame, after=x.publicAfter.frame;
    const ref=(rev,hash)=>r.sessionId+':epoch:'+r.fromLevel+':revision:'+rev+':frame:'+hash.slice(0,16);
    const events=x.acquiredState.trace.filter(e=>e.kind==='sic_resolution_observation' && e.observation_ref===c.observationRef);
    if (!f || x.kind!=='action' || !x.sessionId || !row.sourceSha || !x.code || !Number.isSafeInteger(r.sequence) || !row.proof.acquired || row.sourceSha!==x.sourceSha || row.game!==x.code
      || x.sequence!==r.sequence || row.sequence!==r.sequence || r.fromLevel!==r.toLevel || r.fromLevel!==row.level
      || x.level!==r.fromLevel || x.publicBefore.state!=='NOT_FINISHED' || x.publicAfter.state!=='NOT_FINISHED'
      || stamp.level!==r.fromLevel || stamp.sequence!==r.sequence-1 || x.sessionId!==r.sessionId
      || stamp.observationRef!==x.decisionRef || x.decisionRef!==row.decisionRef || row.criterion!==criterion
      || row.factsSha256!==digest(q) || !same(q,row.facts) || !same(row.command,x.command)
      || r.command!==6 || x.command.id!==r.command || !same(r.clickPosition,[x.command.data.x,x.command.data.y])
      || !point(r.clickPosition) || x.family!==c.family || row.family!==c.family || r.decision.family!==c.family
      || row.check.matched!==c.matched || row.check.reason!==c.reason || events.length!==1
      || events[0].family!==c.family || events[0].index!==stamp.stepIndex || !same(events[0].facts,f)
      || f.beforeObservationRef!==x.decisionRef || f.afterObservationRef!==c.observationRef
      || ref(r.sequence,row.proof.beforeSha256)!==x.decisionRef || ref(r.sequence+1,row.proof.afterSha256)!==c.observationRef
      || digest(before)!==row.proof.beforeSha256 || digest(after)!==row.proof.afterSha256) return;
    let phrase;
    if (f.schema==='sic.linked-group-return.v1'
      && (q.selecting ? criterion==='linked_group.select_for_next_move' :
        ['linked_group.test_projected_route','linked_group.reuse_measured_route','linked_group.prepare_required_colors'].includes(criterion))) {
      phrase=linked(c,r,f,q);
    } else if (f.schema==='sic.growth-access-return.v1' && criterion==='growth_compartment.join_candidates') {
      phrase=access(c,r,f,q);
    } else if (f.schema==='sic.shared-relation-return.v1') {
      phrase=panel(c,r,f,q,criterion,before,after);
    }
    const palette=x.publicAfter.palette;
    if (phrase && isReasoningClause(phrase) && hasBoundWording(phrase,palette)) {
      return {phrase,english:renderSentence(phrase,palette),proof:[x.decisionRef,c.observationRef]};
    }
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
  }
}
