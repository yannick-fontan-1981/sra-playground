// Missing rules and locally refuted rules do not have the same standing.
// Count only trials on which at least one law predicted the observed
// successor and at least one law predicted a different successor.
import {identify} from './processes.mjs';
import {codeOf,projection} from './role-dynamics.mjs';
import {move} from './scene.mjs';
import {translateSequence} from './course-sufficiency.mjs';
import {contrasts} from './contrast-projects.mjs';
import {agrees} from './public-learner.mjs';

export class LawTrials{
  constructor(){this.reset()}
  reset(){
    this.member=this.prepared=undefined;
    this.roles=[];
  }
  begin(m){
    if(this.member!==m){this.reset();this.member=m}
    if(!m)return;
    for(const [i,rules]of m.candidates.entries()){
      if(this.roles[i]?.rules===rules)continue;
      const active=m.live[i].map(codeOf);
      this.roles[i]={rules,history:new Map(rules.map(r=>{
        const law=codeOf(r);
        return [law,{omitted:!active.includes(law),correct:0,refuted:0}];
      }))};
    }
  }
  expect(model,forecast){
    this.prepared=undefined;
    if(!model||this.member!==model||!forecast||!move(forecast.op))return;
    const actor=model.state.turn,role=this.roles[actor];
    if(!role||role.rules!==forecast.list||forecast.source!==identify(model.state))return;
    const rows=forecast.projections.map((p,i)=>[codeOf(forecast.list[i]),identify(p.state)]);
    if(new Set(rows.map(r=>r[1])).size>1)this.prepared={actor,role,rows};
  }
  receive(m,credit){
    const t=this.prepared;
    this.prepared=undefined;
    if(credit||!m||m!==this.member){this.reset();return}
    if(!t||t.role.rules!==m.candidates[t.actor])return;
    const after=identify(m.state);
    if(!t.rows.some(r=>r[1]===after))return;
    for(const [law,state]of t.rows){
      const h=t.role.history.get(law);
      h[state===after?'correct':'refuted']++;
    }
    return {actor:t.actor,matched:t.rows.filter(r=>r[1]===after).map(r=>r[0])};
  }
  facts(actor,law){
    const fact=this.roles[actor]?.history.get(law);
    if(fact)return {...fact};
  }
}

// Before taking a detour, ask when the proposed rule would first
// change a reading along the contemplated operations. A third unexplored
// participant or a dangerous transition leaves the comparison open.
export function firstTest(m,ops,actor,law,limit){
  let cost=0,state=m.state;
  const ended=status=>({status,cost});
  const rules=m.candidates[actor].filter(t=>codeOf(t)===law);
  if(rules.length!==1||!ops?.length)return ended('missing');
  for(const [i,d]of ops.entries()){
    const used=move(d)?state.turn:undefined;
    const active=used==null?[{}]:m.live[used];
    const probe=used===actor;
    if(cost+active.length+(+probe)>limit)return ended('limited');
    const variants=active.map(rule=>projection(m.g,state,d,rule));
    cost+=active.length;
    if(variants.some(t=>t.risk))return ended('risky');
    const readings=new Set(variants.map(t=>identify(t.state)));
    if(probe){
      const other=projection(m.g,state,d,rules[0]);
      cost++;
      if(other.risk)return ended('risky');
      if(!readings.has(identify(other.state)))return {...ended('separable'),at:i+1};
    }
    if(readings.size!==1)return ended('branched');
    state=variants[0].state;
  }
  return ended('same');
}

export function reconsiderLaw({candidate,ordinary,menu,remaining},base,history,mode){
  const report=(status,prefer=false,details={})=>({status,prefer,cost:0,...details});
  if(!candidate)return report('no offer');
  if(!ordinary)return report('available',true);
  if(agrees(ordinary.command,candidate.command))return report('same');
  if(ordinary.terminal||candidate.proof.project.intent!=='complete')return report('committed');
  const m=base.model,t=candidate.proof.trajectory;
  if(!m||!base.plan?.path)return report('missing');
  const allowance=Math.min(2048,base.budget.branches);
  const study=contrasts(m,t,menu,remaining,allowance);
  const data={cost:study.cost,initial:study.original?.status};
  if(study.status!=='measured'||study.original.status!=='miss')return report('open',false,data);
  // A goal substitution alone is a different explanation.
  if(!study.shared||study.goal?.status!=='miss')return report('different objective',false,data);
  const found=study.tests.filter(r=>r.movement.status==='common');
  if(found.length!==1)return report(found.length?'multiple':'none',false,data);
  const {actor,law,movement}=found[0];
  const record=history.facts(actor,law);
  const planned=firstTest(m,translateSequence(t,m),actor,law,allowance-data.cost);
  const held=firstTest(m,base.plan.path,actor,law,allowance-data.cost-planned.cost);
  const possible=!!record&&record.omitted&&record.refuted===0;
  const earlier=planned.status==='separable'&&(held.status==='same'||held.status==='separable'&&held.at>planned.at);
  const useful=possible&&earlier;
  const prefer=mode==='optimistic'||mode==='credible'&&possible||mode==='earlier'&&useful;
  return report(useful?'earlier':possible?'admissible':'unsupported',prefer,
    {actor,law,record,planned,held,remaining:movement.last,cost:data.cost+planned.cost+held.cost});
}
