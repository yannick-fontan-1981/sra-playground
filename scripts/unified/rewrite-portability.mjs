// Portability of site rewrites. The donors supply relations between
// variables. Apply the antecedent to an unseen situation *before* looking
// at the outcome. Matching a free output variable is only structural.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {mentors,decode} from './distill-records.mjs';
import {readProbes,consequence} from './precedence-probes.mjs';
import {sheet} from '../../src/gsa/factors/substrate.mjs';
import {scan,key,at} from '../../src/gsa/factors/scene.mjs';
import {picture} from '../../src/gsa/factors/transactions.mjs';
import {lift} from '../../src/gsa/factors/replacements.mjs';

const frequency=(m,k)=>m.set(k,(m.get(k)??0)+1);
const alpha=([addresses,terms])=>{
  const seen=new Map();
  function variable(v){
    if(!seen.has(v))seen.set(v,seen.size);
    return seen.get(v);
  }
  for(const [,x] of terms)variable(x);
  return JSON.stringify([addresses,terms.map(([p,x,y])=>[p,variable(x),variable(y)])]);
};
const form=schema=>schema&&schema.variants.map(({terms,tests})=>
  alpha([terms,tests.map(t=>[t.offset,t.from,t.to])])).sort()[0];
export function trials(source,rows,mentor){
  const index=new Map(rows.map(t=>[t.index,t])),tests=[];
  let opening;
  const events=source.events;
  const view=i=>({rows:decode(events[i].frame,events[i].w)});
  for(const [i,a] of events.entries()){
    if(a.credit||typeof a.d!=='number'){opening=undefined;continue}
    if(!opening){
      const spaces=sheet(scan(view(i).rows)).visible;
      for(const r of spaces)r.lookup=new Map(r.items.map(t=>[key(t.p),t.id]));
      opening=spaces;
    }
    function append(ops,end,origin){
      if(!ops.every(t=>t?.xy&&t.d===6))return;
      const space=opening.find(s=>s.hit(ops[0].xy));
      if(!space)return;
      const ids=ops.map(t=>space.hit(t.xy)?.id);
      if(ids.includes(undefined)||new Set(ids).size!==ids.length)return;
      const old=picture(view(i),space),now=picture(end,space);
      const schema=lift(space,ids,old,now);
      tests.push({i,space,ids,old,now,origin,observed:form(schema),contraction:!!schema?.roles.length});
    }
    append([a],view(i+1),'single');
    const r=index.get(i),b=events[i+1];
    if(!r||r.same)continue;
    if(!r.credit&&consequence(mentor,source,r)==='continue')
      append([b],{rows:decode(r.frame,a.w)},'alternative');
    if(!b.credit)append([a,b],view(i+2),'pair');
  }
  return tests;
}
function program(code){
  const [args,body]=JSON.parse(code);
  const inputs=new Set(body.map(t=>t[1]));
  const concrete=body.every(t=>inputs.has(t[2]));
  const rotations=[];
  for(const s of [0,1])for(const u of [-1,1])for(const v of [-1,1]){
    const turn=p=>[u*p[s],v*p[1-s]];
    rotations.push({terms:args.map(turn),guards:body.map(([p,t,b])=>[turn(p),t,b])});
  }
  return {length:args.length,code,rotations,concrete,structured:body.length>1};
}
export function applies(schema,{space,ids,old},out){
  if(ids.length!==schema.length)return false;
  const origin=space.items[ids[0]].p;
  const where=d=>space.lookup.get(key(at(origin,d)));
  for(const {terms,guards} of schema.rotations){
    if(!terms.every((d,j)=>where(d)===ids[j]))continue;
    const chosen=new Map(),inverse=new Map();
    let ok=true;
    for(const [p,t] of guards){
      const k=where(p),v=old[k];
      if(k===undefined||chosen.has(t)&&chosen.get(t)!==v||inverse.has(v)&&inverse.get(v)!==t){
        ok=false;break;
      }
      chosen.set(t,v);inverse.set(v,t);
    }
    if(ok){
      if(!out)return true;
      const projection=old.slice();
      for(const [offset,,name] of guards)projection[where(offset)]=chosen.get(name);
      out.add(projection.join('.'));
    }
  }
  return !!out?.size;
}
function fit(train,library){
  const support=new Map();
  for(const c of train){
    const donor=library.get(c);
    const counts=new Map();
    for(const x of donor)if(x.observed)frequency(counts,x.observed);
    for(const [code,n] of counts){
      const t=support.get(code)??{...program(code),sources:0,mass:0};
      t.sources++;t.mass+=n/donor.length;support.set(code,t);
    }
  }
  return [...support.values()].sort((a,b)=>b.sources-a.sources||b.mass-a.mass||
    (a.code<b.code?-1:a.code>b.code?1:0));
}
function test(trials,catalogue){
  const result=[];
  for(const t of trials){
    const {origin,i,observed,contraction}=t;
    const already=catalogue.find(x=>x.code===observed);
    const hypotheses=catalogue.filter(x=>applies(x,t));
    if(already)assert(hypotheses.includes(already));
    const first=hypotheses[0],several=hypotheses.find(x=>x.structured),bound=hypotheses.find(x=>x.concrete);
    let forecast;
    if(bound){
      const proposals=new Set();
      applies(bound,t,proposals);
      forecast=proposals.size===1?(proposals.has(t.now.join('.'))?'verified':'refuted'):'ambiguous';
    }
    result.push({forecast,origin,i,observed,contraction,support:already?.sources??0,
      alternatives:hypotheses.length,first:first?.code,multiple:several?.code,concrete:bound?.code});
  }
  return result;
}
export function stats(rows){
  const a={trials:rows.length};
  for(const r of rows){
    const add=k=>a[k]=(a[k]??0)+1;
    if(r.forecast)add(r.forecast);
    if(r.observed){
      add('witness');
      if(r.contraction)add('contraction');
      const complex=JSON.parse(r.observed)[1].length>1;
      if(complex)add('complex');
      if(r.support){
        add('shared');
        if(complex)add('sharedComplex');
        if(r.support>1)add('replicated');
      }
    }
    for(const x of ['first','multiple','concrete'])if(r[x]){
      add(x);if(r.observed===r[x])add(x+'Match');
    }
  }
  return a;
}
export function survey(dir){
  const bank=read(evidence+'U28-bank.json.gz'),library=new Map(),records={};
  for(const m of mentors){
    const {source,proof,rows}=readProbes(dir,m);
    const data=trials(source,rows,m);
    library.set(m.code,data);records[m.code]={hash:m.hash,proof};
  }
  const folds=bank.cohorts.map(({train,test:held})=>{
    const donors=train.filter(c=>library.has(c)),recipients=held.filter(c=>library.has(c));
    assert(donors.every(c=>!held.includes(c)));
    const catalogue=fit(donors,library);
    for(const c of recipients){
      const rows=test(library.get(c),catalogue);
      Object.assign(records[c],{rows,stats:stats(rows)});
    }
    return {donors,recipients,programs:catalogue.map(({code,sources,concrete})=>({code,sources,concrete}))};
  });
  const rows=Object.values(records).flatMap(t=>t.rows);
  return {mentors:digest(mentors),split:digest(bank.identities),folds,records,
    all:stats(rows),byOrigin:Object.fromEntries(['single','alternative','pair'].map(k=>[k,stats(rows.filter(t=>t.origin===k))]))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const result=survey(process.argv[2]);
  save(process.argv[3]??evidence+'U79-portability.json.gz',result);
  console.log(result.all,result.byOrigin);
}
