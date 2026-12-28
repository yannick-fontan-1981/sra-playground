// A public, paid omission experiment. A has just been applied. Return to
// X, try B, restore X, repeat A, then submit B only if Y was recovered.
// Any disagreement aborts the pending continuation. No rollback is silent.
import {move} from './scene.mjs';
import {opinions,situation} from './precedence.mjs';
import {opKey as commandKey} from './effects.mjs';
import {editWitness} from './changes.mjs';
import {family} from './interaction.mjs';
import {isolate,readControl,learnTogether} from './paired-witness.mjs';
const menu=b=>b.o.available_action_refs.join(',');
const match=(b,state)=>b.o.frame_hash===state.hash&&menu(b)===state.menu&&b.o.state===state.status;
const boundary=b=>({hash:b.o.frame_hash,menu:menu(b),status:b.o.state});

function summary(s,n){
  const {indices,core}=editWitness(s,n)??{indices:[],core:0};
  return {core,total:indices.length};
}

// A command can undo a mark while still looking very responsive. Count
// only changes introduced by B, and distinguish restoration from a new
// outcome. A moving meter on the edge is recorded separately.
export function response(first,mid,last,control){
  const effect=editWitness(mid,last);
  if(!effect||!first||first.w!==mid.w||first.h!==mid.h||
    control&&(control.h!==last.h||control.w!==last.w))return;
  let reverted=0,independent=0,novel=0,peripheral=0;
  const rim=Math.min(mid.w,mid.h)/16;
  for(const [x,y] of effect.indices){
    const t=last.rows[y][x];
    if(t===first.rows[y][x])reverted++;
    else if(control&&t===control.rows[y][x])independent++;
    else if(Math.min(x,y,mid.w-1-x,mid.h-1-y)<rim)peripheral++;
    else novel++;
  }
  const cancel=reverted>0&&novel===0&&reverted>=effect.indices.length/2;
  return {reverted,independent,novel,peripheral,cancel};
}

// Equal kinds of contact, independent of position, hue and orientation.
// Use the actual uncovered support, not the face of the carrier.
export function stimulus(a){
  if(!a?.facts.responded)return;
  const hit=move(a.command.d)&&a.facts.contact&&a.facts.unusual;
  const addressed=a.command.p&&a.facts.localEffect;
  if(!hit&&!addressed)return;
  const t=a.where&&a.old.label(a.where);
  if(!t?.bounded)return;
  const form=[+!!t.rectangular,+(t.area===1),+!!t.container,+!!t.encloses?.length,+(4*t.scale>Math.min(a.old.w,a.old.h))];
  return {hit:!!hit,kind:family(a.command.d)+'/'+form.join('/')};
}

// An untested address is eligible only while the incumbent itself
// is a free probe. Repeated instances could benefit from the outcome.
// The class, never an address, identifies a reusable experiment.
function pointExperiment(a,top,allowed,previous){
  const q=top?.sequence?.condition;
  if(!q?.fresh||q.label!=='unseen'||top.relation!=='responseTo'||top.route||
      !top.command?.p||!a.command?.p||commandKey(top.command)===commandKey(a.command)||
      !allowed.includes('ACTION6')||!previous.menu.split(',').includes('ACTION6'))return;
  const t=a.next.label(top.command.p);
  if(!t?.bounded||t.comparable<2)return;
  const belief=Math.min(q.inactive.value,q.unseen.value);
  if(belief<=.5)return;
  return {kind:q.inactive.key,belief,proof:[q.inactive,q.unseen]};
}

