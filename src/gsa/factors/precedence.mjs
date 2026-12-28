// Local evidence for a two-act intervention. The role of the previous
// act can be tested by contrasting B after A with B from the old state.
// No contrast, prefix or alternative scene is supplied during play.
import {move,unit,at,key,contains,locus,displacements,taxicab} from './scene.mjs';
import {family} from './interaction.mjs';
import {editWitness} from './changes.mjs';
import {links,continuation,linkMask} from './action-chains.mjs';
import {Evidence} from './evidence.mjs';
import {opKey as commandKey} from './effects.mjs';
import {encode,predict,checkTree} from './induction.mjs';

export const predicates=[
  'beganByMotion','beganByPoint','beganByActivation','move','point','activate',
  'allowsPoint','allowsActivation','allowsMotion','responded','localEffect','distantEffect',
  'displaced','novelMark','limited','multiple','contact','collision',
  'same','reverse','turn','adjacent','aligned','touched','paired','sameInk',
  'sameShape','receiver','unusual','close'
];
export const judgements=['enabled','progress','retracted','choice'];
export function validatePrecedence(models){
  if(!models||Object.keys(models).length!==judgements.length||predicates.length>30)
    throw Error('Unexpected lessons about precedence');
  for(const k of judgements)checkTree(models[k],predicates);
  return models;
}
export {editWitness};
export function validateConditions(models){
  if(!models||Object.keys(models).sort().join()!=='active,inactive,unseen')throw Error('Invalid preconditions');
  for(const tree of Object.values(models))checkTree(tree,links);
  return models;
}
// A reference intervention at this exact starting state can be
// supplied by any previous skill. Contradictory results suspend the
// conditional comparison until a representation distinguishes them.
export function responseEstimate(bank,memory,state,point,observed){
  if(!state||!point||observed?.live&&observed?.still)return;
  const mask=linkMask(state,point);
  if(mask==null)return;
  const label=observed?.live?'active':observed?.still?'inactive':'unseen';
  const forecast=k=>{
    const path=[],prior=predict(bank[k],mask,path,links);
    return memory.estimate(k+'/'+path.join('/'),prior);
  };
  const inactive=forecast('inactive'),unseen=forecast('unseen');
  const expected=label==='inactive'?inactive:label==='active'?forecast('active'):unseen;
  return {label,expected,inactive,unseen,...observed&&{ref:observed.ref}};
}
// A step can reveal or cover a special material. Compare the two
// footprints before attempting to assign a role to an object.
export function traces(pairs,old,next){
  const from=new Set(),into=new Set();
  for(const {old:t,now:u} of pairs)for(const [x,y] of t.mask){
    from.add((t.y+y)*old.w+t.x+x);
    into.add((u.y+y)*old.w+u.x+x);
  }
  let exposed=0,contrast=0,close=false,different=false;
  for(const {old:t,now:u,d} of pairs){
    const [a,b]=at(u.p,d),object=next.label([a,b]);
    if(object?.bounded&&object!==u&&object.scale<=2*Math.max(t.scale,...d.map(Math.abs))&&
        object.copies<=2&&!into.has(b*old.w+a))close=true;
    for(const [x,y] of t.mask){
      if(into.has((t.y+y)*old.w+t.x+x)||from.has((u.y+y)*old.w+u.x+x))continue;
      const floor=next.rows[t.y+y][t.x+x],previous=old.rows[u.y+y][u.x+x];
      exposed++;
      if(floor===previous)continue;
      contrast++;
      const hit=old.label([u.x+x,u.y+y]);
      if(hit?.bounded&&hit.copies<=2)different=true;
    }
  }
  return {contact:exposed>0&&contrast>0,unusual:different,close};
}
export function preparation(old,command,next,menu,event){
  const edits=event?event.edits:editWitness(old,next);
  if(!edits||!family(command.d))return;
  const {pairs}=event?.delta??displacements(old,next);
  const aligned=move(command.d)?pairs.filter(p=>{
    const [x,y]=p.d,[a,b]=unit[command.d];
    return x*a+y*b>0&&x*b===y*a;
  }):[];
  const order=aligned.slice().sort((a,b)=>b.old.area-a.old.area);
  const carrier=order.length&&(!order[1]||order[0].old.area>order[1].old.area)?order[0]:undefined;
  const origin=command.p?locus(old,command.p):carrier?.old;
  const where=command.p??carrier?.now.p;
  const local=where&&next.label(where);
  const radius=Math.max(1,origin?.scale??0,local?.bounded?local.scale:0);
  const affected=where?edits.indices.filter(t=>taxicab(t,where)<=radius).length:0;
  const footprint=traces(aligned,old,next);
  const step=carrier?taxicab(carrier.old.p,carrier.now.p):0;
  const facts={
    beganByMotion:move(command.d),beganByPoint:command.d===6,beganByActivation:command.d===5,
    allowsPoint:menu.includes(6),allowsActivation:menu.includes(5),allowsMotion:menu.some(move),
    responded:edits.core>0,localEffect:affected>0,distantEffect:edits.core>affected,
    displaced:pairs.length>0,novelMark:edits.novel,limited:edits.core<=radius*radius,
    multiple:pairs.length>1,...footprint,collision:move(command.d)&&!aligned.length
  };
  const changed=new Set(edits.indices.map(t=>next.label(t)?.i));
  return {old,next,command,where,origin,local,radius,edits,facts,changed,step};
}
export function situation(previous,act){
  const {command,where,origin,next,radius,facts,changed,step}=previous;
  const d=act.d,dir=move(d);
  const p=act.p??(dir&&where&&step?at(where,unit[d],step):undefined);
  const t=p&&locus(next,p);
  const both=move(command.d)&&dir;
  const same=command.d===d&&(!act.p||key(act.p)===key(command.p));
  const reverse=both&&unit[d][0]===-unit[command.d][0]&&unit[d][1]===-unit[command.d][1];
  const familiar=origin&&t;
  return encode({...facts,move:dir,activate:d===5,point:d===6,same,reverse,turn:both&&!same&&!reverse,
    adjacent:p&&where&&taxicab(p,where)<=radius*2,
    aligned:p&&where&&(p[0]===where[0]||p[1]===where[1]),
    touched:t&&changed.has(t.i),paired:t?.count===2,
    sameInk:familiar&&origin.color===t.color,sameShape:familiar&&origin.shape===t.shape,
    receiver:t&&where&&!contains(t.bbox,where)
  },predicates);
}
export function reconsidered(frame,n){
  const {old,next,edits}=frame;
  if(!n||old.w!==n.w||old.h!==n.h||!edits.indices.length)return;
  const changed=edits.indices.filter(([x,y])=>n.rows[y][x]===old.rows[y][x]).length;
  return changed*2>=edits.indices.length&&next.w===old.w;
}
export function opinions(models,mask){
  return Object.fromEntries(judgements.map(k=>{
    const proof=[],value=predict(models[k],mask,proof,predicates);
    return [k,{value,proof}];
  }));
}
// Keep omissions apart from ordinary successes. Only another attempt
// from exactly the same public image and menu provides the comparison.
const stamp=observation=>observation.frame_hash+'/'+observation.available_action_refs.join(',');
const record=()=>({win:0,miss:0,live:0,still:0,enabled:0,denied:0});
export class Sequence{
  constructor(priors,options={},preconditions){
    if(options.conditionalTests&&preconditions){
      this.preconditions=validateConditions(preconditions);
      this.evidence=new Evidence();
    }
    this.priors=priors;this.options=options;this.cache=new Map();this.history=new Map();
    this.rewards=new Map();
    this.diagnostics={read:0,used:0,tested:0,positive:0,negative:0,contradicted:0,restored:0};
    this.boundary();
  }
  boundary(){
    this.trials=new Map();this.previous=undefined;
  }
  restore(){
    this.previous=undefined;
    this.diagnostics.restored++;
  }
  offer(plans){
    const p=this.previous;
    if(!p?.facts.responded)return;
    const seen=this.trials.get(p.base),tried=this.trials.get(p.post);
    const context=this.preconditions&&p.command.p&&continuation(p.old.raw??p.old,p.command.p,p.next.raw??p.next,p.edits);
    for(const plan of plans){
      const c=plan.command;
      if(!family(c.d))continue;
      const mask=situation(p,c);
      if(!this.cache.has(mask))this.cache.set(mask,opinions(this.priors,mask));
      const tree=this.cache.get(mask);
      const counts=this.history.get(mask)??record();
      const possibility=seen?.get(commandKey(c));
      const independent=possibility?.live>0,quiet=possibility?.still>0;
      const judged=commandKey(p.command)!==commandKey(c)&&quiet&&!independent;
      const opportunity=tree.choice.value-.5;
      const term=c.p&&locus(p.next,c.p);
      // A terminal instrument can persist across situations, including
      // after a change of layout. Transfer the operation and the form,
      // keeping the earlier stimulus and the location out of the key.
      const role=term?.copies===1?term.kind:!c.p&&!move(c.d)?family(c.d):undefined;
      const identity=role&&family(p.command)+'/'+family(c.d)+'/'+role;
      const recipe=this.rewards.get(identity);
      const verified=counts.enabled>counts.denied;
      const eligible=judged&&!tried?.has(commandKey(c));
      const learned=opportunity/(1+counts.still);
      const accepted=!!(recipe?.win&&!this.options.noRecall);
      const local=accepted?recipe.win/(recipe.win+recipe.miss+1):0;
      // A positive transfer needs an opportunity for an omitted-action
      // test or a local witness. No inference from a mere sequence.
      let gain=0;
      if(this.options.noWitness)gain=.25*learned+local;
      else{
        const novelty=tree.enabled.value;
        const untested=counts.enabled+counts.denied===0;
        if(untested&&eligible&&learned>0&&novelty>.5)gain=learned*novelty;
        if(accepted&&!tried?.has(commandKey(c)))gain+=local;
      }
      const condition=context&&c.p&&responseEstimate(this.preconditions,this.evidence,context,c.p,possibility);
      if(condition){
        // Only reopen a refused experiment supported by both a
        // conditional prediction and the unconditional comparison.
        const lower=Math.min(condition.inactive.value,condition.unseen.value);
        condition.fresh=!tried?.has(commandKey(c));
        condition.reopen=eligible&&lower>.5&&!plan.route&&plan.relation==='responseTo';
        if(condition.reopen){
          condition.bonus=lower-.5;
          gain+=condition.bonus;
        }
      }
      plan.instrument=identity;
      if(accepted&&gain>0&&!plan.route&&c.p){
        plan.route=[c.p];
        plan.instrumental=true;
      }
      plan.sequence={mask,tree,...condition&&{condition},observed:{...counts},eligible,verified,accepted,gain,checked:judged,
        ...judged&&{reference:possibility.ref},origin:p.ref};
      plan.utility+=gain;
    }
  }
  bind(graph,plan,ask){
    const q=plan.sequence;
    if(!q)return;
    this.diagnostics.read++;this.diagnostics.used+=+(q.gain!==0);
    const old=this.previous;
    const a=graph.node('preparation','intervention',{ref:old.ref});
    const b=graph.node('outcome','intervention',{operation:family(plan.command.d)});
    const link=graph.echo(graph.link(a,'enablesResponse',b,'hypothesis'),
      [{antecedent:old.ref,omission:q.reference??null}]);
    // An omission is needed for the causal judgement. Simple visible
    // retraction can be checked when no such experiment is available.
    if(old.edits.indices.length&&q.tree.retracted.value!==.5)
      ask('retraction',plan.terms[0],q.tree.retracted.value>.5,
        'the first marks persist or other marks change',n=>reconsidered(old,n));
    if(q.checked){
      const prediction=q.tree.enabled.value>.5;
      ask('enablesResponse',null,prediction,link.alternative,
        n=>!!editWitness(old.next,n)?.indices.length);
    }
  }
  observe(p,next,credit,after,event){
    const q=p.plan.sequence;
    const current=stamp(p.observation);
    const complete=credit||current!==stamp(after)||p.observation.state!==after.state;
    const active=this.preconditions?complete:credit||!!(event?event.edits:editWitness(p.s,next))?.indices.length;
    if(!this.trials.has(current))this.trials.set(current,new Map());
    const map=this.trials.get(current),k=commandKey(p.c),past=map.get(k)??record();
    past[active?'live':'still']++;
    past.ref=after.observation_ref;map.set(k,past);
    let result;
    if(q){
      const counts=this.history.get(q.mask)??record();
      counts[active?'live':'still']++;
      counts[credit?'win':'miss']++;
      this.history.set(q.mask,counts);
      result={active,credit};
      if(q.condition){
        const {expected,unseen,label}=q.condition;
        const changed=complete;
        const updates=[{forecast:expected,truth:changed}];
        if(label!=='unseen')updates.push({forecast:unseen,truth:changed});
        this.evidence.resolveTogether(updates,p.ref);
        result.condition={label,changed,matched:(expected.value>.5)===changed};
      }
      const role=p.plan.instrument;
      if(role&&(credit&&q.checked||q.accepted)){
        const recipe=this.rewards.get(role)??record();
        recipe[credit?'win':'miss']++;this.rewards.set(role,recipe);
      }
      if(q.checked){
        const yes=active;
        counts[yes?'enabled':'denied']++;
        result.enabled=yes;this.diagnostics.tested++;
        this.diagnostics[yes?'positive':'negative']++;
        this.diagnostics.contradicted+=+(yes!==(q.tree.enabled.value>.5));
      }
    }
    this.previous=credit?undefined:preparation(p.s,p.c,next,after.available_action_refs.map(k=>Number(k.slice(6))),event);
    if(this.previous){
      this.previous.base=current;this.previous.post=stamp(after);
      this.previous.ref=p.ref;
    }
    return result;
  }
}
