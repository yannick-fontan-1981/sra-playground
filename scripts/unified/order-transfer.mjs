// Distinct, symbolic procedures with five anonymous one-use operations.
// No ARC records are imported here. The coordinator presents a successful
// example and the outcome of requested trials. Other tasks restrict which
// orders are possible. The learner sees the observable operation types,
// with new handles and a different display order on each occasion.
import assert from 'node:assert/strict';
import {conditionsOfOrder,induceOrders} from '../../src/gsa/factors/sequence-conditions.mjs';
import {perturbations} from '../../src/gsa/factors/plan-tests.mjs';
import {indices} from '../../src/gsa/factors/collections.mjs';
import {read,save,evidence} from './harness.mjs';
function random(seed){
  return n=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return Math.floor(n*seed/4294967296);
  };
}
function shuffle(items,next){
  const a=items.slice();
  for(let i=a.length;i>1;i--){
    const j=next(i);
    [a[i-1],a[j]]=[a[j],a[i-1]];
  }
  return a;
}

const key=t=>t.join(',');
const same=(a,b)=>key(a)===key(b);
function edits(source){
  const result=[];
  for(const [i,item]of source.entries()){
    const other=source.filter(x=>x!==item);
    result.push(other);
    for(const j of source.keys())if(i!==j)
      result.push([...other.slice(0,j),item,...other.slice(j)]);
  }
  return [...new Map(result.map(t=>[key(t),t])).values()];
}
// The following six mechanisms are used only to answer queries, never
// to identify a case or select a trial. The last two can violate the
// hypothesis that necessities and precedence alone describe the law.
function world(type,roles){
  const [a,b,c,d,e]=roles;
  return sequence=>{
    const at=i=>sequence.indexOf(i),present=i=>at(i)>=0,needs=(...xs)=>xs.every(present);
    const before=(x,y)=>needs(x,y)&&at(x)<at(y);
    switch(type){
      case 'concurrent':return needs(a,b,c,d);
      case 'dependency':return before(a,b)&&before(c,b)&&present(d);
      case 'conditional':return needs(a,c)&&(!present(b)||before(c,b))&&(!present(e)||before(a,e));
      case 'chain':return before(a,b)&&before(b,c)&&before(c,d);
      case 'substitutes':return (before(a,b)||before(c,d))&&present(e);
      case 'window':return needs(a,b,c)&&at(a)+1===at(b)&&before(b,c);
    }
  };
}
// Compare trials on the same held-out pool, including the same number of
// positive and negative choices available to each policy. Abstention loses
// the opportunity, but is distinguished from an incorrect prediction.
const distance=(a,b)=>{
  let previous=indices(b.length+1);
  for(const [i,x]of a.entries()){
    const row=[i+1];
    for(const [j,y]of b.entries())row.push(Math.min(1+row[j],1+previous[j+1],previous[j]+Number(x!==y)));
    previous=row;
  }
  return previous.at(-1);
};
function neighbor(train,seq){
  let cost=Infinity,answer;
  for(const t of train){
    const n=distance(seq,t.seq);
    if(n<cost){answer=t.value;cost=n}
    else if(n===cost&&answer!==t.value)answer=undefined;
  }
  return answer;
}
export function compareOrders(count=48,seed=113121,n=5,fresh=false){
  const all=perturbations(n,{exhaustive:n});assert(n===5||n===6);
  const summary=[];
  for(const [k,type]of ['concurrent','dependency','conditional','chain','substitutes','window'].entries()){
    const next=random(seed+k*1009);
    const methods=fresh?['contrast','expanded','wide','revised']:
      ['literal','nearest','pair','joint','contrast','random','expanded','mixed','wide','revised'];
    const groups=methods.map(method=>({
      method,experiments:0,accepted:0,rejected:0,correct:0,wrong:0,unknown:0,
      tasks:0,possible:0,solved:0,falseAlarm:0,abstained:0,models:0
    }));
    for(let t=0;t<count;t++){
      const accepts=world(type,shuffle(indices(n),next));
      const pool=shuffle(all,next);
      const demonstration=pool.find(v=>v.length===n&&accepts(v));
      assert(demonstration);
      const base=[demonstration,...demonstration.map(x=>demonstration.filter(y=>y!==x))];
      // Draw the evaluation pool BEFORE picking any follow-up question.
      const reserve=new Set(base.map(key));
      const unused=pool.filter(t=>!reserve.has(key(t)));
      const available=unused.slice(0,120);
      const candidates=unused.slice(120,320);
      const byKey=new Set(available.map(key));
      const near=edits(demonstration).filter(t=>byKey.has(key(t)));
      const ask=seq=>({seq,value:accepts(seq)});
      const domain=shuffle(indices(n),next).map((role,i)=>({role,handle:t*11+i}));
      const present=seq=>seq.map(j=>domain.find(t=>t.role===j));
      const transfer=candidates.map(original=>({choices:present(original),accepted:accepts(original)}));
      const hear=t=>t.choices.map(u=>u.role);
      const trials=[];
      for(let start=0;start<transfer.length;start+=20)trials.push(transfer.slice(start,start+20));
      // All methods receive the same starting example and its deletions.
      // Literal matching and the two-literal cap are given the same
      // measurement budget as induction with larger conjunctions.
      const more=20-base.length;
      const byContrast=near.concat(available.filter(t=>!near.some(x=>same(x,t)))).slice(0,more);
      for(const g of groups){
        const mixed=byContrast.slice(0,Math.floor(more/2));
        mixed.push(...available.filter(t=>!mixed.some(x=>same(t,x))).slice(0,more-mixed.length));
        const enlarged=byContrast.concat(available.filter(t=>!byContrast.some(x=>same(t,x)))).slice(0,64-base.length);
        const train=base.concat(['wide','revised'].includes(g.method)?enlarged:g.method==='joint'?[]:g.method==='random'?available.slice(0,more):
          g.method==='mixed'?mixed:byContrast).map(ask);
        assert.equal(train.length,new Set(train.map(t=>key(t.seq))).size);
        assert(!train.some(t=>candidates.some(u=>same(t.seq,u))));
        const extended=['expanded','mixed','revised'].includes(g.method);
        const model=extended?induceOrders(n,train,{width:8}):
          conditionsOfOrder(n,train,{width:g.method==='pair'?2:8});
        g.experiments+=train.length;
        g.models+=Number(!['literal','nearest'].includes(g.method)&&(model.explanation?.status??model.status)==='proposed');
        const exact=new Map(train.map(v=>[key(v.seq),v.value]));
        const test=seq=>g.method==='literal'?exact.get(key(seq)):g.method==='nearest'?neighbor(train,seq):model.predict(seq);
        for(const series of trials){
          const offered=[];
          for(const t of series){
            const y=test(hear(t));
            if(t.accepted)g.accepted++;else g.rejected++;
            if(y==null)g.unknown++;else if(y===t.accepted)g.correct++;else g.wrong++;
            if(y===true)offered.push(t);
          }
          g.tasks++;
          if(series.some(t=>t.accepted))g.possible++;
          if(!offered.length){g.abstained++;continue}
          offered.sort((a,b)=>a.choices.length-b.choices.length);
          if(offered[0].accepted)g.solved++;else g.falseAlarm++;
        }
      }
    }
    summary.push({type,size:n,worlds:count,groups});
  }
  return summary;
}
if(import.meta.main){
  const mode=process.argv[2]??'--check',path=evidence+'U211t-orders.json';
  const rows=compareOrders().concat(compareOrders(36,4561223,6,true));
  if(mode==='--write')save(path,rows);else{assert.equal(mode,'--check');assert.deepEqual(rows,read(path))}
  for(const a of rows)console.log(a.size,a.type,a.groups[0].possible,a.groups.filter(t=>['contrast','expanded','wide','revised'].includes(t.method)).map(t=>
    [t.method,t.solved,t.falseAlarm,t.wrong,t.unknown].join('/')).join(' '));
}
