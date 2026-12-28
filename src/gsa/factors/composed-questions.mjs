// Hypothetical composition offline. Nothing returned here is a fact,
// a scene, a reward or a plan that has been licensed for execution.
import {hypothetical} from './prior-possibilities.mjs';
import {catalogue} from './possible-analogies.mjs';
import {sense} from './coherence-roles.mjs';

const unique=items=>[...new Set(items)];
const key=(from,to)=>from+'>'+to;
const head=s=>s.split(' ')[0];
const outcomes=t=>[t.attente,...(t.alternatives??[])];
export function withoutDestinations(contracts,patterns){
  const rows=contracts.filter(t=>t.from!=='goal'&&t.to!=='goal');
  const rules=patterns.filter(t=>![...t.si,...outcomes(t)].some(x=>sense(head(x))==='goal'));
  return {contracts:rows,patterns:rules};
}
// Factor the choices. A wire links *roles*, not the actual values.
// Inside a wire there is no implicit conversion between representations.
export function wires(contracts,patterns,{depth=2}={}){
  if(!Number.isSafeInteger(depth)||depth<1||depth>3)throw Error('Unbounded link length');
  const laws=catalogue(contracts);
  const ids=patterns.map(t=>t.id);
  if(unique(ids).length!==ids.length)throw Error('Duplicate rule');
  const sequence=new Map();
  const insert=rows=>{
    const a=laws[rows[0]],b=laws[rows.at(-1)];
    const pair=key(a.contract.from,b.contract.to);
    if(!sequence.has(pair))sequence.set(pair,[]);
    sequence.get(pair).push(rows);
    if(rows.length===depth)return;
    for(const [i,t] of laws.entries())if(b.y===t.x)insert([...rows,i]);
  };
  for(const i of laws.keys())insert([i]);
  const routes=Object.fromEntries(sequence);
  const links=[],literal=[],analogous=[];
  const sorted=patterns.slice().sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  for(const first of sorted)for(const next of sorted){
    for(const [out,result] of outcomes(first).entries())for(const [at,slot] of next.si.entries()){
      const a=sense(head(result)),b=sense(head(slot));
      const tag={from:first.id,out,to:next.id,at};
      if(head(result)===head(slot)&&result.split(' ').length===slot.split(' ').length)literal.push(tag);
      if(first.id===next.id)continue;
      if(a===b)analogous.push(tag);
      const via=key(a,b);
      if(routes[via])links.push({...tag,via});
    }
  }
  return {laws,patterns:sorted,routes,links,literal,analogous,depth};
}
const needed=(book,id)=>{
  const t=book.patterns.find(q=>q.id===id);
  if(!t)throw Error('Unknown rule');
  return t;
};
function instance(pattern,k){
  // Rename every occurrence, including free variables of the last rule.
  // Identical local letters in two rules do not denote the same object.
  const values=pattern.si.flatMap(t=>t.split(' ').slice(1));
  const result=hypothetical(pattern,Object.fromEntries(values.map(v=>[v,'?'+k+'/'+v])));
  return {...result,open:unique(values).map(v=>'?'+k+'/'+v)};
}
function generate(stage,index,out){
  const t=instance(stage,index);
  const answers=[t.expect,...t.rivals],effect=answers[out];
  if(!effect)throw Error('Unknown consequence');
  const otherwise=answers.filter((_,i)=>i!==out);
  // Do not presume that the listed alternatives are exhaustive.
  return {schema:t.schema,open:t.open,different:t.different,
    needs:t.assumptions,question:t.question,effect,
    rival:{negated:effect,other:otherwise}};
}
// One possible explanation, with every absent premise still present as
// an obligation. No consumer can use a hypothetical role as a proof.
export function derive(book,start,steps,last=0){
  const stages=[],translations=[],seen=new Set();
  let id=start;
  for(let j=0;j<=steps.length;j++){
    if(seen.has(id))throw Error('Circular explanation');
    seen.add(id);
    const edge=steps[j];
    if(!edge){
      if(j!==steps.length)throw Error('Missing step');
      stages.push(generate(needed(book,id),j,last));
      break;
    }
    const {to,at,out,via}=edge;
    const link=book.links.find(x=>x.from===id&&x.to===to&&x.out===out&&x.at===at);
    if(!link||!Number.isSafeInteger(via))throw Error('Incompatible link');
    const route=book.routes[link.via][via];
    if(!route)throw Error('Unknown law');
    const step=generate(needed(book,id),j,out);
    stages.push(step);
    const operations=route.map(i=>book.laws[i]);
    if(operations.some((v,i)=>i&&operations[i-1].y!==v.x))throw Error('Incompatible representations');
    const encode=operations[0].x,decode=operations.at(-1).y;
    const premise=instance(needed(book,to),j+1).assumptions[at];
    if(!encode.startsWith(sense(step.effect[0])+'/')||!decode.startsWith(sense(premise[0])+'/'))
      throw Error('Incompatible roles');
    const proposed=operations.map(t=>({contract:t.law,operation:t.contract.formula,
      investigation:t.contract.method,input:t.x,output:t.y}));
    translations.push({status:'open',source:step.effect,encode,proposed,decode,
      premise,index:at,rivals:['no encoding','different mechanism','does not establish this premise']});
    id=to;
  }
  const candidate=stages.at(-1).effect;
  const tests=stages.map(t=>t.question);
  const obligations=stages.flatMap((s,j)=>[
    ...s.needs.map((atom,i)=>({atom,stage:j,status:'unverified',
      ...(j&&translations[j-1].index===i?{proposedBy:j-1}:{})})),
    ...s.different.map(args=>({distinct:args,stage:j,status:'unverified'}))
  ]);
  return {status:'conjecture',stages,translations,tests,obligations,
    interpretations:['pursue','avoid','preserve','condition'].map(role=>({role,candidate}))};
}

export function destinations(book,depth=2){
  const by=new Map();
  for(const t of book.patterns)by.set(t.id,new Set());
  for(const l of book.links){
    if(book.routes[l.via].some(path=>path.length<=depth))by.get(l.from).add(l.to);
  }
  return [...by].map(([source,direct])=>{
    const indirect=new Set([...direct].flatMap(t=>[...by.get(t)]));
    indirect.delete(source);
    for(const next of direct)indirect.delete(next);
    return {source,direct:[...direct].sort(),extra:[...indirect].sort()};
  });
}
export function coverage(book){
  const cross=t=>t.from!==t.to;
  const pairs=xs=>unique(xs.filter(cross).map(t=>key(t.from,t.to))).length;
  const active=unique(book.links.map(t=>t.via)).map(s=>book.routes[s]).flat();
  const touched=new Set(active.flat());
  const used=active.filter(r=>r.length===1);
  const directly=new Set(used.flat());
  const use=book.laws.map((t,i)=>({law:t.law,immediate:directly.has(i),included:touched.has(i)}));
  const rounds=[];
  for(let k=1;k<=book.depth;k++){
    const group=destinations(book,k);
    const direct=group.reduce((n,v)=>n+v.direct.length,0);
    const added=group.reduce((n,v)=>n+v.extra.length,0);
    rounds.push({maxLaws:k,direct,added,total:direct+added,
      starts:group.filter(t=>t.direct.length).length,
      ends:unique(group.flatMap(t=>t.direct)).length});
  }
  return {coherences:book.patterns.length,distinctLaws:book.laws.length,
    literal:pairs(book.literal),sameRole:pairs(book.analogous),max:book.patterns.length*(book.patterns.length-1),
    rounds,directly:directly.size,participate:touched.size,use};
}
