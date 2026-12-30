// A projected actor under cover is a conditional reading. Require at
// least one newly visible pixel at the proposed location. An occluder
// must itself have been predicted and verified.
import {key,move} from './scene.mjs';
import {ScopeMemory} from './witness-scope.mjs';
import {forecastView,projectedReading,registerPrediction,registerReading} from './projected-witnesses.mjs';
import {opKey} from './effects.mjs';
import {places,refresh} from './intervention-field.mjs';
import {matchesFootprint,movedFootprint} from './indirect-move.mjs';
import {atPose} from './movable-conditions.mjs';
import {placementPlan} from './placement-plan.mjs';
import {repeatedSubjects} from './repeated-subjects.mjs';
import {agrees,successor} from './observed-channels.mjs';

export const measures='claims evidence candidates simulations expanded plans transported gestures inputs verified turns substitutions overlaps contradicted missing terminal credited';
export const placementCounts=()=>Object.fromEntries(measures.split(' ').map(k=>[k,0]));
const covers=t=>{
  const mask=new Set(t.mask.map(key));
  return (i,j)=>mask.has(key([i-t.x,j-t.y]));
};
export function readPlacement(scene,prior,place,pose,recover){
  const p=place.split(',').map(Number),actor=movedFootprint(prior.actor,p);
  const {body,partner}=pose;
  const visible=(x,y)=>scene.rows[y]?.[x];
  const hidden=covers(body),occupies=covers(actor);
  const seen=(x,y)=>occupies(x,y)&&visible(x,y)===actor.color;
  if(!matchesFootprint(scene,partner,partner.p,seen)||!matchesFootprint(scene,body,body.p,seen))return;
  const binding=refresh(scene,prior);
  if(binding)return {binding};
  if(!recover||scene.kinds.has(prior.actor.kind)||body.color===actor.color)return;
  let count=0;
  for(const [x,y]of actor.mask){
    const i=x+actor.x,j=y+actor.y;
    if(hidden(i,j))continue;
    if(!seen(i,j))return;
    count++;
  }
  if(!count||count===actor.mask.length)return;
  const kinds=new Map(scene.kinds);
  kinds.set(actor.kind,[actor]);
  const partial=refresh({...scene,kinds},prior);
  if(partial)return {binding:partial,partial:true};
}

export class PlacementControl{
  constructor(stats=placementCounts(),{positions=true,cover=true,recover=true,reader,mode='infer',scope,policy,study}={}){
    Object.assign(this,{stats,positions,cover,recover,reader,mode,scope,policy,study});this.boundary();
  }
  boundary(){
    this.disabled=false;
    if(this.scope)this.context=new ScopeMemory(this.scope,this.policy);
    this.study?.boundary();
    this.pending=this.program=this.projection=this.memory=undefined;
  }
  fail(){
    this.stats.contradicted++;
    this.disabled=true;this.pending=this.projection=undefined;
  }
  refresh(scene,binding){
    const c=this.projection;
    if(!this.disabled&&c?.view)return projectedReading(scene,binding,c.view).binding;
    if(!this.disabled&&c)return readPlacement(scene,binding,c.place,c.pose,this.recover)?.binding;
  }
  offer({lesson,temporal,links,scene,binding,field,candidates,menu,blocked,left,initial,actual}){
    if(!lesson||!temporal||this.disabled)return;
    const m=this.stats;
    if(!this.program){
      m.claims++;
      const {channels,witnesses,barred,local}=temporal;
      const v=placementPlan({lesson,scene,binding,field,links,menu,blocked,left,
        positions:this.positions,cover:this.cover,channels,witnesses,barred,local,
        background:binding.field.color,grouped:repeatedSubjects(scene,binding,field)});
      m.evidence+=v.evidence??0;m.candidates+=v.candidates;m.simulations+=v.simulated;m.expanded+=v.expanded;
      if(!v.best){this.disabled=true;return}
      this.program={...v.best,index:0};
      m.plans++;if(v.best.displaced)m.transported++;
    }
    const q=this.program,i=q.index;
    const input=q.steps[i],choice=candidates.get(input),witness=q.steps.slice(i);
    if(!choice||witness.length>left){m.missing++;this.fail();return}
    const proposal=opKey(actual(choice.command,choice)),terminal=witness.length===1;
    const proof={question:'place',actor:binding.actor.p,target:binding.goal.p,terminal,
      initial,selected:proposal,cost:witness.length,witness,conditional:witness.filter(t=>!move(t)).length,
      preparation:Math.max(0,q.before-i),interest:q.center,previous:q.original,turn:q.turn,
      uses:q.uses.filter(t=>t.index>=i).map(t=>({...t.relation,after:t.index-i})),
      forecast:{position:q.arrivals[i],...q.poses[i]},alternative:'independent support, different partner or insufficient conditions'};
    this.pending={proof,input,terminal,proposal,place:q.arrivals[i],pose:atPose(lesson,q.poses[i].center,q.poses[i].rotated)};
    if(this.reader&&!terminal){
      const view=forecastView(binding,this.pending.place,this.pending.pose,this.memory,this.mode);
      this.pending.view=view;
      proof.witnesses=view.plan.summary;
      registerPrediction(this.reader,view);
      if(this.context)proof.scopes=this.pending.scopes=this.context.forecast(view.plan);
    }
    return {choice,proof};
  }
  observe({prior,n,c,credit,over,temporal,before}){
    const q=this.program,p=this.pending,m=this.stats;
    this.pending=this.projection=undefined;
    if(!p||opKey(c)!==p.proposal){this.fail();return}
    m.gestures++;
    if(!move(p.input))m.inputs++;
    if(p.terminal)m.terminal++;
    if(credit||over||p.terminal||!n){
      if(this.reader&&this.memory?.debts.length)this.reader.unfinished+=this.memory.debts.length;
      if(p.terminal&&credit){m.verified++;m.credited++;this.disabled=true}
      else this.fail();
      return;
    }
    const obs=p.view?projectedReading(n,prior.binding,p.view):readPlacement(n,prior.binding,p.place,p.pose,this.recover);
    if(p.view){
      registerReading(this.reader,obs);
      if(!obs.binding){this.fail();return}
      if(p.scopes&&!this.context.observe(p.scopes,obs.verdict)){this.fail();return}
      this.memory=obs.verdict.next;
    }
    if(!obs||key(obs.binding.actor.p)!==p.place){this.fail();return}
    const field=places(n,obs.binding);
    const values=new Map([...field.items.values()].filter(t=>t.id!==field.start).map(t=>[t.id,t.samples.join('.')]));
    const update=[];
    for(const channel of temporal.channels){
      const triggered=p.input===channel.input;
      const index=triggered?successor(channel):channel.index;
      const agreement=agrees(channel,values,index);
      if(agreement===false||triggered&&!agreement){this.fail();return}
      if(triggered)update.push([channel,index]);
    }
    for(const [t,index]of update)t.index=index;
    if(p.input===q.turn)m.turns++;
    if(q.uses.some(t=>t.index===q.index))m.substitutions++;
    if(obs.partial){this.projection={place:p.place,pose:p.pose,view:p.view};m.overlaps++}
    m.verified++;q.index++;
    if(p.view&&this.study)this.study.sample({before,prior:prior.binding,command:c,
      scheduled:p,observed:obs.verdict,program:q});
  }
}
