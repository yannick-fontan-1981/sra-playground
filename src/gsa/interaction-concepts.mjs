// Learn the contact disposition of a particular participant by comparing
// outcomes for multiple bodies and contexts. The template can then be
// instantiated for a different type of body in another scene.
import { inventRelation } from '../sic/algebra/relational-concept.ts';
import { predict } from '../sic/algebra/conditions.ts';

const fields=['actors','loads','reflectors'];
const geometry=(p,q,d)=>{
  const x=q%64-p%64,y=(q>>6)-(p>>6),projection=Math.abs(d)===1?x*d:y*Math.sign(d);
  return {neighbour:Math.abs(x)+Math.abs(y)===1,
    behind:projection<0,ahead:projection>0,aligned:Math.abs(d)===1?!y:!x};
};
const front={neighbour:true,behind:false,ahead:true,aligned:true};
const rear={neighbour:true,behind:true,ahead:false,aligned:true};
const compress=(observations,split)=>{
  const examples = new Map();
  for(const x of observations) {
    const {ref,body,when,outcome}=x;
    const facts=split?{...when,mover:body==='actors',reflective:body==='reflectors'}:when;
    const id=JSON.stringify([facts,outcome]);
    if(!examples.has(id))examples.set(id,{source:ref+'/'+examples.size,facts,outcome});
  }
  return [...examples.values()];
};

// A contradictory example is never removed to keep a preferred theory.
// First attempt to identify a geometric invariant, then refine the domain.
export function generalize(observations) {
  for(const split of [false,true]) {
    const examples=compress(observations,split);
    const models=inventRelation(examples);
    if(!models)continue;
    const applies=(geometry,body)=> {
      const query=split?{...geometry,mover:body==='actors',reflective:body==='reflectors'}:geometry;
      const verdict=predict(models,query);
      return verdict.status==='common'&&typeof verdict.outcome==='boolean'?verdict.outcome:null;
    };
    const chain=fields.map(kind=>applies(rear,kind));
    const push=fields.map(kind=>applies(front,kind));
    return {split,models,chain,push,
      witnesses:[...new Set(examples.map(e=>e.source.slice(0,e.source.lastIndexOf('/'))))]};
  }
}

export class Dispositions {
  constructor(knowledge) {
    this.knowledge=knowledge;
    this.history=new Map();
    this.models=new Map();
    this.changes=[];
  }
  observe({role,actor,axis,before,after,model,ref,source,external}) {
    const p=before.actors[actor], end=after.actors[actor];
    if(![1,-1,64,-64].includes(axis)||![p,p+axis].includes(end))return;
    const list=this.history.get(role)??[];
    const from=list.length;
    const occupied=q=>fields.some(k=>before[k].includes(q));
    for(const body of fields)for(const [i,q] of before[body].entries()) {
      if(q===p||external?.has(q))continue;
      const when=geometry(p,q,axis);
      if(end===p){
        // A stopped approach against a wall or a second obstruction
        // cannot identify which participant prevented the movement.
        if(q!==p+axis||!model.floor.has(q+axis)||occupied(q+axis)||
          model.gates.some(g=>g.cell===q||g.cell===q+axis))continue;
      }
      const follows=body==='actors'?after.actors[i]===q+axis:
        after[body].includes(q+axis)&&!after[body].includes(q);
      const stationary=body==='actors'?after.actors[i]===q:after[body].includes(q);
      if(!follows&&!stationary)continue;
      const outcome=end!==p&&follows;
      const sig=JSON.stringify([body,when,outcome]);
      if(list.some(e=>e.sig===sig))continue;
      list.push({ref,source,body,when,outcome,sig});
    }
    if(list.length===from)return;
    this.history.set(role,list);
    const previous=this.models.get(role);
    const current=generalize(list);
    if(!previous&&!current)return;
    const k=this.knowledge;
    if(previous){
      for(const id of previous.proofs)k.contest(id);
      this.models.delete(role);
    }
    const record={role,ref,source,previous:previous?.id,version:this.changes.length+1};
    if(current){
      const {chain,push,models,split,witnesses}=current;
      const schema=models.map(q=>q.keys);
      const id=k.expect({scope:'universe',subject:role,relation:'joint-displacement',
        object:{chain,push},when:{schema,split},alternative:'moves independently or under a narrower precondition'});
      const proofs=witnesses.map(r=>k.justify(id,true,
        {ref,kind:'induction',example:r,version:record.version}));
      this.models.set(role,{...current,id,proofs});
      Object.assign(record,{id,schema,split,chain,push});
    }
    this.changes.push(record);
    return record;
  }
  retrieve(roles){
    const results=[];
    for(const [i,role] of roles.entries()){
      const v=this.models.get(role);
      if(!v||v.split||!v.chain.every(x=>x===true))continue;
      // A predicted consequence of an unseen orientation is an open question.
      // At least one withdrawal must really have moved a body.
      if(!this.history.get(role).some(e=>
        e.when.behind&&e.when.aligned&&e.when.neighbour&&e.outcome))continue;
      // The negative projection also needs a real failed approach.
      const resist=v.push.every(x=>x===false)&&this.history.get(role).some(e=>
        e.when.ahead&&e.when.neighbour&&e.when.aligned&&!e.outcome);
      results.push({actor:i,id:v.id,resist,evidence:v.witnesses.length,terms:v.models.map(q=>q.keys)});
    }
    return results;
  }
}
