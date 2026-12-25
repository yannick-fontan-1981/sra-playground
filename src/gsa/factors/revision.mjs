// Ask whether a recent change created an opportunity to act. A local
// response, a response caused by the preparation and a desirable response
// are different questions. Do not claim the latter two from mere motion.
import {encode,predict} from './induction.mjs';
import {sheet,address,attributes,update,terms,questions,outcome,validateRewrite} from './substrate.mjs';
export function opinions(models,bits){
  const answer={};
  for(const k of questions){
    const path=[];
    const value=predict(models[k],bits,path,terms);
    answer[k]={value,path};
  }
  return answer;
}
const measured=['effect','insert','copy','remote'];
export class Revision{
  constructor(packet,options={}){
    this.models=validateRewrite(packet);this.options=options;
    this.counts={read:0,chosen:0,prepared:0,predicted:0,correct:0,wrong:0};
    this.boundary();
  }
  boundary(){this.book=undefined;this.history=new Map()}
  restore(){this.book=undefined}
  offer(scene,plans){
    const book=this.book??=sheet(scene);
    for(const plan of plans){
      const q=address(book,scene,plan.command);
      if(!q)continue;
      const facts=attributes(q),bits=encode(facts,terms),forecast=opinions(this.models,bits);
      const {effect,necessary,preferred}=forecast;
      const value=q.content[q.site.id],kind=(q.carrier&&plan.command.d!==5?q.carrier.kind:plan.command.d)+'/'+value;
      const past=this.history.get(kind)??{yes:0,no:0};
      const n=past.yes+past.no;
      // A local interpretation needs a stable majority as a reference.
      // A changed display may simply have redrawn every candidate.
      const local=q.previous&&2*q.previous.edits.length<q.content.length;
      const useful=!!facts.alteredRemotely&&(this.options.global||local)&&(this.options.noNecessity||necessary.value>.5);
      const base=this.options.noPairing?0:preferred.value-.5;
      const change=useful?(this.options.noNecessity?.25:(necessary.value-.5)*Math.max(.5,effect.value)):0;
      const response=this.options.noExperience?0:(past.yes-past.no)/(2+n);
      const gain=this.options.free?(base+2*change)/(1+n)+response:
        useful?2*change+Math.min(0,response):0;
      const rate=this.options.observing?0:.8;
      const delta=gain*rate;
      this.counts.read++;
      plan.utility+=delta;
      plan.rewrite={q,kind,details:{site:q.site.p,bits,forecast,past:{...past},delta,useful}};
    }
  }
  bind(plan,ask){
    const r=plan.rewrite;
    if(!r)return;
    const {q,details}=r;
    this.counts.chosen++;if(details.useful)this.counts.prepared++;
    for(const k of measured){
      const {value}=details.forecast[k];
      if(Math.abs(value-.5)<.15)continue;
      this.counts.predicted++;
      ask('rewrite/'+k,null,value>.5,'the observed site or another member responds differently',n=>{
        const effects=r.actual??=outcome(q,n);
        const yes=effects[k];
        this.counts[yes===(value>.5)?'correct':'wrong']++;
        return yes;
      });
    }
  }
  observe(p,n){
    if(!n)return;
    const r=p.plan.rewrite;
    let result;
    if(r){
      result=r.actual=outcome(r.q,n);
      const past=this.history.get(r.kind)??{yes:0,no:0};
      past[result.effect?'yes':'no']++;this.history.set(r.kind,past);
    }
    update(this.book,p.s,p.c,n);
    return result;
  }
}
