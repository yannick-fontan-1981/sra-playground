// A requirement names a function at a place during a consumer's
// passage. Its holder is a variable. Two functions can share an event
// even though two different places cannot share one physical object.
import {jointProvision} from './joint-effects.mjs';
import {availableGround,covered} from './pledges.mjs';

const signature=v=>v.role+'/'+v.kind+'/'+v.index;
export function material(s){
  const stock=s.agents.map((at,role)=>({at,role,kind:'agent',index:0}));
  for(const [role,list]of s.boxes.entries())
    for(const [index,at]of list.entries())stock.push({at,role,kind:'cargo',index});
  return stock.map((x,id)=>({...x,id}));
}
function capability(m,d,u){
  // A single-variable intervention on the support model. An admissible
  // occupant is a possibility, never evidence that it can be delivered.
  const s={agents:m.state.agents.map(()=>-1),boxes:m.state.boxes.map(()=>[])};
  if(u){
    if(u.kind==='agent')s.agents[u.role]=d.site;
    else s.boxes[u.role].push(d.site);
  }
  return d.mode==='occupant'?covered(s,d.site):availableGround(m.g,s,d.to,d.site,m.rules);
}
function attached(m,u){
  return m.state.agents.some((x,i)=>i!==u.role&&x===u.at&&m.g.owners[x]===u.role)||
    m.g.ties.some(t=>t.site===u.at&&t.receivers.some(x=>m.state.agents.includes(x)));
}

export function providers(m,demands,budget,brain,options={}){
  if(!demands.length)return [];
  const stock=material(m.state);
  if(stock.length>64||demands.length>32)return;
  const claims=[];
  for(const [claim,d]of demands.entries()){
    if(budget.tests<=0)return;
    budget.tests--;
    const permanent=capability(m,d);
    const allowed=[],excluded=[];
    if(permanent)continue;
    for(const u of stock){
      if(u.role!==d.from)continue;
      if(budget.tests<=0)return;
      budget.tests--;
      const compatible=capability(m,d,u);
      const moving=u.at!==d.site;
      let cause;
      if(!compatible)cause='insufficient';
      else if(moving&&attached(m,u)&&brain.has('protect'))cause='in-use';
      else if(moving&&u.kind==='cargo'&&m.rules.fixedCargo)cause='immobile';
      else if(u.kind==='cargo'&&options.noSubstitute)cause='withheld';
      const record={id:u.id,kind:u.kind,at:u.at,provider:signature(u)};
      if(cause)excluded.push({...record,cause});
      else allowed.push(record);
    }
    const present=allowed.filter(t=>t.at===d.site);
    claims.push({...d,claim,allowed,excluded,current:present.map(t=>t.id)});
  }
  return claims;
}
const uniq=a=>[...new Set(a)];
const key=(a,b)=>a.to===b.to&&a.from===b.from;
const when=(...xs)=>new Set(xs);

// A common place does not imply a common function. Test whether the
// intersection of sufficient holders is nonempty before merging demands.
function groups(claims,brain){
  const result=[];
  for(const site of uniq(claims.map(d=>d.site))){
    const coincident=claims.filter(d=>d.site===site);
    if(coincident.length>1){
      const alternatives=coincident.map(d=>d.allowed.map(a=>a.id));
      const covered=jointProvision(brain,alternatives.map(providers=>({slot:site,providers})),
        'one-placement-many-effects');
      if(covered?.length===1){
        const allowed=coincident[0].allowed.filter(u=>alternatives.every(xs=>xs.includes(u.id)));
        if(allowed.length){
          result.push({claims:coincident,allowed,site});
          continue;
        }
      }
    }
    for(const d of coincident)result.push({site,claims:[d],allowed:d.allowed});
  }
  return result;
}

function assign(rows,brain){
  const slots=groups(rows,brain);
  if(!slots.length||slots.length>12)return;
  // Reusing an established holder is cheaper than installing a new one.
  // A nonzero shortage opens the search for other sufficient occupants.
  const resources=slots.map(t=>t.allowed.filter(u=>u.at===t.site));
  const primary=slots.map((t,i)=>resources[i].length?resources[i]:t.allowed.filter(u=>u.kind==='agent'));
  const domains=primary.map(row=>row.map(t=>t.id));
  const deficit=brain.infer('shortage',when('holders','simultaneous'),{domains},'simultaneous-capacity');
  if(deficit==null)return;
  const options=slots.map((s,i)=>deficit&&brain.has('substitute')?
    uniq([...domains[i],...s.allowed.map(u=>u.id)]):domains[i]);
  const cover=brain.infer('compatible',when('permitted','exclusive'),
    {'coupling.domains':options},deficit?'missing-capacity':'retain-sufficient-positions');
  if(!cover||cover.length!==slots.length)return;
  const requirements=slots.map((s,i)=>{
    const u=s.allowed.find(t=>t.id===cover[i]);
    if(!u)throw Error('Provider outside live domain');
    const subject=s.claims[0];
    return {from:subject.from,to:subject.to,site:s.site,mode:subject.mode,holder:u.kind,
      provides:s.claims.map(d=>d.claim),present:u.at===s.site,resource:u.id};
  });
  return {i:rows[0].from,for:rows[0].to,requirements,shortage:deficit,preferred:domains,eligible:options};
}
export function binding(claims,brain){
  const needs=[];
  for(const d of claims){
    if(needs.some(t=>t.i===d.from&&t.for===d.to))continue;
    const bundle=assign(claims.filter(a=>key(a,d)),brain);
    if(!bundle)return;
    needs.push(bundle);
  }
  return needs;
}
