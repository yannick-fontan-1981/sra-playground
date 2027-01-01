// A missing operation can be an effect of a different operation.
// We ask for a geometric witness for the final motion into a contact.
// Failure refutes only this local explanation, never reachability.
import {services} from './access-cuts.mjs';
import {explore,meter,search} from './surface-search.mjs';
import {reaches} from './motion-bounds.mjs';

const inverse=[0,2,1,4,3];
const fixed=(s,p)=>s.crates.includes(p)||s.threats.includes(p)||
  s.mirrors.includes(p)||!!s.covered?.includes(p);

// A pull needs a free exit beyond the site, a push needs a stance
// behind the load. Treat water and currently closed ways optimistically.
export function possibleStroke(g,p,laws){
  const pass=i=>i>=0&&!g.wall[i];
  if(!laws.length||laws.some(row=>!row.length))return true;
  for(const row of laws)for(const op of row){
    if(op.permute||op.area||!op.translation||!op.axial||!op.from?.[0])return true;
    for(let d=1;d<=4;d++){
      const source=g.step[inverse[d]][p];
      if(pass(source)&&pass(op.from[0]<0?g.step[d][p]:g.step[inverse[d]][source]))return true;
    }
  }
  return false;
}

// A closing surface propagates motion along a continuous occupied
// line. Binding the input and that line does not predict it can be
// realized. Only the existing full transition model can accept a plan.
export function opportunities(g,p,capacity,ledger,options={}){
  const candidates=[];
  for(const t of g.gates){
    const c=t.condition;
    if(!t.dir||!t.reversed||t.submerged||c?.op!=='all'||!c.plates.length)continue;
    const line=[];
    let site=t.i;
    while(site!==p&&site>=0&&!g.wall[site]&&line.length<capacity){
      if(!ledger.pay(1))return;
      line.push(site);
      site=g.step[t.dir][site];
    }
    if(!line.length||site!==p)continue;
    const contacts=[...new Set([...line,...c.plates])];
    if(contacts.length>capacity||contacts.includes(p))continue;
    candidates.push({origin:t.i,dir:t.dir,line,controls:c.plates,
      needs:options.withoutTrain?c.plates:options.withoutSwitch?line:contacts});
  }
  return candidates;
}

export function preparation(g,obligations,sites,settings={}){
  const scale=g.w+g.h;
  const distance=(a,b)=>Math.abs(a%g.w-b%g.w)+Math.abs(Math.floor(a/g.w)-Math.floor(b/g.w));
  const due=obligations.map(t=>t.target);
  return z=>{
    const agent=z.agents[z.turn],stock=[...z.crates,...z.mirrors,...z.threats];
    const waiting=obligations.filter(o=>!fixed(z,o.target));
    if(!waiting.length)return Math.min(...sites.map(p=>distance(agent,p)));
    let best=Infinity;
    for(const {target,candidates}of waiting){
      if(settings.withoutCause||!candidates.length){
        best=Math.min(best,distance(agent,target));
        continue;
      }
      for(const {needs}of candidates){
        const vacant=needs.filter(p=>!fixed(z,p)&&!z.agents.includes(p));
        const free=[...stock,...z.agents].filter(i=>!needs.includes(i)&&!due.includes(i));
        const bill=vacant.reduce((v,p)=>v+Math.min(scale,...free.map(t=>distance(t,p))),0);
        const approach=Math.min(...(vacant.length?vacant:needs).map(p=>distance(p,agent)));
        // As in the contact rank, one completed function is worth one
        // map span. Divide that span over the prerequisites of a cause.
        const placement=settings.withoutAssembly?0:scale*vacant.length/needs.length;
        best=Math.min(best,placement+bill+approach);
      }
    }
    return waiting.length*scale+best;
  };
}

export function indirect(g,x,need,ctx,ledger,settings){
  const s=x.state,{sites}=need;
  if(need.task.law.sample!=null||sites.length!==s.agents.length||
    !g.gates.length||ctx.cost.budget.walks<2||ctx.cost.available<8)return;
  const part=meter(ctx.cost,true);
  const possible=[...new Set(g.conditions.filter(c=>c.op==='all'&&c.linked.length)
    .flatMap(c=>c.plates))];
  if(!possible.length||!part.pay(possible.length*8*x.laws.flat().length))return;
  const missing=possible.filter(p=>!fixed(s,p)&&!possibleStroke(g,p,x.laws));
  if(!missing.length)return;
  const required=services(g,s,sites,part,settings);
  if(!required?.length)return;
  const obligations=[];
  for(const target of missing){
    const binding=required.find(o=>o.plates.includes(target)&&o.gate.condition.op==='all');
    if(!binding)continue;
    const capacity=s.crates.length+s.agents.length+s.threats.length+s.mirrors.length;
    const candidates=opportunities(g,target,capacity,part,settings);
    if(!candidates)return;
    obligations.push({target,access:binding.sites,candidates});
  }
  if(!obligations.length)return;
  const unknown=obligations.filter(t=>!t.candidates.length).map(t=>t.target);
  const report=ledger.stats.indirect={obligations,unknown};
  let legs;
  if(unknown.length&&need.further&&!settings.noDiscovery){
    // No actuation in the current description reaches the contact.
    // Price an available experiment before committing the search budget.
    const {task,sites:probe}=need.further;
    report.probe=probe;
    legs=search(g,x,{task,sites:probe,demand:{barriers:[]}},ctx,part,settings);
  }else if(obligations.some(t=>t.candidates.length)&&!settings.noPreparation&&part.open()){
    const rank=preparation(g,obligations,sites,settings);
    legs=explore(g,x,x.laws,ctx,part,settings,rank,z=>reaches(z,sites))?.legs;
  }
  Object.assign(report,part.stats,{length:legs?.length??0});
  ledger.stats.expanded+=part.stats.expanded;
  ledger.stats.transitions+=part.stats.transitions;
  if(!settings.traceOnly)return legs;
}