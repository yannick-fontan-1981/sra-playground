// Backward possibility, not an executable trajectory. A requirement names
// an effect, its use and a bounded set of resources. A producer yields
// predecessor effects with the same conserved resource. Consume one check
// per tested arc, even if the predecessor turns out to be impossible.
import {reasoning} from './function-relations.mjs';
const axes=[1,2,3,4],opposite=[0,2,1,4,3];

// For ordinary contact the actor follows the load or precedes it.
// Positions are hypotheses. The full transition still owns legality.
export function contactPlaces(step,target,dir,polarity){
  const from=step[opposite[dir]]?.[target];
  if(!(from>=0)||!(target>=0))return;
  const actor=polarity===1?step[opposite[dir]][from]:target;
  const next=polarity===1?from:step[dir]?.[target];
  if(!(actor>=0&&next>=0)||Math.abs(polarity)!==1)return;
  return {from,actor,next,target,dir};
}

// Sources are identities, not places. Two effects at distinct sites at
// the same time require distinct witnesses. A truncated expansion is open.
export function suppliers(demands,predecessor,budget,brain,record){
  const rows=[],fields=[];
  const before=budget.tests;
  function finish(status,extra={}){
    return {status,rows,fields,checks:before-budget.tests,...extra};
  }
  if(!demands.length||demands.length>12)return finish('unbound');
  for(const request of demands){
    const {site,stock}=request;
    if(!stock.length||stock.length>12||site==null)return finish('unbound');
    const seen=new Map([[site,0]]),pending=[site];
    for(let j=0;j<pending.length;j++){
      const target=pending[j];
      for(const d of axes){
        if(budget.tests<1||seen.size>400)return finish('limited');
        budget.tests--;
        const x=predecessor(request,target,d);
        if(x==null||seen.has(x))continue;
        seen.set(x,seen.get(target)+1);
        pending.push(x);
      }
    }
    record?.(request,seen);
    const eligible=stock.filter(t=>seen.has(t.at));
    fields.push({site,size:seen.size,options:eligible.map(t=>[t.id,seen.get(t.at)])});
    rows.push(eligible.map(t=>t.id));
  }
  const empty=rows.flatMap((r,i)=>r.length?[]:[i]);
  if(empty.length)return finish('missing',{empty});
  if(new Set(rows.flat()).size>12)return finish('unbound');
  const chosen=brain.infer('compatible',new Set(['permitted','exclusive']),
    {'coupling.domains':rows},'distinct-sources-of-effects');
  if(chosen?.length===rows.length&&new Set(chosen).size===chosen.length&&
    chosen.every((v,i)=>rows[i].includes(v)))return finish('possible',{chosen});
  const deficit=brain.infer('shortage',new Set(['holders','simultaneous']),
    {domains:rows},'remaining-joint-shortage');
  return deficit>0?finish('missing',{deficit}):finish('open');
}

function tasks(m){
  let uid=0;
  return m.g.cargo.flatMap((group,holder)=>{
    const stock=m.state.boxes[holder].map(at=>({id:uid++,at}));
    return group.sites.map(site=>({site,holder,stock}));
  });
}

function realize(m,demands,laws,budget,brain,options){
  const {g,rules}=m;
  // A local hypothesis about material surfaces. It neglects the need
  // to bring the lending body there and opens every gate. In particular,
  // the layer numbers and permissions may themselves need revision.
  function capable(x,i){
    const material=g.owners[x];
    if(material==null||material<0)return false;
    if(material===i)return true;
    const permits=rules.supports[i];
    if(!permits)return true;
    return permits.some(t=>t.role!=='ground'&&(options.freeSupport||t.layer===material));
  }
  function before({holder:i},target,d){
    const t=contactPlaces(g.step,target,d,laws[i]);
    if(t&&[t.from,t.actor,t.next,t.target].every(x=>capable(x,i)))return t.from;
  }
  return {...suppliers(demands,before,budget,brain),laws};
}

// The polarity inferred from a diagram is a convention, not a law. A
// rejected assignment can warrant reversing the reading convention on
// the common tangent. Preserve relative order, type, colour identities,
// support permissions and both physical hypotheses until actual contact.
export function contactFrame(m,q,budget,options){
  const {rules,signs}=m;
  if(rules.agentOnly||options.uniformPush)return;
  const demands=tasks(m);
  if(!demands.length||!demands.some(r=>!r.stock.some(x=>x.at===r.site)))return;
  const brain=reasoning(q,options);
  const original=realize(m,demands,rules.laws.slice(),budget,brain,options);
  const report={demands,original,events:brain.events};
  if(original.status!=='missing')return report;
  const losses=original.empty??[];
  const disputed=[...new Set(losses.map(j=>demands[j].holder))];
  const axis=disputed.length&&signs[disputed[0]]?.axis;
  if(!axis||!disputed.every(i=>signs[i]?.axis&&
      signs[i].axis.some((v,k)=>v&&axis[k])))return report;
  const related=signs.flatMap((sign,i)=>
    sign?.axis.some((v,k)=>v&&axis[k])&&(!options.localContact||disputed.includes(i))?[i]:[]);
  const reverse=rules.laws.map((v,i)=>related.includes(i)?-v:v);
  const candidate=realize(m,demands,reverse,budget,brain,options);
  Object.assign(report,{disputed,related,candidate});
  if(candidate.status!=='possible')return report;
  report.proposed=reverse;
  return report;
}
