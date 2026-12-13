import type { Coherence, CoherenceClaim } from './coherence-library.ts';

// A route is a hypothesis. Only recorded returns enter a credited explanation.
// Site variables are joined inside one episode, then rebound on a different board.
export type EpisodeStep = {claims:CoherenceClaim[]; receipt:string};
export type Analogy = {
  relation:'impulse_holds_crossing'|'restore_control'|'replace_holder';
  premises:Coherence[]; control:number; target:number; start:number; end:number;
};
export type Explanation = Pick<Analogy,'relation'|'premises'> & {
  source:string; credit:string; evidence:string[];
};
export type Application = Analogy & {proof:Explanation};

function instances(steps:readonly CoherenceClaim[][]):Analogy[] {
  const found:Analogy[]=[];
  const released=new Map<number,number>();
  const powered=new Map<number,number>();
  for(const [i,claims] of steps.entries()){
    for(const {rule,sites} of claims){
      const [control,target]=sites;
      if(control===undefined)continue;
      if(rule==='C08'&&claims.some(c=>c.rule==='C22'&&c.sites[1]===control))
        powered.set(control,i);
      if(target===undefined)continue;
      const start=powered.get(control), prior=released.get(control);
      if(rule==='C26'&&start!==undefined&&start<i&&['C25','C28'].every(r=>
        claims.some(c=>c.rule===r&&c.sites[0]===control&&c.sites[1]===target))){
        found.push({relation:'impulse_holds_crossing',premises:['C22','C08','C25','C28','C26'],
          control,target,start,end:i});
      }
      if(rule==='C17'&&prior!==undefined&&prior<i){
        found.push({relation:'restore_control',premises:['C11','C17'],control,target,start:prior,end:i});
      }
      if(rule==='C11')released.set(control,i);
      if(rule==='C19'&&claims.some(c=>c.rule==='C20'&&c.sites[0]===control&&c.sites[1]===target))
        found.push({relation:'replace_holder',premises:['C19','C20'],control,target,start:i,end:i});
    }
  }
  return found;
}

export function explainSuccess(source:string, steps:readonly EpisodeStep[], credit?:string):Explanation[]{
  if(!source||!credit||steps.some(s=>!s.receipt))return [];
  const unique=new Map<string,Explanation>();
  for(const {relation,premises,start,end} of instances(steps.map(s=>s.claims))){
    if(!unique.has(relation))unique.set(relation,{relation,premises,source,credit,
      evidence:[...new Set([steps[start]!.receipt,steps[end]!.receipt])]});
  }
  return [...unique.values()];
}

// Propose transfers *before* dispatch. A match supplies provenance for a
// prediction only. It cannot replace a return, waive a guard or restore a veto.
export function otherSituations(memory:readonly Explanation[], source:string, plan:readonly CoherenceClaim[][]):Application[]{
  if(!memory.length)return [];
  return instances(plan).flatMap(candidate=>{
    const proof=memory.find(p=>p.source!==source&&p.credit&&p.evidence.length&&p.relation===candidate.relation
      &&p.premises.length===candidate.premises.length&&p.premises.every(r=>candidate.premises.includes(r)));
    return proof?[{...candidate,proof}]:[];
  });
}
