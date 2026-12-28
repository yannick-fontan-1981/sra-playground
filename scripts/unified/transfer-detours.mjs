import assert from 'node:assert/strict';
import {examineDetour} from '../../src/gsa/factors/visible-windows.mjs';

// Costed cycles with one-way exits, optional supply and a phase which
// can close an edge after service. Check against exhaustive action words.
export function auditDetours(){
  let cases=0,returned=0,withdrawn=0,lostAfterService=0,neededSupply=0;
  for(const n of [3,4,7,9])for(const flip of [true,false])for(const supply of [true,false])
  for(const amount of [2,3,4,7,9])for(const left of [2,3,5,7,8]){
    const menu=['next','prior','serve','refill'];
    function step(t,op){
      let {p,served,used,amount:a}=t;
      if(!a)return;
      a--;
      if(op==='serve'){
        if(served||p!==1)return;
        served=true;
      }else if(op==='refill'){
        if(!supply||used||p!==1)return;
        used=true;a=n+2;
      }else if(op==='prior'){
        if(!p||served&&flip)return;
        p--;
      }else p=(p+1)%n;
      return {state:{p,served,used,amount:a},deposit:op==='refill'};
    }
    const first=step({p:0,served:false,used:false,amount},'next').state;
    const view=new Map([['0,0','measured']]);
    const projection={first,step,position:t=>[t.p,0],menu,remaining:left,margin:true,
      command:'next',signature:t=>[t.p,t.served,t.used,t.amount].join('/')};
    const earlier={compatible:true,evidence:{last:'actually seen'}};
    const price=through=>examineDetour(projection,view,through,earlier,.12);
    const out=['next','serve'],immediate=price(out.slice(0,1)),t=price(out);
    const words=(s,depth)=>{
      if(!s?.amount)return Infinity;
      if(s.p===0)return depth;
      if(depth===left)return Infinity;
      return Math.min(...menu.map(m=>words(step(s,m)?.state,depth+1)));
    };
    const best=words(step(first,'serve')?.state,2);
    assert.equal(t.witness?.commands?.length??Infinity,best);
    if(isFinite(best)){
      returned++;
      if(t.witness.commands.includes('refill'))neededSupply++;
      const a=examineDetour(projection,view,out,{compatible:false,evidence:earlier.evidence},.12);
      assert.equal(a.trust,0);
      assert(t.gain>a.gain);
      withdrawn++;
    }else if(immediate.trust)lostAfterService++;
    cases++;
  }
  return {cases,returned,withdrawn,lostAfterService,neededSupply};
}
