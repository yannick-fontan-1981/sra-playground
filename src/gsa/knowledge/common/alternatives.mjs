// Instantiate roles and action parameters from the requested change.
// Outcomes are admissible configurations. Every existing state, issued
// command and projected prefix is checked again under the *same* reading.
import {canonical} from './knowledge.mjs';
import {pendingLandings,materialize,validPath,accessWitness,arrivals} from './paths.mjs';

const touch=p=>({d:6,p});
const difference=(a,b)=>a.filter(t=>!b.includes(t));
const distance=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
const number=i=>[i];
const stamp=t=>canonical(t.steps);
const sort=(a,b)=>stamp(a)<stamp(b)?-1:stamp(b)<stamp(a)?1:0;
const indices=n=>Array.from({length:n},(_,i)=>i);
const unique=a=>[...new Set(a)];

function occupy(rs,context){
  const {cost,memo,remaining,previous}=context;
  const x=rs[0].relation;
  const {paths,attempts}=materialize(rs,remaining,cost,memo,previous?.legs,context.contingencies);
  const offers=[];
  for(const legs of paths){
    if(!cost.assess(1,rs.length*legs.length))return {offers,attempts,cut:'path-validation'};
    const proved=rs.filter(r=>validPath(x,legs,r.law,remaining));
    if(!proved.length)continue;
    const scope=proved.map(r=>r.id);
    const positions=arrivals(x,legs);
    const info=proved.flatMap(r=>{
      if(r.law.contacts){
        const at=positions.findIndex(i=>r.law.contacts.includes(i));
        return at>=0&&at+1<legs.length?[{test:r.law.test,in:at+1}]:[];
      }
      return r.law.once&&legs.length>1&&x.residue==='possible'?[{test:r.law.test,in:1}]:[];
    });
    const risk=x.visited.includes(positions[0]);
    const access=accessWitness(x,legs);
    let depends;
    if(context.contingencies?.protect&&x.redirects?.some(t=>!t[2])){
      if(!cost.assess(0,x.redirects.length*legs.length))return {offers,attempts,cut:'landing-validation'};
      depends=pendingLandings(x,legs);
    }
    if(access?.changes.length)info.push({test:'altered-availability',in:access.changes[0].in});
    offers.push({scope,...depends?.length&&{depends},...access&&{access},steps:legs.map(i=>touch(x.places[i])),legs,
      ...x.redirects&&{positions,redirects:x.redirects},...x.covered!=null&&{covered:x.covered},
      done:positions.map(number),earliest:1,info,exposure:Number(risk),
      revalidated:!!previous?.legs&&canonical(previous.legs)===canonical(legs),
      basis:proved.map(r=>({id:r.id,remaining:r.law.missing,closedBy:positions.at(-1)})),
      sideEffects:risk?['revisit']:[],constraint:'same-incidence'});
  }
  return {offers,attempts};
}

export function completion(menu){
  const keys=menu.filter(d=>d!==6&&d!==7);
  return keys.length===1?{d:keys[0]}:null;
}
function check(rs,{menu,cost}){
  const command=completion(menu);
  if(!command)return {offers:[],lack:'unidentified-credit-test'};
  if(!cost.assess(1,1))return {offers:[],cut:'completion-check'};
  return {offers:[{scope:rs.map(r=>r.id),steps:[command],done:[[0]],earliest:1,info:[],
    terminal:true,exposure:0,basis:rs.map(r=>({id:r.id,remaining:[0]})),
    sideEffects:[],constraint:'no-unassigned-role'}]};
}

