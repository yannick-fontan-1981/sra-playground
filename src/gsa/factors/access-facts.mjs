// HID side of a join. Project public observations and one already-paid
// command onto the addresses of a question. Never accept a proposed truth,
// beneficiary index, path, next reading or a choice from its consumer.
import {images} from './processes.mjs';
import {agrees} from './public-learner.mjs';
import {center,precondition,permits,evidenceFor,movement} from '../knowledge/atlas/access-premises.mjs';

const at=p=>p?.join(',');
const index=g=>new Map(g.cells.map((t,i)=>[at(t.source),i]));
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);

// Identifiers are local join keys. Geometric identities, bindings, feedback
// and law domains can all be different for the two readers.
export function sight(m,map,addresses,trial,limit=128){
  const cost={checks:0,projections:0,branches:0};
  const rows=[];
  if(!m||!addresses.length)return {rows,cost};
  const {g,state:s}=m,site=index(g);
  let reflections;
  for(const request of addresses){
    const origin=site.get(at(request.origin)),via=site.get(at(request.via)),beyond=site.get(at(request.beyond));
    if(origin==null||via==null||beyond==null)continue;
    const actor=s.agents.indexOf(origin);
    if(actor<0||s.agents.lastIndexOf(origin)!==actor)continue;
    const need=precondition(m,actor,via);
    if(!need||need.kind!=='surface')continue;
    const n=need.gate?.condition?.plates.length??1;
    if(cost.checks+n+2>limit){cost.limited=true;break}
    cost.checks+=n+2;
    const reading=evidenceFor(m,s,need,{map});
    let shadow;
    if(s.mirrors.length){
      // A visible reflection may coincide with a still usable position.
      // This is a *possible* overlay, not evidence of the current opening.
      if(!reflections){
        const charge=2*s.mirrors.length*Math.max(g.w,g.h);
        if(cost.checks+charge<=limit){
          cost.checks+=charge;
          reflections=images(g,s,true);
        }else cost.imageLimited=true;
      }
      const candidates=reflections?.filter(t=>t.to===via)??[];
      if(candidates.length===1)shadow={source:center(g,candidates[0].from),axis:center(g,candidates[0].i),
        participant:candidates[0].from===origin};
    }
    const row={id:request.id,actor,position:center(g,origin),via:center(g,via),beyond:center(g,beyond),
      ...reading,...shadow&&{shadow},predictions:[]};
    const f=trial?.forecast;
    if(f&&f.indices.length<=limit-cost.checks){
      cost.checks+=f.indices.length;
      for(const i of f.indices){
        const {state,risk}=f.projections[i];
        row.predictions.push({op:f.op,command:trial.command,law:i,position:center(g,state.agents[actor]),
          progress:movement(m,need,beyond,state),open:permits(m,state,need),coverage:risk?'partial':'live'});
      }
    }
    rows.push(row);
  }
  return {rows,cost};
}
export const address=({id,origin,via,beyond})=>({id,origin,via,beyond});
const contacts=xs=>xs.map(s=>[at(s.at),s.kind,s.present].join('/')).sort();
export const sameSupports=(a,b)=>a?.length>0&&b?.length>0&&
  a.every(s=>s.present!=null)&&b.every(s=>s.present!=null)&&same(contacts(a),contacts(b));
export function relate(item,other){
  if(!other||item.id!==other.id||at(item.via)!==at(other.via)||at(item.origin)!==at(other.position)||
     at(item.beyond)!==at(other.beyond))return 'unbound';
  if(!item.supports?.length||!other.supports?.length)return 'unmeasured';
  if(!sameSupports(item.supports,other.supports)){
    const p=item.supports.some(a=>a.present!=null&&other.supports.some(b=>
      b.kind===a.kind&&at(a.at)===at(b.at)&&b.present!=null&&b.present!==a.present));
    return p?'disputed-support':'unmeasured';
  }
  if(typeof other.open!=='boolean')return 'unmeasured';
  if(other.open!==item.modeled)return 'disputed-law';
  return item.open==null?'supplemented':item.open===other.open?'confirmed':'disputed-mark';
}
export function disagreement(a,b){
  // Each vote must concern the same command and cover its own law domain.
  if(!a.length||!b.length||[...a,...b].some(r=>r.coverage!=='live'||!agrees(r.command,a[0].command)))return;
  const agree=(x,y)=>at(x.position)===at(y.position)&&x.open===y.open;
  if(a.every(x=>b.every(y=>!agree(x,y))))return true;
  if(a.every(x=>b.some(y=>agree(x,y)))&&b.every(x=>a.some(y=>agree(x,y))))return false;
}
