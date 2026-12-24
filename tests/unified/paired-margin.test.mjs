import test from 'node:test';
import assert from 'node:assert/strict';
import { VisualAxes,orientations } from '../../src/gsa/visual-axes.mjs';
import { SharedFrame } from '../../src/gsa/shared-frame.mjs';
import { configuration } from '../../src/gsa/unified.mjs';

function render({height=4,width=1,marks=5,bar=true,segmented=false}={}){
  const n=52+marks*width*2;
  const f=Array.from({length:n},()=>Array(n).fill(8));
  for(let r=0;r<height+2;r++)f[n-1-r].fill(7);
  for(let r=1;r<=height;r++){
    const row=f[n-1-r];
    for(let i=0;i<marks;i++){
      const x=2+2*i*width;
      row.fill(i>1?2:1,x,x+width);
    }
    if(bar){
      row.fill(3,n-29,n-9);
      if(segmented)row.fill(5,n-14,n-9);
    }
  }
  return f;
}
const open=rows=>({rows,o:{available_action_refs:['ACTION1','ACTION2','ACTION3','ACTION4'],levels_completed:0}});
const inverse=local=>{
  const b=open(local);
  const a=new SharedFrame({paired:true});
  a.prepare(b);
  return {ref:a.reference,rows:a.map?.board(b).rows??local};
};
test('a long bar and repeated ticks with common bounds align arbitrary orientations',()=>{
  for(const options of [{},{marks:8,width:2,height:7,segmented:true},{marks:4,width:1,height:3}]){
    const grid=render(options);
    for(const {local}of orientations(grid)){
      const renamed=local.map(row=>row.map(x=>15-x));
      const {ref,rows}=inverse(renamed);
      assert.equal(ref.evidence,'ticks beside bar');
      assert.equal(ref.marks,options.marks??5);
      assert.deepEqual(rows,grid.map(row=>row.map(x=>15-x)));
    }
  }
});

test('weak and contradictory bands do not supply a new basis',()=>{
  const ticks=render({bar:false});
  assert.equal(inverse(ticks).ref,undefined);
  const partial=render();
  partial.at(-3)[partial.length-19]=7;
  assert.equal(inverse(partial).ref,undefined);
  const symmetric=render();
  for(let i=0;i<6;i++)symmetric[i]=symmetric.at(-1-i).slice();
  assert.equal(inverse(symmetric).ref,undefined);
  const few=render({marks:3});
  assert.equal(inverse(few).ref,undefined);
});
test('the earlier policy and independent withdrawal remain available',()=>{
  const before=new VisualAxes(configuration('analogicalaccess'));
  before.prepare(open(render()));
  assert.equal(before.ref,undefined);
  const common=configuration('pairedaccess');
  assert(common.paired&&common.access);
  const frame=configuration('pairedmargin');
  assert(frame.paired&&!frame.access);
});