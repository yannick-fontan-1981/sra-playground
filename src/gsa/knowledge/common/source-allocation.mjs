// Enforce quantity and provenance separately. A partial search never
// certifies impossibility. The caller keeps the entire expense, including
// failed checks and the work of preparing the available options.
import {enumerateAllocations} from './finite-allocations.mjs';
import {coherent} from './service-domains.mjs';

const natural=n=>Number.isSafeInteger(n)&&n>=0;
export function assign({offers,origins,need,budget,required=[]},terms,cost){
  const reject=reason=>({state:'unknown',reason});
  const cut=()=>reject('limit');
  const room=n=>cost.assess(0,n);
  if(!cost.assess(1,8)||!cost.budget.walks)return cut();
  if(!coherent('allocate',terms)||!Array.isArray(offers)||offers.length>16||
     !Array.isArray(need)||!need.length||need.length>8||!natural(budget)||!Array.isArray(required)||
     required.length>offers.length)return reject('unbound');
  const n=offers.length,w=need.length;
  if(!room(n*4+w+required.length))return cut();
  if(!need.every(natural)||!required.every(i=>natural(i)&&i<n)||!offers.every(v=>Array.isArray(v)&&v.length<=64))
    return reject('unbound');
  const named=terms.count==='origins'||terms.sharing==='single';
  if(named&&(!Array.isArray(origins)||origins.length!==n||!origins.every(natural)))
    return reject('missing-provenance');
  const fields=[],table=[];
  const max=offers.reduce((m,t)=>m+t.length,0);
  const mandatory=new Set(required);
  const least=new Map(need.map((v,i)=>[i,v])),most=new Map();
  for(let k=0;k<w;k++){
    // Repeated offers from an origin can be collapsed only when the
    // subset is known. Do not apply the final exact cap to raw offers.
    const exact=terms.quota==='exact'&&terms.count!=='origins';
    most.set(k,exact?need[k]:max);
  }
  most.set(w,budget);
  const joint=terms.distribution==='joint';
  for(const [i,row]of offers.entries()){
    if(!room(3+row.length*(w+5)))return cut();
    if(!row.every(k=>natural(k)&&k<w))return reject('unbound');
    const keys=[...new Set(row)].sort((a,b)=>a-b);
    const active=terms.count==='occurrences'?row:keys;
    const plans=new Map();
    if(!mandatory.has(i))plans.set(0,[]);
    if(active.length){
      if(joint)plans.set(keys.reduce((m,k)=>m|(1<<k),0),[...active,w]);
      else for(const k of keys)plans.set(1<<k,[...active.filter(t=>t===k),w]);
    }
    fields.push({i,permitted:[...plans.keys()]});
    table.push(plans);
  }
  const retained={tested:0,reused:0,wrongQuantity:0};
  function retain(plan){
    if(!cost.assess(1,n+(named?n*(w+3)+w*2:0)))return;
    retained.tested++;
    if(!named)return true;
    const supports=new Map();
    for(let i=0;i<n;i++)if(plan[i]){
      const used=(supports.get(origins[i])??0)|plan[i];
      if(terms.sharing==='single'&&(used&(used-1))){
        retained.reused++;
        return false;
      }
      supports.set(origins[i],used);
    }
    if(terms.count!=='origins')return true;
    const tally=Array(w).fill(0);
    for(const mask of supports.values())for(let i=0;i<w;i++)tally[i]+=(mask>>i)&1;
    const ok=tally.every((m,i)=>terms.quota==='exact'?m===need[i]:m>=need[i]);
    if(!ok)retained.wrongQuantity++;
    return ok;
  }
  cost.budget.walks--;
  function step(n){
    if(!cost.budget.search||!room(n))return false;
    cost.budget.search--;
    return true;
  }
  const result=enumerateAllocations({fields,least,most,claims:(i,p)=>table[i].get(p),
    step,room,retain,limit:32});
  if(result.incomplete)return cut();
  return {state:result.possible.length?'yes':'no',plans:result.possible,retained};
}
