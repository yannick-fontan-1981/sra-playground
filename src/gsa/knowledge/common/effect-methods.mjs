// Backward requests and forward proofs share the same finite set of
// observations. A supplier may describe one effect and its premises.
// It cannot request another supplier, nominate an action, or see a plan.
import {generation} from './generation.mjs';
import {outlook} from './method-outlook.mjs';
import {canonical} from './knowledge.mjs';

const stamp=canonical;
const textOrder=(a,b)=>a<b?-1:a>b?1:0;
const vectorOrder=(a,b)=>{
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];
  return 0;
};
const cmp=(a,b)=>vectorOrder(a.score,b.score)||textOrder(a.signature,b.signature);
const width=32;
export function resolveEffects({goal,providers,evident,capacity,remaining,cost,keep=0,
    loose=false,greedy=false,reverse=false,masked=false,horizon=null}){
  const meter=generation(cost,'methods');
  const records=new Map(),pending=[],edges=[],trace=[];
  const proof={goal,queries:trace,work:meter.stats,ready:[],plans:0};
  const result={proof};
  const fail=reason=>{proof.stop=reason;return result};
  if(providers.length>width||!meter.spend('inspected',providers.length))
    return fail('index-limit');
  // The physical or epistemic kind only narrows the initial lookup.
  // Count compatible roles separately from actual unification.
  const index=Map.groupBy(providers,t=>t.output);
  const room=()=>cost.available>keep;
  const insert=(fact,root=false)=>{
    const k=stamp(fact);
    if(records.has(k)){meter.stats.hits++;return records.get(k)}
    if(records.size===width||!meter.spend('constraints')){meter.cut('subgoals');return}
    const value={k,fact,root,choices:[],proved:null};
    records.set(k,value);
    if(!root&&evident(fact)){
      value.proved={score:[0,0,0],parts:new Map(),claims:new Set(),signature:'',base:true};
      proof.ready.push(fact);
    }else pending.push(value);
    return value;
  };
  const root=insert(goal,true);
  if(!root)return fail('unpriced-request');
  const ask=horizon&&outlook(root,proof,meter,masked?Infinity:capacity,remaining,horizon);
  for(const item of pending){
    const fact=item.fact,entries=index.get(fact.type)??[];
    if(!meter.spend('links',entries.length))return fail('index-limit');
    const possible=entries.filter(t=>loose||t.roles.includes(fact.role));
    const row={fact,typed:entries.length,compatible:possible.length,considered:0,
      feasible:0,rejected:[],choices:[]};
    trace.push(row);
    if(!possible.length)continue;
    const local=[];
    supply:for(const p of reverse?possible.toReversed():possible){
      if(!room()){meter.cut('protected-continuation');break}
      row.considered++;
      const refuse=reason=>{
        if(row.rejected.length<width)row.rejected.push(reason);
        else meter.cut('diagnostic-truncated');
        meter.stats.rejected++;
      };
      for(const proposal of p.offer(fact,meter,refuse)){
        if(!room()||edges.length+local.length===width){
          meter.cut('frontier');break supply;
        }
        if(!meter.spend('formed',1,1))return fail('proposal-limit');
        const {requires=[],loss=[],resources=[],lower=1,estimate=1,observation=null}=proposal;
        if(requires.length>width||loss.length>width||resources.length>width){
          meter.cut('arity');continue;
        }
        if(!meter.spend('links',1+requires.length+loss.length+resources.length))return fail('join-budget');
        if(lower>remaining){refuse('expires');continue}
        const claims=new Set(resources);
        // A consumption bound applies to this realization alone.
        if(!masked&&claims.size>capacity){refuse('local-overdraft');continue}
        const sorted=requires.map(t=>({k:stamp(t),fact:t})).sort((a,b)=>textOrder(a.k,b.k));
        const used=loss.map(stamp).sort();
        if(!used.every(t=>sorted.some(v=>v.k===t)))throw Error('Unknown consumed premise');
        if(sorted.some(t=>t.k===item.k)){refuse('unseeded-self-use');continue}
        const body={effect:fact,requires:sorted.map(t=>t.fact),loss:used,
          resources:[...claims].sort(),lower,estimate,observation};
        local.push({body,sorted,signature:stamp(body)});
      }
    }
    if(!meter.spend('comparisons',local.length*local.length))return fail('order-budget');
    local.sort((a,b)=>textOrder(a.signature,b.signature));
    for(const [j,t]of local.entries()){
      if(j&&t.signature===local[j-1].signature){meter.stats.hits++;continue}
      const references=t.sorted.map(u=>insert(u.fact));
      if(references.some(u=>!u))continue;
      const edge={item,needs:references,body:t.body,signature:t.signature};
      item.choices.push(edge);
      edges.push(edge);
      row.choices.push(t.body);
      row.feasible++;
    }
    meter.held(edges.length+records.size+pending.length+local.length);
    if(ask&&ask(item)){
      meter.stats.frontier=edges.length;
      proof.outlook.unread=pending.length-trace.length;
      return fail('defer-to-local');
    }
  }
  meter.stats.frontier=edges.length;
  // Relax only edges with all inputs established. Unseeded cycles stay
  // unresolved. A shared producer and its resources are counted once.
  let changed=true,round=0;
  const solutions=new Set();
  proof.conflicts=0;
  while(changed&&round++<=records.size){
    changed=false;
    for(const edge of edges){
      const {item,needs,body}=edge;
      if(!meter.spend('comparisons',1+needs.length))return fail('propagation-limit');
      if(item.proved?.base||needs.some(n=>!n.proved))continue;
      const parts=new Map(),claims=new Set(body.resources);
      let lower=body.lower,price=body.estimate,cycle=false;
      for(const n of needs){
        if(!meter.spend('links',n.proved.parts.size+n.proved.claims.size))return fail('joining-limit');
        for(const [k,v]of n.proved.parts){
          if(k===item.k||parts.has(k)&&parts.get(k)!==v){cycle=true;break}
          if(!parts.has(k)){
            parts.set(k,v);
            price+=v.body.estimate;
            lower=Math.max(lower,v.body.lower);
          }
        }
        for(const c of n.proved.claims)claims.add(c);
      }
      if(cycle||!masked&&claims.size>capacity){proof.conflicts++;continue}
      parts.set(item.k,edge);
      const signature=[...parts.values()].map(t=>t.signature).sort().join('/');
      // No names, import order, module or historical frequency as inputs.
      const score=greedy?[price,0,0]:[masked?0:claims.size,parts.size,price];
      const record={parts,claims,score,signature,lower};
      if(item.root&&solutions.size<width){
        solutions.add(signature);
        proof.plans=solutions.size;
      }else if(item.root&&!solutions.has(signature))meter.cut('proof-count');
      if(!item.proved||cmp(record,item.proved)<0){
        if(item.proved)meter.stats.invalidations++;
        item.proved={...record,round};
        changed=true;
        meter.held(edges.length+records.size+pending.length+parts.size+claims.size);
      }
    }
  }
  if(changed)meter.cut('unfinished-propagation');
  proof.passes=round;
  if(!root.proved)return fail(meter.stats.cuts.length?'partial':'unresolved');
  const chosen=[...root.proved.parts.values()];
  proof.selected=chosen.map(v=>v.body);
  proof.price=root.proved.score;
  proof.alternatives=root.choices.filter(e=>e.needs.every(n=>n.proved)).length;
  // Locally cheapest proof can miss a different, jointly affordable
  // assignment. Never identify this relaxation with physical completeness.
  return {...result,selected:proof.selected};
}