// Substitute equal instances only when the same *whole* projection can
// be realised with the residual multiset. No repetition of a used source.
export function completionOf(x,contents,first){
  const used=new Set(x.bindings.map(t=>t[0])),done=new Set(x.bindings.map(t=>t[1]));
  const accept=([i,j])=>{
    if(used.has(i)||done.has(j)||x.types[i]!==contents[j])return false;
    used.add(i);done.add(j);return true;
  };
  if(!accept(first))return;
  const moves=[first];
  for(const [j,label] of contents.entries()){
    if(done.has(j))continue;
    const i=x.types.findIndex((v,k)=>v===label&&!used.has(k));
    if(i<0||!accept([i,j]))return;
    moves.push([i,j]);
  }
  if(used.size===contents.length&&done.size===contents.length)return moves;
}
export const actionPair=(x,[i,j],holding)=>holding?[touch(holding[0]?x.loose[i]:x.empty[j])]:
  [touch(x.loose[i]),touch(x.empty[j])];
// A compatibility matrix can contain many cells. Evaluate the possible
// common prefixes as a relation before paying for a simulated future.
// Retain the first admissible argument and the nearest in each class.
function bindings(cells,x,cost){
  const groups=new Map();
  let first;
  for(const cell of cells){
    const {basis,first:[i,j]}=cell;
    const n=x.types.length;
    if(!cost.assess(0,basis.length**2*n*n))return;
    const common=basis[0].pairs.filter(p=>basis.every(b=>b.pairs.some(q=>p[0]===q[0]&&p[1]===q[1])));
    const key=[unique(basis.map(t=>t.id)).sort().join(','),common.length].join(':');
    const d=distance(x.loose[i],x.empty[j]);
    const entry={...cell,common,d};
    first??=entry;
    if(!groups.has(key)||groups.get(key).d>d)groups.set(key,entry);
  }
  return first?[...new Set([first,...groups.values()])]:[];
}

function proposal(x,basis,first,confirmation,common){
  const priority=common.map(canonical);
  const order=b=>common.concat(b.pairs.filter(t=>!priority.includes(canonical(t))));
  const futures=basis.map(b=>{
    const path=order(b),done=[],steps=[];
    for(const [i,pair]of path.entries()){
      const operations=actionPair(x,pair,i===0?x.held:null);
      steps.push(...operations);
      if(operations.length>1)done.push([]);
      done.push([pair[1]]);
    }
    if(confirmation){steps.push(confirmation);done.push([])}
    return {id:b.id,pairs:path,steps,done};
  });
  return {scope:unique(basis.map(t=>t.id)).sort(),steps:futures[0].steps,done:futures[0].done,
    first,earliest:2-Number(!!x.held),shared:2*common.length-Number(!!x.held),
    variants:futures.map(({id,pairs})=>({id,pairs})),
    basis:basis.map(({id,remaining})=>({id,remaining})),constraint:'one-carrier-per-destination',
    sideEffects:['consumes-a-carrier','reserves-a-destination'],info:[],
    exposure:distance(x.loose[first[0]],x.empty[first[1]])};
}

function fill(rs,{cost,menu,remaining}){
  const x=rs[0].relation,n=x.types.length,variants=rs.flatMap(r=>
    r.law.outcomes.map(contents=>({id:r.id,remaining:r.law.missing,contents})));
  const confirmation=completion(menu);
  const horizon=2*(n-x.bindings.length)-Number(!!x.held)+Number(!!confirmation);
  if(horizon>remaining)return {offers:[],lack:'insufficient-horizon'};
  // One branch per complete outcome. The compatibility matrix below
  // binds arguments within each branch, charging the comparisons as edges.
  if(!cost.assess(variants.length,variants.length*n*n))return {offers:[],cut:'domain-capacity'};
  const cells=new Map();
  for(const t of variants){
    for(const i of indices(n))for(const j of t.remaining){
      if(x.held&&[i,j][x.held[0]]!==x.held[1]||t.contents[j]!==x.types[i])continue;
      if(!cost.assess(0,n*n))return {offers:[],cut:'assignment-capacity'};
      const first=[i,j],pairs=completionOf(x,t.contents,first);
      if(!pairs)continue;
      const k=i*n+j;
      if(!cells.has(k))cells.set(k,{first,basis:[]});
      cells.get(k).basis.push({id:t.id,remaining:t.remaining,pairs});
    }
  }
  const candidates=bindings(cells.values(),x,cost);
  if(!candidates)return {offers:[],cut:'continuation-validation'};
  const offers=[];
  for(const {first,basis,common} of candidates){
    if(cost.available<8||!cost.open())return {offers,cut:'projection-width',eligible:cells.size};
    const p=proposal(x,basis,first,confirmation,common);
    if(p.scope.length>1&&p.shared<horizon-Number(!!confirmation)&&!x.changes.some(t=>t.changes>=2)){
      p.info=[{test:'frontier-before-split',in:p.earliest}];
    }
    offers.push(p);
  }
  return {offers,eligible:cells.size};
}

