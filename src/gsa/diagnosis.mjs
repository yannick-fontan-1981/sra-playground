// A symptom selects a discriminating test. It never certifies its own
// explanation. Trial, public return and alternative remain linked.
const tests = {
  tracking: ['perception','change-segmentation','occlusion-or-tracker'],
  orientation: ['perception','reverse-symmetric-axis','unavailable-attachment'],
  alias: ['representation','add-context','uncertain-transition'],
  law: ['representation','split-precondition','noise-or-occlusion'],
  premise: ['reasoning','check-necessary-contact','alternate-force'],
  forecast: ['reasoning','compare-successors','invalid-premise'],
  import: ['transfer','withhold-donor','new-local-exception'],
  cycle: ['planning','leave-cycle','necessary-repetition'],
  horizon: ['planning','compress-preparation','infeasible-goal'],
  exhausted: ['planning','decompose-goal','missing-operator'],
  inert: ['execution','audit-command','blocked-or-delayed'],
  stale: ['execution','rebind-observation','other-speaker'],
};
export class Diagnosis {
  constructor() {
    this.counts={};
    this.boundary();
  }
  boundary(){
    this.transitions=new Map();
    this.visits=new Set();
    this.returning=0;
    this.abstentions=0;
    this.records=[];
    this.reports=new Map();
  }
  // A caller with a structural impasse can request the same review before
  // any command has been chosen. The proposed repair is not a witness.
  impasse(reason,ref,details) {
    if(!Object.hasOwn(tests,reason)||!ref)throw Error('Unbound diagnostic');
    const [organ,test,alternative]=tests[reason];
    const record={organ,reason,test,alternative,ref,details};
    this.records.push(record);
    this.counts[reason]=(this.counts[reason]??0)+1;
    return record;
  }
  // Report a model comparison once, even if several plans reuse it.
  investigate(reason,ref,details){
    const key=[reason,ref,JSON.stringify(details)].join('/');
    if(!this.reports.has(key))this.reports.set(key,this.impasse(reason,ref,details));
    return this.reports.get(key);
  }
  observe({trial,credit,changed,outcome,from,to,after,review={}}){
    if(credit)return [];
    const start=this.records.length;
    const cite=(reason,data)=>this.impasse(reason,after,{before:trial.source,seq:trial.seq,...data});
    const w=trial.expectations?.world;
    const a=w?.analogy;
    if(review.unresolved&&w?.tests?.some(t=>t.kind==='motion'))
      cite('tracking',{unresolved:review.unresolved});
    if(review.refuted)cite('law',{refuted:review.refuted});
    if(trial.prediction&&outcome==='refuted')cite('forecast',{author:trial.strategy});
    if(!changed&&trial.prediction&&outcome!=='confirmed')
      cite('inert',{command:trial.command});
    if(a?.sources>0){
      for(const [kind,hit]of Object.entries(review.analogy??{})){
        const t=a.tests?.[kind];
        if(!t||typeof hit!=='boolean')continue;
        const loss=p=>(p-Number(hit))**2;
        const excess=loss(t.adaptive)-loss(t.local);
        if(excess>1e-9)cite('import',{kind,excess});
      }
    }
    this.abstentions=!trial.prediction&&!trial.proposals?.length?this.abstentions+1:0;
    if(this.abstentions===4)cite('exhausted',{withoutPlan:this.abstentions});
    if(from&&to){
      const key=from+'/'+trial.command;
      const prior=this.transitions.get(key);
      if(prior&&prior.to!==to)cite('alias',{previous:prior.ref,command:trial.command});
      this.transitions.set(key,{to,ref:after});
      this.visits.add(from);
      // Count witnessed closed walks, not mere absence of victory or
      // an unfamiliar successor. A confirmed plan may legitimately loop.
      this.returning=prior?.to===to&&this.visits.has(to)&&!trial.prediction?this.returning+1:0;
      if(this.returning===2)cite('cycle',{previous:prior.ref,command:trial.command});
    }
    return this.records.slice(start);
  }
  flush(){
    const batch=this.records;
    this.records=[];
    return batch;
  }
}
