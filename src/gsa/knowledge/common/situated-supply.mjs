// Distinguish an evidenced pairing from a possible pairing. A positive
// allocation is never a certificate of a physical path.
import {evidenceView} from './situated-evidence.mjs';
import {retrieve,needs} from './situated-profiles.mjs';
import {generation} from './generation.mjs';
import {directAccount} from '../atlas/direct.mjs';

const atom=x=>(typeof x==='string'&&x.length>0)||Number.isSafeInteger(x);
const tick=x=>Number.isSafeInteger(x)&&x>=0;
const unique=a=>new Set(a).size===a.length;
const overlap=(a,b)=>a.from<=b.until&&b.from<=a.until;
const relation=(q,m,predicate,opts)=>({predicate,from:q.from,until:q.until,
  args:{...q.links,resource:m.id,role:q.id,subject:q.subject,
    beneficiary:opts.noBeneficiary?q.subject:q.beneficiary}});

function check(x){
  const {roles,stock,independent}=x;
  if(!Array.isArray(roles)||!Array.isArray(stock)||!roles.length||
     !unique(roles.map(r=>r.id))||!unique(stock.map(r=>r.id))||
     !roles.every(r=>[r.id,r.subject,r.beneficiary].every(atom)&&
       tick(r.from)&&tick(r.until)&&r.until>=r.from&&
       (!r.links||Object.keys(r.links).every(k=>!['resource','role','subject','beneficiary'].includes(k)))&&
       Array.isArray(r.requires)&&r.requires.length&&r.requires.every(group=>
         Array.isArray(group)&&group.length&&group.every(atom)))||
     !stock.every(m=>atom(m.id)&&(!independent||atom(m.origin))&&
       (m.from==null||tick(m.from))&&(m.until==null||tick(m.until))&&
       !(m.until<m.from)))throw Error('Unbound support roles');
}
// Each group lists alternatives, the different groups must all hold.
// A negative assumption never rules out an unmeasured alternative.
function incidence(q,m,read,g,opts){
  const trace=[];
  const binding={role:q.id,bearer:m.id,trace};
  if(!g.spend('comparisons',3))return;
  if((q.holder!=null&&q.holder!==m.id)||q.excluded?.includes(m.id)||
      (m.from!=null&&m.from>q.from)||(m.until!=null&&m.until<q.until))
    return {...binding,state:'contradicted',reason:'scope'};
  const states=[];
  for(const group of q.requires){
    let positive=false,negative=true,disputed=false;
    for(const predicate of group){
      const query=relation(q,m,predicate,opts);
      const v=read(query);
      if(!v)return;
      trace.push({query,...v});
      if(v.state==='established')positive=true;
      if(v.state==='contested')disputed=true;
      if(v.state!=='contradicted')negative=false;
    }
    states.push(positive?'established':negative?'contradicted':disputed?'contested':'unknown');
  }
  const state=['contradicted','contested','unknown'].find(t=>states.includes(t))??'established';
  return {...binding,state};
}

// Concurrent demand is indexed by active intervals. No global product
// of domains is built. Report only maximal sets of simultaneous duties.
function moments(roles,g){
  const sets=[];
  for(const r of roles){
    if(!g.spend('comparisons',roles.length))return;
    const group=roles.flatMap((s,i)=>s.from<=r.from&&r.from<=s.until?[i]:[]);
    if(!g.spend('comparisons',sets.length*(roles.length+1)))return;
    if(sets.some(v=>group.every(i=>v.includes(i))))continue;
    for(let i=sets.length-1;i>=0;i--)
      if(sets[i].every(j=>group.includes(j)))sets.splice(i,1);
    sets.push(group);
  }
  return sets;
}

function shortage(domains,cost,g){
  // Pay a common inspection envelope for the two equivalent calculations.
  // The selected effect and available roles are sufficient for lookup.
  if(domains.length>12||domains.reduce((n,r)=>n+r.length,0)>512)return;
  const size=domains.reduce((n,r)=>n+r.length+1,0);
  if(!g.spend('constraints',size*(2**domains.length-1),1))return;
  const q=cost.q??directAccount({limit:32});
  const signature=q.lookup('minimumShortage:n',['domains:sets'],true);
  if(!signature)return;
  const {output,inputs}=signature;
  return q.ask(output,{[inputs[0]]:domains},'independent-capacity').value;
}