// A local point, a class and the entire pattern are competing effect
// domains. The most expensive successful case is independent local repair.
function conform(rs,{remaining,cost,affordable=false}){
  const x=rs[0].relation;
  const alternatives=rs.filter(r=>r.law.missing.length<=remaining);
  const n=x.values.length;
  const candidates=unique(alternatives.flatMap(r=>r.law.missing));
  // Compare the fixed admission charge and the cheapest admissible
  // projection with the remaining account *before* spending either.
  const width=x.scopes.length*alternatives.length;
  const minimum=6;
  if(affordable&&candidates.length&&cost.available<width+minimum)
    return {offers:[],cut:'unfunded-comparison',eligible:candidates.length};
  if(!cost.assess(width,n*alternatives.length+
    candidates.length*candidates.length*alternatives.length*x.scopes.length))
    return {offers:[],cut:'pattern-comparison'};
  const offers=[];
  for(const i of candidates){
    const compatible=alternatives.filter(t=>t.law.missing.includes(i));
    for(const label of unique(compatible.map(t=>t.law.target[i]))){
      if(cost.available<minimum||!cost.open())return {offers,cut:'projection-width',eligible:candidates.length};
      const live=compatible.filter(t=>t.law.target[i]===label);
      const basis=live.map(t=>({id:t.id,remaining:t.law.missing,sites:[i,...difference(t.law.missing,[i])]}));
      const sites=basis[0].sites;
      const local=x.scopes.includes('contact'),global=x.scopes.includes('global');
      const info=local&&global&&sites.length>1?[{test:'affected-subset',in:1}]:[];
      offers.push({scope:live.map(t=>t.id),steps:sites.map(j=>touch(x.places[j])),
        done:sites.map(number),earliest:1,site:i,info,exposure:0,
        basis,constraint:'per-site-witness',sideEffects:['scope-may-exceed-contact']});
    }
  }
  return {offers};
}

// Mobilisation by effect. Neither the producer nor the caller nominates
// a resource. Direct lookup and effect indexing have the same extension.
const effects=Object.freeze({occupy,fill,check,conform});
export function construct(requests,context,extra={}){
  const offers=[],attempts=[],refusals=[];
  let eligible=0;
  for(const items of Map.groupBy(requests,t=>t.ref+'/'+t.law.effect).values()){
    const key=items[0].law.effect;
    const operation=Object.hasOwn(extra,key)?extra[key]:Object.hasOwn(effects,key)?effects[key]:undefined;
    if(!operation){refusals.push({key,cause:'missing-operation'});continue}
    const result=operation(items,context,effects[key]);
    eligible+=result.eligible??result.offers.length;
    if(result.attempts)attempts.push(...result.attempts);
    const limited=result.cut??result.attempts?.find(t=>t.cut)?.cut;
    if(limited||result.lack||!result.offers.length)
      refusals.push({key,cause:limited??result.lack??'no-means',cut:!!limited});
    for(const t of result.offers)offers.push({...t,effect:key,ref:items[0].ref});
  }
  return {offers:offers.sort(sort),eligible,attempts,refusals};
}
