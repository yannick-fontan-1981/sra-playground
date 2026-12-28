import assert from 'node:assert/strict';
import {arena} from './transfer-registers.mjs';
import {synthesize} from '../../src/gsa/factors/programs.mjs';
import {backwardSupports} from '../../src/gsa/factors/backward-supports.mjs';
import {initialState,tick,success} from '../../src/gsa/factors/instructions.mjs';
import {programState} from '../../src/gsa/factors/register-contrasts.mjs';
const launch=(f,word)=>tick(f,programState(initialState(f),word));
const solve=f=>synthesize(f,1+f.capacity,{limit:0,backwardPush:true});
export function supportTrials(){
  let lines=0,turns=0,border=0,simultaneous=0,contacts=0,impossible=0,noFloor=0,longest=0;
  for(const d of [[1,0],[-1,0],[0,1],[0,-1],[1,-1],[1,1],[-1,1],[-1,-1]]){
    const p=k=>d.map(v=>k*v),perp=[-d[1],d[0]];
    for(const ink of [4,40,400])for(const n of [2,3,5,9])for(const gap of [0,1,3]){
      const points=Array.from({length:n+2+gap},(_,i)=>p(i));
      const risks=[points.at(-1)],steps=[d,p(-1)];
      const f=arena(points.slice().reverse(),[p(0),p(1+gap)],[[],[ink+1]],{risks,steps,ink});
      f.capacity=gap+2*n-1;
      const t=solve(f);
      assert.equal(t.examined,0);
      const {word,contacts:chain}=t.best.supports;
      assert.equal(word.length,f.capacity);assert.equal(chain.length,n);
      for(const [i,c]of chain.entries()){
        assert.deepEqual(f.positions[c.support],p(i+gap));
        assert.deepEqual(f.positions[c.p],p(i+gap+1));
        assert.deepEqual(f.positions[c.landing],p(i+gap+2));
        assert.equal(c.absorbed,i===n-1);
      }
      assert(success(launch(f,word)));
      assert(!success(launch({...f,risks:new Set()},word)));noFloor++;
      assert(!synthesize(f,1+f.capacity,{limit:0}).best);
      assert(!backwardSupports(f,initialState(f),f.capacity-1));impossible++;
      assert(!backwardSupports(f,initialState(f),f.capacity,1));
      lines++;contacts+=chain.length;longest=Math.max(longest,word.length);
    }
    // A single displacement can have multiple recipients. Neutralising
    // one hazard then changes which conjunction can be reached.
    const row=[-2,-1,0,1,2].map(p);
    const f=arena(row,[p(0),p(1),p(-1)],[[],[0],[1]],{steps:[d,p(-1)],risks:[p(2),p(-2)]});
    f.capacity=1;
    assert.equal(solve(f).best.supports.contacts.length,2);simultaneous++;
    assert(!solve({...f,risks:new Set([f.site(p(2))])}).best);
    if(d.includes(0))for(const sign of [-1,1])for(const extent of [2,3,4]){
      const coords=(a,b)=>d.map((v,i)=>v*a+sign*perp[i]*b);
      const points=[];
      for(let a=0;a<=extent;a++)for(let b=-1;b<=extent;b++)points.push(coords(a,b));
      const steps=[d,p(-1),coords(0,1),coords(0,-1)];
      const g=arena(points,[p(0),p(1)],[[],[0]],{steps,risks:[coords(extent,extent)]});
      g.capacity=16;
      const plan=solve(g)?.best?.supports;
      assert(plan&&plan.contacts.length>=2&&success(launch(g,plan.word)));
      const axes=new Set(plan.contacts.map(c=>g.positions[c.landing].map((v,j)=>v-g.positions[c.p][j]).join()));
      assert(axes.size>1);
      const closed=arena(points.filter((_,j)=>j%(extent+2)!==0),[p(0),p(1)],
        [[],[0]],{steps,risks:[coords(extent,extent)]});
      closed.capacity=g.capacity;
      assert(!solve(closed).best);border++;
      turns++;
    }
  }
  return {lines,turns,border,simultaneous,contacts,impossible,noFloor,longest};
}
