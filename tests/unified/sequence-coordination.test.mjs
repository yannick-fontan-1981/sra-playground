import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {admission} from '../../src/gsa/knowledge/common/admitted-relations.mjs';
import {recognizeBands,readBands} from '../../src/gsa/knowledge/common/ordered-bands.mjs';
import {advance,reduceMenu,agreement,joinPrefixes} from '../../src/gsa/knowledge/common/shared-prefixes.mjs';
import {perceive,construct,anticipate,createLexicon,reflect}
  from '../../src/gsa/knowledge/common/sequence-coordination.mjs';
import {sequence} from '../../scripts/unified/transmission/sequence.mjs';

function room(extra={}){
  const cost=measure({...initialEffort(),...extra},{direct:true});
  return {cost,g:generation(cost,'test'),remaining:20};
}

function stripe(n=0,signs=[0,1,0],rad=3){
  const frame=Array.from({length:36},()=>Array(60).fill(9));
  const h=rad+2,end=2*h+4+(signs.length-1)*2*rad,cy=5+h;
  for(let i=4;i<=end;i++)frame[5][i]=frame[5+2*h][i]=2;
  for(let y=5;y<=5+2*h;y++)frame[y][4]=frame[y][end]=2;
  for(const [i,k]of signs.entries()){
    const x=4+h+2*rad*i;
    for(let z=1-rad;z<rad;z++){
      if(i===n)for(const a of [-rad,rad]){
        frame[cy+a][x+z]=4;frame[cy+z][x+a]=4;
      }
      if(i<n)for(let v=1-rad;v<rad;v++)frame[cy+v][x+z]=12;
    }
    frame[cy][x]=7;
    if(k)frame[cy][x+1]=7;
  }
  return frame;
}
const rotate=f=>f[0].map((_,i)=>f.map(t=>15-t[i]).reverse());
const view=(t,n)=>recognizeBands(scan(t),[1,3],n??room().g);
test('Variable pitch and palette, either orientation and either end. Stable stencils under a new surface',()=>{
  for(const r of [3,4,5]){
    let source=stripe(0,undefined,r),after=stripe(2,undefined,r),finished=stripe(3,undefined,r);
    for(let i=0;i<4;i++){
      const x=view(source);
      assert.deepEqual(x.words,[[0,1,0]]);
      assert.deepEqual(readBands(scan(after),x.strips,room().g),[2]);
      assert.deepEqual(readBands(scan(finished),x.strips,room().g),[3]);
      source=rotate(source);after=rotate(after);finished=rotate(finished);
    }
  }
});
test('An empty meter or a changed interior does not identify a sign',()=>{
  const src=stripe(),empty=stripe(0,[1,1,1]);
  assert(!view(empty));
  const next=stripe(1,[0,0,1]);
  assert(!readBands(scan(next),view(src).strips,room().g));
  assert(!recognizeBands(scan(src),[6],room().g));
  assert(!view(src,room({edges:0}).g));
});
test('A binding has to survive exclusivity and can be retracted after a new response',()=>{
  const {g,cost}=room();
  assert.deepEqual(reduceMenu([[3],[1,3],[1,2]],g),[[3],[1],[2]]);
  assert(!reduceMenu([[3],[3]],g));
  const words=createLexicon();
  const x=perceive(scan(stripe()),[1,3],g,null,{});
  const run=stimulus=>{
    const z=room(),req={id:'a',ref:'b',law:{}};
    const built=construct(stimulus,req,z,()=>true,z.g,{},{}),c=built.steps[0];
    assert(!anticipate(stimulus,null,{d:3},z.cost));
    return [anticipate(stimulus,null,c,z.cost),z.cost];
  };
  const [receipt,b]=run(x);
  assert.equal(receipt.test,true);
  assert.equal(reflect(x,null,scan(stripe(1)),receipt,b,{}).status,'confirmed');
  assert.deepEqual(x.domains,[[1],[3]]);
  assert.equal(words.settle(x,cost),undefined);
  x.projection.finish=true;
  assert.equal(words.settle(x,cost).bindings,2);
  words.boundary(false);
  const y=perceive(scan(stripe()),[1,3],g,words,{});
  assert.equal(y.recalled,2);
  const [p,limit]=run(y);
  const report=reflect(y,null,scan(stripe()),p,limit,{});
  assert.equal(report.revision.removed,true);
  assert.equal(report.status,'contradicted');
  assert.deepEqual(y.domains,[[3],[1]]);
  words.boundary(true);
  assert.equal(perceive(scan(stripe()),[1,3],g,words,{}).recalled,0);
});
test('Only a useful intervention breaks unrelated progress. A secured task stays complete',()=>{
  const w=[[0,1,2],[0,2],[1,0]];
  assert.deepEqual(advance(w,[2,1,2],3,'interrupt'),[2,1,2]);
  assert.deepEqual(advance(w,[1,1,2],2,'interrupt'),[0,2,2]);
  assert.deepEqual(advance(w,[1,1,2],2,'independent'),[1,2,2]);
  assert.deepEqual(advance([[1,1,0],[1,2]],[2,0],1,'overlap'),[2,1]);
});
test('The first dynamics proposes a short route. An incompatible competitor supplies a different plan',()=>{
  const w=[[0,1,0],[1,2]],laws=['independent','overlap','interrupt'];
  const plan=z=>agreement(w,[0,0],laws,7,z.g,z.cost);
  const call=room(),result=plan(call);
  assert.deepEqual(result.trials[0].result.plan,[0,1,0,2]);
  assert.deepEqual(result.trials[0].tests.map(t=>t.complete),[true,false,false]);
  assert.deepEqual(result.plan,[0,1,0,1,2]);
  assert.equal(call.cost.budget.walks,6);
  for(const cap of [{walks:1},{search:2},{edges:2}])assert(!plan(room(cap)).plan);
  const f=room(),t=joinPrefixes(w,[0,0],'interrupt',4,f.g,f.cost);
  assert.equal(t.stop,'outside-horizon');
});
test('For short words the proposed length agrees with exhaustive strings independent of the planner',()=>{
  const singles=['0','1','01','10','11','00','011','100','000','101'];
  for(const a of singles)for(const b of singles){
    const w=[a,b].map(t=>[...t].map(Number));
    for(const law of ['independent','interrupt','overlap']){
      const z=room(),q=joinPrefixes(w,[0,0],law,a.length+b.length,z.g,z.cost);
      function ok(text){
        const prefixes=['',''];
        for(const sign of text){
          const active=[a,b].map((v,i)=>v[prefixes[i].length]===sign);
          if(!active.some(Boolean))continue;
          for(const [i,word]of [a,b].entries()){
            const current=prefixes[i];
            if(current===word)continue;
            if(active[i])prefixes[i]+=sign;
            else if(law==='interrupt')prefixes[i]='';
            else if(law==='overlap'){
              let ending=current+sign;
              while(!word.startsWith(ending))ending=ending.slice(1);
              prefixes[i]=ending;
            }
          }
        }
        return prefixes[0]===a&&prefixes[1]===b;
      }
      assert(ok(q.plan.join('')));
      for(let n=1;n<q.plan.length;n++)for(let k=0;k<2**n;k++)
        assert(!ok(k.toString(2).padStart(n,'0')));
    }
  }
});
test('The course cannot contain a key, route or mapping',()=>{
  assert.equal(sequence.length,26);
  assert(admission({lessons:sequence,controls:{}}));
  const tampered=structuredClone(sequence);
  tampered[0].map={};
  assert.throws(()=>admission({lessons:tampered,controls:{}}));
});
