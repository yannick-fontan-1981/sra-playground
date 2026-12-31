// Predict an effective action, including one imposed by another agent.
// Nothing here sees a proposed rationale or sends a command.
import {contains,scan} from '../../factors/scene.mjs';
import {predictElsewhere,resolveElsewhere} from './distributed-contact.mjs';
import {project,settle} from '../atlas/address-reader.mjs';
import {residual} from '../atlas/address-intent.mjs';
import {forecast,adjust} from '../atlas/address-conditions.mjs';
import {focus} from '../atlas/conditional-argument.mjs';
import {witness} from '../atlas/correspondence-facts.mjs';
import {canonical} from './knowledge.mjs';

const point=(p,q)=>p&&q&&p[0]===q[0]&&p[1]===q[1];
const indices=n=>Array.from({length:n},(_,i)=>i);
const status=(value,expected=true)=>value===undefined?'unmeasured':
  value===expected?'confirmed':'contradicted';
const locate=(shapes,p)=>p?shapes.findIndex(t=>contains(t.bbox,p)):-1;

function anticipateContact(x,s,command,cost,parts){
  const target=locate(x.field.points,command.p);
  const whole=project(x,s,target,cost);
  const facts=forecast(x,whole??(parts&&{target:parts.target,p:parts.p,origin:parts.origin,
    claims:parts.claims,partial:true}),cost);
  if(!facts)return;
  const {origin,p,claims,condition}=facts;
  const test=!x.links;
  const rival=predictElsewhere(x,s,facts,cost);
  return {facts,test,...rival&&{rival},view:{change:'arrival',...rival&&{parallel:rival.view},target,from:origin,to:p,materials:claims.length,
    alternatives:['stationary','reconfiguration'],...condition&&{receiver:condition.receiver,
      possibleResponses:condition.models.map(m=>[m.requires,m.change])}}};
}
function readContact(x,before,after,{facts,rival},cost,parts){
  let {target}=facts;
  let claims=facts.claims;
  let {displaced,values,retained,lack}=facts.partial?{values:[]}:settle(x,claims,before,after,cost);
  const recovered=!displaced&&!lack&&parts?.retained?.length;
  if(recovered){
    retained=x.tracks.filter(t=>parts.retained.includes(t.id));
    claims=parts.claims;
    displaced=retained.length>0;
  }
  if(lack)return {status:'unmeasured',stop:lack};
  const comparison=rival&&resolveElsewhere(x,before,after,facts,rival,{values,displaced},cost);
  const detail=comparison?{parallel:comparison.record}:{};
  if(comparison?.stop&&!x.distributed.observe)return {status:'unmeasured',stop:comparison.stop,...detail};
  if(comparison?.relocate){
    ({target,claims,retained}=comparison.relocate);
    displaced=true;
  }
  // Arrival elsewhere gives no independent evidence of a pickup at the address.
  const condition=comparison?.relocate?undefined:adjust(x,after,facts,displaced,cost,{});
  if(!displaced){
    if(!values.some(t=>t.stationary))return {status:'unmeasured',stop:'lost-carrier',...detail};
    if(!x.forbidden.has(x.where))x.forbidden.set(x.where,new Set());
    x.forbidden.get(x.where).add(target);
    return {status:'contradicted',revision:'local-refusal',from:x.where,to:target,condition,...detail};
  }
  x.links++;
  x.spent.add(x.where);
  x.visited.add(target);
  x.where=target;
  x.tracks=retained.map(t=>({...t,anchor:claims.find(k=>k.id===t.id).h.destination}));
  const previous=x.scope,marks=residual(x,after,cost);
  return {status:comparison?.record.status==='contradicted'&&!x.distributed.observe?'contradicted':'confirmed',
    at:target,retained:x.tracks.length,...detail,
    ...recovered&&{continuity:'predicted-material'},
    residue:x.scope,markTest:marks.lack??'measured',condition,
    ...x.scope!==previous&&{revision:x.scope==='trail'?'distinguishing-mark':'no-lasting-mark'}};
}

