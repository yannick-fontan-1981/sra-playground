// Use a relation only within the scope of the experiment that
// estimated it. A probable response is not evidence of the goal.
import {analogues,compare,links,align,dimensions,validateAnalogy} from './similarity.mjs';
import {locus} from './scene.mjs';
import {predict,checkTree} from './induction.mjs';

export class Analogy{
  constructor(pair,layout,options={}){
    if(pair)this.models=validateAnalogy(pair);
    this.terms=options.invariant?dimensions:links;
    this.compare=options.invariant?align:compare;
    if(layout)this.layout=checkTree(layout,this.terms);
    this.options=options;
    this.boundary();
  }
  boundary(){
    this.earlier=this.qualified?[...this.learned.values()]:[];
    this.qualified=false;
    this.restore();
  }
  // A return may invalidate the demonstration. It is not a new
  // layout and does not turn a tentative local role into a memory.
  restore(){this.learned=new Map()}
  remember(p,credit,observed){
    if(!this.layout)return;
    if(credit)this.qualified=true;
    if(!p.c.p||!p.plan.registration)return;
    const k=p.facts.findIndex(t=>t.relation==='registrationStep');
    if(!observed[k]?.matched&&!credit)return;
    const source=locus(p.s,p.c.p);
    if(source)this.learned.set(source.signature,{source,ref:p.ref,credit});
  }
  recall(p,t){
    if(!this.earlier.length)return;
    let best;
    for(const h of this.earlier){
      const mask=this.compare(h.source,t,false);
      const score=this.options.exactAnalogy?Number(h.source.kind===t.kind):
        predict(this.layout,mask,undefined,this.terms);
      if(score>.5&&(!best||score>best.score))best={ref:h.ref,score,mask};
    }
    if(!best)return;
    const contribution=(best.score-.5)*1.5;
    p.reuse={...best,contribution};
    p.utility+=contribution;
  }
  explore(p,e,s,t,pressure){
    // A contrasting pair can make an experiment informative. Require
    // both the mark and the congruence to single out the same pair.
    const group=analogues(s,t);
    if(group.length!==2||!this.options.diffuse&&group.length!==t.count)return;
    const other=group.find(x=>x!==t);
    if(!other||e.failures.has(other.signature))return;
    const mask=compare(t,other);
    const [yes,no,follow]=['live','idle','follow'].map(k=>predict(this.models[k],mask,undefined,links));
    if(follow<=.5||yes<=.5||no>=.5)return;
    const contribution=pressure*(yes-no);
    p.analogy={mask,yes,no,follow,other:other.p,contribution};
    p.utility+=contribution;
  }
  offer(e,s,plans,left){
    const failures=e.failures.size;
    const probe=this.models&&failures>=2&&![...e.activity.kinds.values()].some(t=>t.clear);
    if(!probe&&!this.earlier.length)return;
    for(const p of plans){
      if(p.relation!=='responseTo'||!p.command.p||!p.terms.length)continue;
      const t=p.terms[0];
      if(e.failures.has(t.signature))continue;
      if(this.layout)this.recall(p,t);
      if(probe)this.explore(p,e,s,t,failures/(failures+left));
    }
  }
}
