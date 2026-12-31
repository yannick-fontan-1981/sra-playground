import assert from 'node:assert/strict';
import {test} from 'node:test';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {compileAtlas,restrictAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {sharedSpan,reprice} from '../../../src/gsa/knowledge/atlas/shared-span.mjs';

const book=compileAtlas();
function board(cells,agents,sites,stock,options={},q=account(book),budget={tests:12288},limit=32){
  const w=cells[0].length,h=cells.length,count=w*h;
  const g={w,h,count,wall:[],barrier:[],water:cells.flat(),
    cells:Array.from({length:count},(_,i)=>({p:[i%w,Math.floor(i/w)]}))};
  const state={agents,bridges:[],crates:Array(stock)};
  return reprice({g,state},{role:'agents',sites},q,budget,limit,options);
}
test('The distance between the participants can exceed every personal price',()=>{
  const map=[[0,1,0,0,1,0]];
  const args=[map,[0,5],[2,3],1];
  const r=board(...args);
  assert.equal(r.status,'shortage');
  assert.deepEqual(r.spans,[2,0]);
  assert.equal(r.basis,'span');
  assert.equal(r.required,2);
  assert.deepEqual(board(...args,{},directAccount({limit:32})),r);
  assert.equal(board(...args,{personalPrices:true}).status,'open');
  assert.equal(board(map,[2,3],[0,5],1).status,'shortage');
  // Both paths can use one installed cell. Their sum would overstate the need.
  assert.equal(board([[0,0,1,0,0]],[0,1],[3,4],1).status,'open');
});
test('Missing inputs, operators and exhausted budgets do not certify a shortage',()=>{
  const args=[[[0,1,0]],[0],[2],0];
  assert.equal(board(...args).status,'shortage');
  assert.equal(board(...args,{},account(book,{withdraw:['reasoning.navigation.demolish']})),undefined);
  assert.equal(board(...args,{},account(restrictAtlas(['world.network.component']))),undefined);
  assert.equal(board(...args,{},account(book),{tests:6}),undefined);
  assert.equal(board(...args,{},account(book),{tests:12},5),undefined);
  assert.equal(board([[0,1,0]],[0],[1],0),undefined);
  for(const args of [[[],[],1],[[0,0],[1,2],1],[[0],[1,2],1],[[0],[1],-1],[[0],[1],1]])
    assert.equal(sharedSpan(...args,()=>undefined),undefined);
});
// Exhaust all 3x3 binary fields and pairs of free endpoints, including
// identical origin and destination sets. Independently enumerate the
// subsets of new supports, then test the two bijections by connectivity.
test('A collective lower bound never exceeds the minimum union of installations',()=>{
  const ids=Array.from({length:9},(_,i)=>i);
  const options=Array.from({length:512},(_,bits)=>{
    const sites=ids.filter(i=>bits>>i&1);
    const pairs=sites.flatMap(i=>sites.filter(j=>j<i).map(j=>[j,i]));
    const conn=ids.map(i=>1<<i);
    for(const i of sites)for(const j of sites)
      if(Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))===1)conn[i]|=1<<j;
    for(const k of sites)for(const i of sites)if(conn[i]>>k&1)conn[i]|=conn[k];
    return {bits,conn,pairs,n:sites.length};
  }).sort((a,b)=>a.n-b.n);
  let total=0,extra=0,overcharged=0;
  for(const {bits,pairs,n} of options){
    if(!pairs.length)continue;
    const supplies=options.filter(t=>(t.bits&bits)===bits);
    const price=(a,b)=>supplies.find(t=>t.conn[a]>>b&1).n-n;
    for(const starts of pairs)for(const ends of pairs){
      const [a,b]=starts,[c,d]=ends;
      const least=supplies.find(({conn})=>
        (conn[a]>>c&1)&&(conn[b]>>d&1)||(conn[a]>>d&1)&&(conn[b]>>c&1)).n-n;
      const bound=sharedSpan(starts,ends,9,price);
      const personal=sharedSpan(starts,ends,9,price,{personalPrices:true});
      assert(bound.required<=least);
      assert(bound.required>=personal.required);
      assert.equal(sharedSpan(starts,ends,least,price).status,'open');
      if(bound.required>personal.required)extra++;
      if(Math.min(price(a,c)+price(b,d),price(a,d)+price(b,c))>least)overcharged++;
      total++;
    }
  }
  assert(extra>0&&overcharged>0);
  assert.equal(total,36*(128+14*64+21*32));
});