const patterns=[[1,1,0,0],[1,0,1,0],[0,0,1,1]];
const outcomes=['exchange','retain','unchanged'];
function anticipateExchange(x,s,command){
  const {members,holes}=x.e;
  const moved=x.bindings;
  if(!command.p){
    if(moved.length===members.length)return {test:true,view:{change:'credit'}};
    return;
  }
  const source=members.findIndex(t=>point(t.p,command.p));
  const target=holes.findIndex(t=>point(t.p,command.p));
  const free=(d,i)=>i>=0&&!moved.some(t=>t[d]===i);
  if(!x.held){
    const pick=free(0,source)?[0,source]:free(1,target)?[1,target]:null;
    if(pick)return {pick,test:!moved.length,view:{change:'enclosure',at:command.p,pick}};
    return;
  }
  const i=x.held[0]===0?x.held[1]:source,j=x.held[0]===1?x.held[1]:target;
  if(!free(0,i)||!free(1,j))return;
  return {pair:[i,j],test:!moved.length,view:{change:'delivery',pair:[i,j],
    from:members[i].p,to:holes[j].p,alternatives:outcomes,expected:x.response}};
}
function refute(predicted,found,cost){
  if(!cost.assess(1,predicted.length*found.length))return;
  if(!cost.q)return predicted.map(t=>t.findIndex((v,i)=>v!==found[i]));
  return cost.q.ask('evidence.counterexample',{'evidence.forecasts':predicted,
    'evidence.return':found,'evidence.measured':indices(found.length)},'verify-effect').value;
}
function readExchange(x,before,after,receipt,cost){
  const {view,pick,pair}=receipt;
  if(view.change==='credit')return {status:'contradicted',revision:'satisfied-without-credit',stop:'credit-missing'};
  if(pick){
    const cue=focus(before.rows,view.at,after,cost);
    if(!cue.holder)return {status:'unmeasured',stop:cue.lack};
    x.held=pick;
    return {status:'confirmed',selected:pick,changed:cue.holder.changed};
  }
  const {members,holes}=x.e,[i,j]=pair;
  const at=(t,p)=>after.kinds.get(t.kind)?.some(v=>point(v.p,p))??false;
  const a=members[i],b=holes[j];
  if(!cost.assess(0,4*after.objects.length))return {status:'unmeasured',stop:'return-limit'};
  const actual=[at(a,b.p),at(b,a.p),at(a,a.p),at(b,b.p)].map(Number);
  const conflicts=refute(patterns,actual,cost);
  if(!conflicts)return {status:'unmeasured',stop:'no-comparison'};
  const law=outcomes[conflicts.indexOf(-1)];
  if(!law)return {status:'unmeasured',actual,stop:'no-recognized-effect'};
  if(law==='unchanged')return {status:'contradicted',actual,stop:'delivery-refused'};
  const prev=x.response;
  x.response=prev&&prev!==law?'variable':law;
  x.held=null;
  x.bindings.push(pair);
  const reading=witness(x,after.rows,cost);
  return {status:'confirmed',actual,delivered:pair,physical:law,
    previousLaw:prev,changes:reading?.frontiers?.map(t=>t.changes)??[],
    ...prev!==law&&{revision:prev?'variable-effect':'measured-transfer'}};
}

function anticipateMatch(x,s,command,cost){
  const {field:f,alternatives,scopes}=x;
  if(!command.p)return;
  const where=f.boxes.findIndex(box=>contains(box,command.p));
  if(where<0)return;
  const variants=[];
  const present=f.values;
  for(const t of alternatives)for(const scope of scopes){
    if(x.alive&&!x.alive.has(canonical([t,scope])))continue;
    if(!cost.assess(0,t.length))return;
    const sites=t.flatMap((v,i)=>v!==present[i]&&(scope==='contact'&&i===where||
      scope==='global'||scope==='same-reading'&&present[i]===present[where])?[i]:[]);
    const chosen=new Set(sites);
    variants.push({t,scope,sites,expected:present.map((v,i)=>chosen.has(i)?t[i]:v)});
  }
  if(!variants.length)return;
  return {variants,view:{change:'local-repair',where,
    alternatives:variants.map(t=>({scope:t.scope,sites:t.sites}))}};
}
function readMatch(x,before,after,{variants,view},cost){
  const seen=[];
  for(const [a,b,u,v] of x.field.boxes){
    const val=after.rows[b]?.[a];
    if(val==null||!cost.assess(0,(v-b+1)*(u-a+1)))return {status:'unmeasured',stop:'lost-pattern'};
    for(let y=b;y<=v;y++)for(let z=a;z<=u;z++)if(after.rows[y][z]!==val)
      return {status:'unmeasured',stop:'nonuniform-cell'};
    seen.push(val);
  }
  const changed=indices(seen.length).filter(i=>seen[i]!==x.field.values[i]);
  const contradictions=refute(variants.map(t=>t.expected),seen,cost);
  if(!contradictions)return {status:'unmeasured',stop:'no-contrast'};
  const remains=variants.filter((t,i)=>contradictions[i]===-1);
  const repaired=changed.includes(view.where)&&variants.some(t=>seen[view.where]===t.t[view.where]);
  const result={status:status(repaired),changed,remaining:remains.length,previous:variants.length};
  if(!remains.length||!changed.length)return {...result,stop:changed.length?'unexplained-result':'no-change'};
  x.field.values=seen;
  x.scopes=[...new Set(remains.map(t=>t.scope))];
  x.alternatives=[...new Set(remains.map(t=>t.t))];
  x.alive=new Set(remains.map(t=>canonical([t.t,t.scope])));
  return {...result,scope:x.scopes,...remains.length<variants.length&&{revision:'affected-subset'}};
}

const operations={
  contact:[anticipateContact,readContact],
  exchange:[anticipateExchange,readExchange],
  match:[anticipateMatch,readMatch]
};
export function predict(state,command,cost,extensions){
  const results=[];
  for(const [k,x] of state.available){
    const extended=extensions?.measurements?.[k]?.[0];
    const t=extended?extended(x,state.scene,command,cost,operations[k]?.[0]):operations[k][0](x,state.scene,command,cost);
    if(t)results.push({key:k,...t});
  }
  return results;
}
export function revise(state,receipts,response,cost,extensions){
  if(response.credit)return receipts.map(t=>({relation:t.key,
    status:t.view.change==='credit'?'confirmed':'unmeasured',terminal:true}));
  const after=scan(response.frame),reads=[];
  for(const [k,x]of state.available){
    const t=receipts.find(r=>r.key===k);
    const extended=extensions?.measurements?.[k]?.[1];
    const out=!t?{status:'unmeasured',stop:'unbound-effective-action'}:
      extended?extended(x,state.scene,after,t,cost,operations[k]?.[1],response.menu):
        operations[k][1](x,state.scene,after,t,cost);
    if(out.stop)state.available.delete(k);
    reads.push({relation:k,...out});
  }
  state.scene=after;
  return reads;
}
