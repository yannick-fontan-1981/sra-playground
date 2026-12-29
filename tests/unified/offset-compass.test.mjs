import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {offsetReference,offsetLandmarks,reference,inFrame,release,coordinates} from '../../src/gsa/factors/reference-frame.mjs';

const basis=[1,-1].flatMap(i=>[1,-1].flatMap(j=>[
  {right:[i,0],out:[0,j]},{right:[0,i],out:[j,0]}]));
function build({w=40,h=24,first=1,n=4,width=3,thickness=1,pitch=5,margin=1,other=false}={}){
  const rows=Array.from({length:h},()=>Array(w).fill(4));
  for(let i=0;i<n;i++)for(let y=0;y<thickness;y++){
    const x=first+pitch*i;
    rows[h-1-y-margin].fill(7,x,x+width);
  }
  if(other)rows[0]=rows[h-1-margin].slice().reverse();
  rows[9][16]=1;rows[9][17]=2;rows[10][16]=1;
  return rows;
}
test('A border scale can have a direction without a label or a highlighted cell',()=>{
  for(const spec of [{},{n:3,width:4,pitch:6,first:5,thickness:2},{n:7,width:2,pitch:3,margin:0}])
    for(const k of [1,2,3])for(const frame of basis){
      const base=build(spec).flatMap(r=>Array(k).fill(r.flatMap(x=>Array(k).fill((5*x+9)%16))));
      const w=frame.right[0]?base[0].length:base.length,h=frame.right[0]?base.length:base[0].length;
      const map=coordinates(frame,w,h);
      const rows=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>{
        const [a,b]=map.internalPoint([x,y]);return base[b][a];
      }));
      const s=scan(rows);
      assert.equal(reference(s),undefined);
      const actual=offsetReference(s);
      assert.deepEqual(actual.right,frame.right);assert.deepEqual(actual.out,frame.out);
      const available_action_refs=[1,3,5,6].map(i=>'ACTION'+(map.toPublic[i]??i)).sort();
      const local=inFrame({o:{available_action_refs},rows,film:[rows]},actual);
      assert.deepEqual(local.rows,base);
      assert.deepEqual(local.film[0],base);
      assert.deepEqual(local.o.available_action_refs,['ACTION1','ACTION3','ACTION5','ACTION6']);
      const a=release({action:{action_ref:'ACTION6',data:{x:16*k,y:9*k}}},actual,rows).action.data;
      assert.equal(rows[a.y][a.x],base[9*k][16*k]);
    }
});
test('A centered, crowded, irregular or contradictory array does not orient the pilot',()=>{
  for(const spec of [{first:11},{first:6},{n:2},{width:1,thickness:3},{margin:5},{other:true}]){
    const s=scan(build(spec));assert.equal(offsetReference(s),undefined);
  }
  const irregular=build();irregular[22].fill(4,1,4);irregular[22].fill(7,0,3);
  assert.equal(offsetReference(scan(irregular)),undefined);
});
test('Unambiguous labels take precedence, contradictory ones suspend the weaker evidence',()=>{
  const rows=build({other:true});rows[0].fill(9,36,39);
  const s=scan(rows);assert(offsetLandmarks(s).length);
  assert(reference(s));assert.deepEqual(offsetReference(s),reference(s));
  rows[22].fill(8,1,4);assert.equal(offsetReference(scan(rows)),undefined);
});
test('Withdraw only this source of evidence from the parent policy',()=>{
  assert(configuration('factoredoffsetcompass').offsetCompass);
  assert.deepEqual(configuration('factoredoffsetcompasswithoutoffsetcompass'),configuration('factoredchoiceprior'));
});