function checkSchedule(domains,roles,groups,cost,g,consumed,opts){
  if(opts.noIdentity){
    const bare=domains.filter(s=>!s.length).length;
    return {possible:!bare,deficit:bare,form:'individual'};
  }
  // A shortage on even one active set is enough to reject the whole.
  for(const group of groups){
    const set=group.map(i=>domains[i]);
    if(!g.spend('links',set.length+1))return;
    const deficit=shortage(set,cost,g);
    if(deficit==null)return;
    if(deficit>0)return {possible:false,deficit,
      joint:group.map(i=>roles[i].id),form:'simultaneous'};
  }
  if(groups.length===1)return {possible:true,form:'simultaneous'};
  // Local feasibility in consecutive windows is insufficient if a
  // persisting role must retain the same bearer throughout both.
  if(!g.spend('formed',domains.length,domains.length))return;
  const order=domains.map((_,i)=>i).sort((i,j)=>domains[i].length-domains[j].length);
  const binding=new Map();
  function bind(depth){
    if(depth===order.length)return true;
    const i=order[depth];
    g.held(depth+1);
    for(const k of domains[i]){
      if(!g.spend('comparisons',1+binding.size))return;
      let impossible=false;
      for(const [j,occupant] of binding)
        if(occupant===k&&(consumed.has(k)||overlap(roles[i],roles[j]))){impossible=true;break}
      if(impossible)continue;
      binding.set(i,k);
      const ok=bind(depth+1);
      if(ok!==false)return ok;
      binding.delete(i);
    }
    return false;
  }
  const possible=bind(0);
  if(possible==null)return;
  return {possible,form:'continuity',...(possible&&{witness:[...binding]})};
}

export function supportDomain(x,cost,opts={}){
  const g=generation(cost,'effective-supply'),out={work:g.stats};
  const unknown=(cause='budget')=>({...out,status:'unresolved',cause});
  if(!g.spend('inspected',x.roles.length+x.stock.length+1))return unknown();
  check(x);
  const {roles,stock}=x;
  const independent=x.independent&&!opts.withoutOrigins;
  const context={'named-roles':'established','same-scope':'established',
    'dated-roles':'established','role-relation':'established',
    'complete-roles':x.complete?'established':'unknown',
    'named-origins':independent?'established':'unknown'};
  const lookup=retrieve({need:needs.available},context,cost,opts);
  out.consultation={index:lookup.indexing,query:lookup.inquiry,required:lookup.required,
    comparison:lookup.comparison};
  if(!lookup.complete)return unknown();
  if(!x.complete)return unknown('open-domain');
  const relational=lookup.required.includes(needs.incidence.kind);
  out.conserved=lookup.required.includes(needs.independence.kind);
  const distinct=new Map(),consumed=new Set();
  const ids=stock.map(m=>{
    const key=out.conserved?m.origin:m.id;
    if(!distinct.has(key))distinct.set(key,distinct.size);
    const k=distinct.get(key);
    if(m.consumed)consumed.add(k);
    return k;
  });
  if(!relational){
    out.proxy=distinct.size>=roles.length;
    return {...out,status:'hint',cause:'count-only'};
  }
  if(roles.length>12||stock.length>128)return unknown('representation-limit');
  const view=evidenceView(x,cost,opts);
  out.reading=view.work;
  if(!view.read)return unknown();
  const sparse=[],closed=[],open=[];
  for(const r of roles){
    const yes=new Set(),maybe=new Set();
    for(const [i,m] of stock.entries()){
      const fact=incidence(r,m,view.read,g,opts);
      if(!fact)return unknown();
      if(fact.state==='established')yes.add(ids[i]);
      if(fact.state!=='contradicted')maybe.add(ids[i]);
      sparse.push(fact);
    }
    closed.push([...yes]);open.push([...maybe]);
  }
  out.bindings=sparse;
  out.confirmed=closed;out.allowed=open;
  const groups=opts.noTime?[roles.map((_,i)=>i)]:moments(roles,g);
  if(!groups)return unknown();
  out.windows=groups;
  const a=checkSchedule(open,roles,groups,cost,g,consumed,opts);
  if(!a)return unknown(g.stats.cuts.length?'budget':'missing-calculation');
  out.optimistic=a;
  if(!a.possible)return {...out,status:'insufficient',cause:a.form};
  // The first query is decisive if its witness uses only established links.
  if(!g.spend('comparisons',1+roles.length+stock.length*roles.length))return unknown();
  const full=open.every((v,i)=>v.length===closed[i].length);
  const b=full?a:checkSchedule(closed,roles,groups,cost,g,consumed,opts);
  if(!b)return unknown(g.stats.cuts.length?'budget':'missing-calculation');
  out.warranted=b;
  if(b.possible)return {...out,status:'compatible',basis:opts.within==null?'observations':'model'};
  out.open=sparse.filter(t=>t.state==='unknown'||t.state==='contested').map(t=>({
    role:t.role,resource:t.bearer,state:t.state,expired:t.trace.some(q=>q.stale)
  }));
  return {...out,status:out.open.some(t=>t.state==='contested')?'contested':
    out.open.every(t=>t.expired)?'expired':'incomplete',cause:'needed-relation'};
}
