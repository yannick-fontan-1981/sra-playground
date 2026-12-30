// Independent, finite reference. Enumerating bijections is confined to
// the examiner. The autonomous pilot never retains these assignments.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {bind,completion,project,recover} from '../../src/gsa/factors/meaning-assignment.mjs';
import {read,save} from './harness.mjs';

const ids=n=>Array.from({length:n},(_,i)=>i);
function* assignments(domains,current=[]){
  if(current.length===domains.length){yield current;return}
  for(const t of domains[current.length])if(!current.includes(t))
    yield*assignments(domains,[...current,t]);
}
const sorted=s=>[...new Set(s)].sort((a,b)=>a-b);
const expected=(assignments,i)=>sorted(assignments.map(a=>a[i]));
export function examineEdges(rows,cols){
  const summary={rows,cols,problems:0,feasible:0,edges:0,nonlocal:0,eliminated:0};
  for(let mask=0;mask<2**(rows*cols);mask++){
    const domains=ids(rows).map(i=>ids(cols).filter(j=>mask>>i*cols+j&1));
    const all=[...assignments(domains)];
    const verified=bind(domains,cols);
    summary.problems++;
    assert.equal(verified.possible,!!all.length);
    if(!all.length){
      const {rows:need,slots}=verified.witness;
      assert(need.length>slots.length);
      assert.deepEqual(sorted(need.flatMap(i=>domains[i])),sorted(slots));
      if(domains.every(t=>t.length))summary.nonlocal++;
      continue;
    }
    summary.feasible++;
    for(let i=0;i<rows;i++){
      const observed=expected(all,i);
      assert.deepEqual(verified.roles[i],observed);
      summary.edges+=observed.length;
      summary.eliminated+=domains[i].length-observed.length;
    }
  }
  return summary;
}

export function checkProjection(){
  const counts={conditions:0,guaranteed:0,possible:0,refused:0,nonlocal:0};
  const capacity=[1,2,3],domain=capacity.map(()=>ids(capacity.length));
  const maps=[...assignments(domain)];
  function outcome(h,values,list,p){
    return list.reduce((v,k)=>v.map((x,j)=>{
      const z=x+h.amounts[k][p[j]];
      return h.law==='cycle'?z%(capacity[j]+1):Math.min(z,capacity[j]);
    }),values);
  }
  for(const law of ['cycle','clip']){
    const h={capacity,law,amounts:[[0,1,2],[1,1,0],[2,0,0],[1,0,2]]};
    const start=[1,0,2];
    for(const binding of maps)for(const used of [[],[0],[1],[1,0]]){
      const samples=[];
      let values=start;
      for(const i of used){
        const b=outcome(h,values,[i],binding);
        samples.push({i,a:values,b});values=b;
      }
      const live=maps.filter(p=>samples.every(({i,a,b})=>outcome(h,a,[i],p).join()===b.join()));
      const relation=recover(h,samples);
      assert(relation.possible);
      assert.deepEqual(relation.roles,domain.map((_,i)=>expected(live,i)));
      for(const path of [[2],[3],[2,3],[3,2]]){
        const future=project(relation,values,path);
        for(let x=0;x<=1;x++)for(let y=0;y<=2;y++)for(let z=0;z<=3;z++){
          for(const targets of [[[x],[y],[z]],[[x],null,[z,(z+1)%4]]]){
            const okay=live.filter(p=>outcome(h,values,path,p).every((v,j)=>
              !targets[j]||targets[j].includes(v)));
            const goal=completion(relation,future,targets);
            assert.equal(goal.kind,!okay.length?'refused':okay.length===live.length?'guaranteed':'possible');
            if(okay.length)assert.deepEqual(goal.roles,domain.map((_,i)=>expected(okay,i)));
            if(goal.witness)counts.nonlocal++;
            counts[goal.kind]++;counts.conditions++;
          }
        }
      }
    }
  }
  return counts;
}

export function examine(){
  return {scope:'Small exhaustive checks on abstract roles and direct simulation on unequal capacities. No native generalisation claim.',
    domains:[[1,1],[2,3],[3,3],[3,4]].map(([a,b])=>examineEdges(a,b)),outcomes:checkProjection()};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const file='docs/unified/evidence/U592e-finite.json';
  const result=examine();
  if(process.argv[2]==='--save')save(file,result);
  else assert.deepEqual(result,read(file));
  console.log(result);
}
