// A relative address, an object class and its last change are
// complementary descriptions. They share the same local observation.
import {measure,vocabulary,supportedAlternative} from './comparisons.mjs';
import {Evidence} from './evidence.mjs';
import {key} from './scene.mjs';
import {features,predict,checkTree} from './induction.mjs';
import {predicates,perspective,address} from './action-evidence.mjs';
import {links,continuation,linkMask} from './action-chains.mjs';

export const vocabularies={shape:features,structure:vocabulary,point:predicates,chain:links};
export function targetClasses(scene,previous,projection){
  const seq=previous&&continuation(previous.scene,previous.p,scene);
  const view=seq?.view??perspective(scene);
  const {parts}=projection??measure(scene);
  const table=new Map();
  for(const [i,t]of scene.objects.entries()){
    const [shape,structure]=parts[i];
    const point=address(view,t.point);
    const chain=seq&&linkMask(seq,t.point);
    table.set(key(t.point),{shape,structure,point,...chain!=null&&{chain}});
  }
  return table;
}
export function validateClasses(models){
  if(!models||Object.keys(models).sort().join()!==Object.keys(vocabularies).sort().join())throw Error('Unexpected classes');
  for(const [name,vocab]of Object.entries(vocabularies))checkTree(models[name],vocab);
  return models;
}
export function scoreClasses(input,model,proof){
  let sum=0,n=0;
  for(const [name,vocabulary]of Object.entries(vocabularies)){
    const facts=input[name];
    if(facts==null)continue;
    const path=proof&&[];
    const belief=predict(model[name],facts,path,vocabulary);
    if(proof)proof.push({name,belief,path});
    sum+=belief;n++;
  }
  return n?sum/n:.5;
}

export function validateBank(models){
  if(!models||Object.keys(models).sort().join()!=='changed,match,preference')throw Error('Unexpected class bank');
  for(const model of Object.values(models))validateClasses(model);
  return models;
}

// Only the prediction of a public change is directly testable without a
// teacher. A local change supplies no label for the desirability of the
// action or the effect another policy would have produced.
export class ClassEvidence{
  constructor(models){
    this.models=models;this.memory=new Evidence();
  }
  inputs(scene,event){
    if(this.last?.scene===scene&&this.last.event===event)return this.last.table;
    const previous=event?.command.p&&{scene:event.old.raw??event.old,p:event.command.p};
    const table=targetClasses(scene,previous);
    this.last={scene,event,table};
    return table;
  }
  anticipate(facts){
    const trace=[];
    const prior=scoreClasses(facts,this.models.changed,trace);
    const id=trace.map(t=>t.name+':'+t.path.join('/')).join('|');
    return this.memory.estimate(id,prior);
  }
  forecast(scene,event,p){
    const facts=this.inputs(scene,event).get(key(p));
    if(facts)return this.anticipate(facts);
  }
  observe(forecast,changed,ref){
    this.memory.resolve(forecast,changed,ref);
    return {changed,expected:forecast.value,matched:(forecast.value>.5)===changed};
  }
  compare(scene,event,ranked){
    const base=ranked[0];
    if(base?.relation!=='responseTo'||!base.command.p)return;
    const inputs=this.inputs(scene,event);
    const refused=event?.command.p&&event.edits?.indices.length===0;
    const last=refused&&key(event.command.p);
    let compared=0;
    const read=(plan,first)=>{
      if(plan.relation!=='responseTo'||!plan.command.p)return;
      const id=key(plan.command.p),facts=inputs.get(id);
      if(!facts||!first&&id===last)return;
      const expected=this.anticipate(facts);
      // Keep established probes. A failed expectation can reopen the
      // question, including after an action chosen by a different skill.
      if(first&&!refused&&expected.no<=expected.yes)return;
      const preference=scoreClasses(facts,this.models.preference);
      const match=scoreClasses(facts,this.models.match);
      compared++;
      return {values:[preference,match,expected.value],expected};
    };
    const chosen=supportedAlternative(ranked,read,.64);
    if(!chosen)return;
    const {p,initial,target,loss,gain,increase}=chosen;
    const classLesson={before:base.command.p,initial,target,loss,gain,increase,compared,refused:!!refused};
    return {...p,classLesson,utility:p.utility+increase,margin:increase-loss};
  }
}