export class Omission{
  constructor(options={}){
    this.options=options;this.known=new Map();this.methods=new Map();
    this.measures={considered:0,declined:0,begun:0,returned:0,same:0,failed:0,directCredit:0,pairedCredit:0,complete:0,isolated:0,peripheral:0,blocked:0,cancel:0,novel:0,reuse:0,confirmed:0,contradicted:0};
    this.boundary();
  }
  boundary(){this.branch=undefined;this.tested=new Set()}
  abandon(){
    if(this.branch)this.measures.failed++;
    this.branch=undefined;
  }
  outcome(tag,d){
    const record=this.known.get(tag)??{inactive:0,advance:0,changed:0,shared:0};
    record[d]++;this.known.set(tag,record);
  }
  initiate(sequence,b,top,previous,first,history){
    const a=sequence?.previous;
    if(!a||this.branch||!previous||!a.facts.responded||this.options.noRecovery)return;
    if(top?.course||top?.field?.offer||top?.agreement||top?.allocation)return;
    const charge=5+(top?.route?.length??0);
    if(b.left<=charge||b.o.state==='GAME_OVER')return;
    const canReturn=b.canUndo||b.canReset&&previous.hash===first.hash&&history===1;
    if(!canReturn)return;
    const source=a.command;
    const operation=family(source.d);
    const cue=stimulus(a);
    if(!cue)return;
    // A click that displaced material at a distance may already have
    // executed an operation. Seek a local preparatory change instead
    // of interrupting its consequences with an expensive experiment.
    if(!this.options.noLocal&&!cue.hit&&(!a.facts.limited||a.facts.displaced&&a.facts.distantEffect))return;
    // If a preparation involves a choice, a visible actuation can be
    // compared at the same control before and after it. Do not substitute
    // an arbitrary direction for a control which is absent.
    const allowed=b.o.available_action_refs;
    const activate=allowed.includes('ACTION5')&&previous.menu.split(',').includes('ACTION5');
    const probe=!activate&&pointExperiment(a,top,allowed,previous);
    if(!activate&&!probe)return;
    const test=probe?top.command:{d:5};
    const tag=operation+'/'+family(test.d)+'/'+(cue.hit?'arrival':'address')+(probe?'/'+probe.kind:'');
    const knowledge=this.known.get(tag);
    if(this.tested.has(tag)||knowledge)return;
    if(sequence.trials.get(a.base)?.has(commandKey(test)))return;
    const mask=situation(a,test),prior=opinions(sequence.priors,mask);
    const expected=probe?.belief??prior.enabled.value;
    this.measures.considered++;
    // Spend a pair of reversals only on a positive prior in the
    // comparison model. A failed prediction can still be informative.
    if(!this.options.noSelect&&expected<=.5){
      this.measures.declined++;
      return;
    }
    // A validated prefix has already changed the state as predicted.
    // Defer an exploratory reversal if the same experiment is producing
    // testable effects with a complete continuation within the allowance.
    // A missing or contradicted observation invalidates it immediately.
    const active=top?.participantPlan;
    if(active?.verified>0&&active.remaining<=b.left){
      active.deferred={mask,cost:5};
      return;
    }
    const path=top?.continued;
    if(this.options.forecastCost&&path&&path.ref===a.ref&&previous.ref===a.ref&&top.inference&&
       path.remaining>0&&path.remaining<=b.left){
      top.inference.deferred={source:a.ref,mask,cost:5,remaining:path.remaining};
      return;
    }
    this.tested.add(tag);
    this.branch={stage:'withdraw',tag,cue:probe?{...cue,kind:cue.kind+'/'+probe.kind}:cue,source,test,
      from:previous,post:boundary(b),origin:a.old,ref:a.ref,
      question:{mask,belief:expected,proof:probe?.proof??prior.enabled.proof,cost:5,...probe&&{point:probe.kind}}};
    this.measures.begun++;
    return this.returnTo(b,history);
  }
  returnTo(b,depth){
    const trial=this.branch;
    if(!trial||!['withdraw','rewind'].includes(trial.stage))return;
    const host=depth===1&&b.canReset?'reset':depth&&b.canUndo?'undo':undefined;
    if(!host||b.left<2){this.abandon();return}
    return {host,before:trial.from,ref:b.o.observation_ref,experimental:trial.stage,question:trial.question};
  }
  restored(b){
    const t=this.branch;
    if(!t)return;
    if(!['withdraw','rewind'].includes(t.stage)||!match(b,t.from)){this.abandon();return}
    this.measures.returned++;
    t.stage=t.stage==='withdraw'?'alone':'reproduce';
  }
  next(b){
    const t=this.branch;
    if(!t)return;
    if(!match(b,t.stage==='together'?t.post:t.from)){this.abandon();return}
    if(!['alone','reproduce','together'].includes(t.stage))return;
    const act=t.stage==='reproduce'?t.source:t.test;
    if(!b.o.available_action_refs.includes('ACTION'+act.d)){this.abandon();return}
    return {stage:t.stage,tag:t.tag,act,question:t.question,source:t.ref};
  }
  offer(a,plans){
    if(this.branch||!this.methods.size||this.options.noPractice)return;
    const cue=stimulus(a);
    if(!cue)return;
    const reinforce=(prompt,kind)=>{
      const m=this.methods.get(kind);
      if(!m||m.works<=m.rejected||!prompt)return;
      const gain=(1+m.works)/(2+m.works+m.rejected);
      prompt.utility+=gain;
      prompt.practice={gain,cue:kind,source:m.ref};
    };
    reinforce(plans.find(p=>p.command.d===5),cue.kind);
    for(const p of plans){
      if(p.relation!=='responseTo'||p.route)continue;
      const q=p.sequence?.condition;
      if(q?.fresh&&q.expected.value>.5)reinforce(p,cue.kind+'/'+q.inactive.key);
    }
  }
  receive(stage,p,b,credit,n){
    if(p.plan.practice){
      const {cue}=p.plan.practice,m=this.methods.get(cue);
      const renewed=credit||response(p.previous,p.s,n)?.novel>0;
      this.measures.reuse++;
      this.measures[renewed?'confirmed':'contradicted']++;
      m[renewed?'works':'rejected']++;
      return {reapplied:true,renewed};
    }
    if(!stage||!this.branch)return;
    const t=this.branch;
    if(stage!==t.stage)throw Error('Unpaired intervention');
    if(stage==='alone'){
      if(credit){this.measures.directCredit++;this.branch=undefined;return {unnecessary:true}}
      t.quiet=match(b,t.from);
      t.stopped=b.o.state==='GAME_OVER';
      t.omitted=summary(p.s,n);t.control=n;
      t.stage='rewind';
      if(p.witnesses)t.forecasts=readControl(p.witnesses,n,credit);
      const views=t.forecasts?.map(({response,proof})=>({law:proof.law,response}));
      return {quiet:t.quiet,difference:t.omitted,...views?.length&&{views}};
    }
    if(stage==='reproduce'){
      if(credit||!match(b,t.post)){this.abandon();return {reproduced:false}}
      this.measures.same++;
      t.stage='together';
      return {reproduced:true};
    }
    const live=credit||!match(b,t.post),isolated=t.quiet&&live;
    const joint=n&&summary(p.s,n);
    const peripheral=!t.quiet&&t.omitted.core===0&&joint?.core>0;
    const blocked=!credit&&t.omitted.core>0&&joint?.core===0;
    const residue=n&&response(t.origin,p.s,n,t.control);
    this.measures.cancel+=+!!residue?.cancel;
    this.measures.novel+=+(residue?.novel>0);
    const verdict=credit?'advance':!live?'inactive':isolated||peripheral?'changed':'shared';
    this.measures.complete++;
    this.measures.pairedCredit+=+credit;this.measures.isolated+=+isolated;
    this.measures.peripheral+=+peripheral;this.measures.blocked+=+blocked;
    this.outcome(t.tag,verdict);
    if(credit||!t.stopped&&b.o.state!=='GAME_OVER'&&(isolated||peripheral)&&residue?.novel>0){
      this.methods.set(t.cue.kind,{ref:t.ref,works:1,rejected:0});
    }
    this.branch=undefined;
    const views=p.witnesses&&!t.stopped&&b.o.state!=='GAME_OVER'&&
      learnTogether(t.forecasts,p.witnesses,n,credit,t.ref,p.ref);
    const contrast=this.options.sharedTrials&&!credit&&!t.stopped&&n&&t.control&&
      isolate(t.origin.raw??t.origin,p.s.raw??p.s,t.control.raw??t.control,n.raw??n);
    return {isolated,peripheral,blocked,live,verdict,stopped:t.stopped,control:t.omitted,joint,residue,
      ...contrast&&{contrast},...views?.length&&{views}};
  }
}
