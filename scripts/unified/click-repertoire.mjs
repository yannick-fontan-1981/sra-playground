// How often is a historical click present before ranking? The chosen
// click is one demonstrated possibility, not the only legal solution.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {positions,options} from './credit-experiments.mjs';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {describe,balanced,induce,features,predict} from '../../src/gsa/factors/induction.mjs';
import {equivalentOpening,donorsFor} from './changed-use-audit.mjs';
import {effects,situation} from '../../src/gsa/factors/changed-use.mjs';
const input=c=>c.point?{d:c.action,p:[c.point.x,c.point.y]}:{d:c.action};
const sum=(a,f)=>a.reduce((s,t)=>s+f(t),0);
const round=n=>Math.round(n*1000)/1000;

export function sample(dir){
  const reference=read(evidence+'U436b-uses.json.gz').details;
  return successes.map((code,i)=>{
    const source=read(join(dir,code+'.json.gz')),rows=source.examples;
    assert.equal(digest(rows),source.digest);
    const tasks=[];
    let prev,level=0;
    for(const [j,t]of rows.entries()){
      if(t.action===6){
        const a=scan(t.view),to=key(input(t).p),prior=prev&&Number.isInteger(prev.action)?scan(prev.view):undefined;
        const role=prior?situation(prior,input(prev),a):undefined;
        const places=a.objects.map(u=>({shape:describe(u),relation:role?.({d:6,p:u.point})??0,chosen:key(u.point)===to}));
        const comparison=reference[i].tasks.find(q=>q.i+1===j);
        if(comparison)assert(positions(rows).includes(j-1));
        const representative=comparison?options(prev.view,prev.menu,inputAsOp(prev),t.view,t.menu)
          .some(o=>o.action===6&&key(input(o).p)===to):false;
        tasks.push({j,level,places,hasPrior:!!prior,credit:t.credit,
          exact:places.some(t=>t.chosen),anyObject:!!a.label(input(t).p)?.bounded,
          compared:!!comparison,representative,omitted:!!comparison?.end&&!comparison.expected.credit.ceiling});
      }
      prev=t.credit?undefined:t;
      if(t.credit)level++;
    }
    assert.equal(reference[i].code,code);
    return {code,fold:reference[i].fold,hash:source.hash,basis:equivalentOpening(rows[0].view),tasks};
  });
}
const inputAsOp=t=>({action:t.action,...t.point&&{point:t.point}});

function teach(games,name,vocabulary){
  const weighted=[];
  for(const g of games){
    const samples=g.tasks.filter(t=>t.exact&&t.places.length>1&&(name!=='relation'||t.hasPrior));
    if(samples.length)weighted.push(balanced(samples.map(t=>{
      const yes=[],no=[];
      for(const p of t.places)(p.chosen?yes:no).push(p[name]);
      return {yes,no};
    })));
  }
  return induce(weighted,{vocabulary});
}
function success(scores,rank,chosen){
  if(!scores.length)return 0;
  const score=scores[chosen];
  const good=scores.filter(t=>t>score).length,peers=scores.filter(t=>t===score).length;
  return Math.min(1,Math.max(0,rank-good)/peers);
}
export function audit(games){
  const rows=[];
  for(const g of games){
    const donors=donorsFor(games,g);
    const tree=teach(donors,'shape',features),relations=teach(donors,'relation',effects);
    for(const t of g.tasks){
      const {places,...proof}=t;
      const shape=places.map(p=>predict(tree,p.shape,undefined,features));
      const type=places.map(p=>t.hasPrior?predict(relations,p.relation,undefined,effects):.5);
      const scores={uniform:places.map(()=>0),shape,type,both:shape.map((x,i)=>x+type[i])};
      const picked=places.findIndex(p=>p.chosen);
      const metrics=Object.fromEntries(Object.entries(scores).map(([k,v])=>[k,
        [1,4,8].map(n=>picked<0?0:success(v,n,picked))]));
      rows.push({...proof,fold:g.fold,code:g.code,choices:places.length,metrics});
    }
  }
  const groups={all:()=>true,credit:t=>t.credit,comparison:t=>t.credit&&t.compared,omitted:t=>t.omitted,
    later:t=>t.level>=2&&t.credit,initial:t=>!t.hasPrior,after:t=>t.hasPrior};
  const summarize=a=>({clicks:a.length,games:new Set(a.map(t=>t.code)).size,objects:sum(a,t=>t.choices),
    inObject:a.filter(t=>t.anyObject).length,exact:a.filter(t=>t.exact).length,
    compact:a.filter(t=>t.representative).length,
    hits:Object.fromEntries(['uniform','shape','type','both'].map(k=>[k,[0,1,2].map(i=>round(sum(a,t=>t.metrics[k][i])))]))});
  return {rows,summary:{scope:'Agreement with a demonstrated click, not sole correctness or native credit. Top 1, 4 and 8 expected hits with ties averaged. Only bounded component representatives are counted.',
    sources:digest(games.map(t=>t.hash)),groups:Object.fromEntries(Object.entries(groups).map(([k,f])=>[k,summarize(rows.filter(f))]))}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=audit(sample(process.argv[2]));
  save(evidence+'U436d-clicks.json.gz',data);
  save(evidence+'U436d-clicks.json',data.summary);
  for(const [k,t]of Object.entries(data.summary.groups))console.log(k,t.clicks,t.exact,t.compact,JSON.stringify(t.hits));
}
