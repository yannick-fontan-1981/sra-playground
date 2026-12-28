// Offline invention over learned, anonymous type signatures. No scene,
// gameplay, desired output, evaluation or hint enters this construction.
// The terms remain possibilities. A type match does not supply a value,
// a polarity, an action, an object's identity or an applicable goal.
import {ports,convention} from './relation-signatures.mjs';
import {distinct} from './collections.mjs';
import {imagine,alternatives,readPossibility,obligations} from './possibilities.mjs';

const fields=['from','to','formula','method'];
const order=(u,v)=>u<v?-1:u>v?1:0;
const label=c=>fields.map(k=>c[k]).join('/');
const key=(a,b)=>a+'>'+b;
export function typed(c){
  if(!c||Object.keys(c).length!==fields.length||fields.some(k=>typeof c[k]!=='string')||
    !ports.includes(c.from)||!ports.includes(c.to)||
    !/^[a-z]+$/.test(c.method))throw Error('Only anonymous contracts allowed');
  const {input,output}=convention(c.formula);
  return [c.from+'/'+input,c.to+'/'+output];
}
function graphOf(contracts){
  const links=new Map();
  for(const c of contracts){
    const [a,b]=typed(c),id=key(a,b);
    if(!links.has(id))links.set(id,{a,b,laws:[]});
    links.get(id).laws.push(label(c));
  }
  return [...links.values()].map(({a,b,laws})=>({a,b,laws:distinct(laws).sort()}))
    .sort((u,v)=>order(key(u.a,u.b),key(v.a,v.b)));
}
// Each round consumes ONLY shorter constructions. Keep alternate internal
// routes with equal endpoints. A cycle may restore a resource or change
// the permission required for a later action, so it is not a null proof.
export function closure(contracts,{depth=3,limit=30000}={}){
  if(!Number.isSafeInteger(depth)||depth<1||!Number.isSafeInteger(limit)||limit<1)
    throw Error('Invalid closure budget');
  const edges=graphOf(contracts),next=new Map();
  for(const [j,t] of edges.entries()){
    if(!next.has(t.a))next.set(t.a,[]);
    next.get(t.a).push(j);
  }
  const paths=[],first=new Map(),rounds=[];
  let layer=edges.map((_,i)=>[i]),cut=false;
  for(let k=1;k<=depth&&layer.length;k++){
    const following=[];
    const before=first.size,n=paths.length;
    for(const route of layer){
      if(paths.length===limit){cut=true;break}
      const a=edges[route[0]].a,b=edges[route.at(-1)].b;
      const id=key(a,b);
      if(!first.has(id))first.set(id,paths.length);
      paths.push({a,b,route});
      if(k<depth){
        for(const j of next.get(b)??[]){
          if(following.length>limit-paths.length)break;
          following.push([...route,j]);
        }
      }
    }
    rounds.push({length:k,paths:paths.length-n,newPairs:first.size-before});
    if(cut)break;
    layer=following;
  }
  return {edges,paths,rounds,first:Object.fromEntries(first),cut};
}
// A family of possible functions is produced even if none is named 'goal'.
// The same condition can itself be a proposed result, a qualification of
// another law or a fact whose production has to be accounted for.
// Alias classes are restricted to a fixed grammar, sort and horizon.
export function repertoire(contracts,options={}){
  const links=closure(contracts,options);
  const space=imagine(options);
  const classes=alternatives(space);
  const conditions=space.book.filter(t=>t.variable).map(({id,t,signature})=>({id,t,signature}));
  return {links,conditions,scope:{width:space.width,memory:space.memory,weight:space.weight,
    cut:space.cut,tested:space.tested,merged:space.duplicates,fullClasses:classes.length}};
}
// A slot stands for a possible *event*, not for an object, a coordinate,
// a game or a supplied terminal predicate. It may name an entire chain.
// Distinguish a hypothetical law from the hypothesis that it applies.
export function propose(theory,condition,references,patterns){
  const c=theory.conditions.find(t=>t.id===condition);
  if(!c||references.length!==theory.scope.width||references.some(k=>!theory.links.paths[k]))
    throw Error('Unbound possibility');
  const origins=references.map(k=>theory.links.paths[k]);
  const laws=origins.map(t=>t.route.map(k=>theory.links.edges[k].laws));
  const trace=origins.map(t=>[t.a,...t.route.map(k=>theory.links.edges[k].b)]);
  const result={op:'condition',expression:c.t,ports:trace};
  const rival={...result,expression:{op:'not',parts:[c.t],size:c.t.size+1,lag:c.t.lag}};
  const mechanisms=laws.map(path=>path.map(branch=>distinct(branch.map(v=>v.split('/')[3]))));
  const steps=obligations(c.t,theory.scope.width);
  return {result,rival,mechanisms,steps,research:research(patterns,steps,origins),
    ends:[result,rival].map(criterion=>({criterion,status:'possible'})),
    regulators:origins.map((t,i)=>({when:result,otherwise:rival,
      changes:{edge:t.route.at(-1),branch:i}}))};
}
// Evaluation of a conjecture is deliberately separate from its invention.
// A prediction of a possible objective never substitutes for public credit.
export function assess(conjecture,history){
  const {expression,ports}=conjecture;
  if(!history.every(v=>Array.isArray(v)&&v.length===ports.length))throw Error('Incompatible history');
  return readPossibility(expression,history);
}
// A coherence is read as a possible investigation with OPEN premises.
// This is separate from firing a coherence on witnessed facts. In
// particular, an imagined criterion is not a positive credit.
export function hypothetical(pattern,bindings={}){
  const token=s=>s.split(' ');
  const alphabet=distinct(pattern.si.flatMap(k=>token(k).slice(1)));
  for(const k of Object.keys(bindings))if(!alphabet.includes(k))throw Error('Unbound role '+k);
  const assoc=Object.fromEntries(alphabet.map(x=>[x,bindings[x]??'?'+pattern.id+'/'+x]));
  const resolve=s=>{
    const [name,...args]=token(s);
    if(!args.every(k=>Object.hasOwn(assoc,k)))throw Error('Missing variable');
    return [name,...args.map(k=>assoc[k])];
  };
  const different=pattern.distinct.map(pair=>[...pair].map(k=>assoc[k]));
  if(different.some(([x,y])=>x===y))return;
  return {schema:pattern.id,assumptions:pattern.si.map(resolve),different,
    open:alphabet.filter(k=>bindings[k]==null).map(k=>assoc[k]),
    question:resolve(pattern.essai),expect:resolve(pattern.attente),
    rivals:(pattern.alternatives??[]).map(resolve),status:'conjecture'};
}
function research(patterns,obligations,origins){
  const get=(k,v)=>{
    const q=patterns.find(t=>t.id===k);
    if(!q)throw Error('Missing coherence '+k);
    return hypothetical(q,v);
  };
  const gaps=[];
  for(const [i,path] of origins.entries()){
    for(let j=1;j<path.route.length;j++){
      const slots={T:'law/'+i+'/'+(j-1),U:'law/'+i+'/'+j,X:'result/'+i+'/'+(j-1)};
      gaps.push(get('C21',slots),get('C28',slots));
    }
  }
  const aims=[];
  for(const [i,clause] of (obligations.options??[]).entries()){
    // Pair requests are meaningful for the SAME relative time. A
    // milestone at a different instant must not silently be simultaneous.
    for(const [j,x] of clause.entries()){
      for(const y of clause.slice(j+1)){
        if(x.ago!==y.ago)continue;
        const symbol=v=>[v.letter,v.ago,Number(v.holds)].join('/');
        const A=symbol(x),B=symbol(y),G='aim/'+i+'/'+x.ago;
        aims.push(get('C14',{G,A,B}),get('C23',{E:G,A,B}));
        if(x.holds&&y.holds)for(const [p,q] of [[x,y],[y,x]]){
          if(clause.some(t=>t.letter===p.letter&&t.holds&&t.ago>p.ago)){
            aims.push(get('C27',{G,A:symbol(p),B:symbol(q)}));
          }
        }
      }
    }
  }
  return {gaps,aims};
}
// Lifting any result (including costs, plans and classifications) to
// questions about a response. Whether something is obtainable is a
// different statement from whether it already holds. A negative claim
// requires a complete domain. Nothing here assumes a specific objective.
export function modal(answers,{complete=false}={}){
  if(!Array.isArray(answers)||answers.some(t=>t!==true&&t!==false&&t!==null))
    throw Error('Expected three-valued predictions');
  const yes=answers.includes(true),no=answers.includes(false);
  const closed=complete&&!answers.includes(null);
  const some=yes?true:closed?false:null;
  const all=no?false:closed&&answers.length>0?true:null;
  return {some,all,depends:yes&&no?true:closed&&answers.length>0?false:null};
}
// An empty menu means no local opportunity, never proof of a universal
// law. Absence of information, unchanged output, denial and lack of
// applicability must remain distinguishable.
export function predicates(contract){
  const [from,to]=typed(contract);
  const result={of:label(contract),from,to};
  return ['holds','some','all','depends'].map(kind=>({kind,result}));
}
export function regulatory(contract,gate,patterns){
  const [from,to]=typed(contract);
  const id=label(contract);
  if(gate?.result==null||!['holds','some','all','depends'].includes(gate.kind))throw Error('Missing guard');
  const condition=gate.kind+'('+gate.result.of+')';
  // Deliberately no assertion that the producer and consumer already
  // share a value. A permission is an invented dependency, not a cast.
  const slots={X:condition,T:'yield/'+condition,U:'apply/'+id};
  const investigate=n=>hypothetical(patterns.find(t=>t.id===n),slots);
  return {from,to,of:id,when:gate,
    hypotheses:['required','inhibiting','independent'],order:[investigate('C21'),investigate('C28')]};
}
