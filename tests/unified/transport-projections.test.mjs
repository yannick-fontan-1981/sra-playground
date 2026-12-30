import assert from 'node:assert/strict';
import test from 'node:test';
import {incidenceCapacity} from '../../src/gsa/incidence-capacity.ts';
import {reserveRoute} from '../../src/gsa/factors/reserved-route.mjs';
import {tour} from '../../src/gsa/factors/itinerary.mjs';
import {reservePrefixes} from '../../src/gsa/factors/reserved-prefixes.mjs';
import {prefixDomain} from '../../src/gsa/factors/marginal-plan.mjs';

test('all binary events agree with subset enumeration, including simultaneous claims at the same intersection',()=>{
  const unit=[[0,0],[0,1],[1,0],[1,1],[0,0],[1,0]];
  for(let n=0;n<=unit.length;n++){
    const events=unit.slice(0,n);
    const groups=new Map();
    for(let mask=0;mask<2**n;mask++){
      const counts=[0,0,0,0];
      for(let i=0;i<n;i++)if(mask&(1<<i)){
        const [x,y]=events[i]; counts[x]++;counts[y+2]++;
      }
      const k=counts.join('/');
      if(!groups.has(k))groups.set(k,[]);
      groups.get(k).push(mask);
    }
    for(let a=0;a<=n;a++)for(let b=0;b<=n-a;b++)for(let c=0;c<=a+b;c++){
      const d=a+b-c,ref=groups.get([a,b,c,d].join('/'))??[];
      const t=incidenceCapacity(events,[a,b],[c,d]);
      assert.equal(t.possible,ref.length>0);
      if(!t.possible)continue;
      for(let j=0;j<n;j++){
        assert.equal(t.active.includes(j),ref.every(x=>x&(1<<j)));
        assert.equal(t.inactive.includes(j),ref.every(x=>!(x&(1<<j))));
      }
    }
  }
  assert.equal(incidenceCapacity([[1,0]],[1],[1]),undefined);
  assert.equal(incidenceCapacity([[0,0]],[1],[1],0),undefined);
  assert.equal(incidenceCapacity([[0,0]],[2],[2]).possible,false);
});

test('a feasible matching can still seal a disconnected cycle',()=>{
  const edges=[[1],[3],[4],[],[2]].map(row=>row.map(to=>({to})));
  const required=edges.map((_,i)=>i);
  const fit=reserveRoute(edges,0,3,new Set(required.slice(1)));
  assert(!fit.impossible);
  assert.equal(tour({edges,start:0,goal:3,required,propagate:true,exclusive:{}}),undefined);
  const partial=tour({edges,start:0,goal:3,required:[1],propagate:true,exclusive:{}});
  assert.equal(partial.exclusive,undefined);
  assert.deepEqual(partial.path.map(e=>e.to),[1,3]);
});

test('pruning and priority preserve exactly the feasible full routes on four sites',()=>{
  for(let bits=0;bits<4096;bits++){
    let k=0;
    const required=[0,1,2,3];
    const edges=required.map(i=>required.flatMap(to=>to!==i&&bits&(1<<k++)?[{to}]:[]));
    const ref=[[0,1,2,3],[0,2,1,3]].filter(path=>path.slice(1).every((v,i)=>edges[path[i]].some(e=>e.to===v)));
    for(const rankRoute of [false,true]){
      const t=tour({edges,start:0,goal:3,required,propagate:true,exclusive:{rankRoute}});
      assert.equal(!!t,!!ref.length);
      if(t)assert(ref.some(p=>p.slice(1).every((n,i)=>t.path[i].to===n)));
    }
  }
});

test('the prefix guard keeps ambiguous alternatives, rejects reuse and respects a forced intermediate length',()=>{
  const paths=[[0,1],[2,3]],coord=i=>[i>>1,i%2];
  const domains=paths.map(path=>prefixDomain(path,()=>[]));
  const forced=reservePrefixes(domains,coord,[1,2],[2,1]);
  assert.deepEqual(forced.open.map(r=>r[0].end),[1,2]);
  assert.equal(reservePrefixes(domains,()=>undefined,[1,2],[2,1]),undefined);
  assert.equal(reservePrefixes([domains[0],domains[0]],coord,[1,2],[2,1]),undefined);
  const unknown=reservePrefixes(domains,coord,[1,1],[1,1]);
  assert.equal(unknown.proof.priority,undefined);
  assert(unknown.open.every(row=>row.length===3));
  assert(reservePrefixes(domains,coord,[0,1],[0,1]).impossible);
});
