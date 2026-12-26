import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {componentWords,figuresOn} from '../../src/gsa/factors/glyphs.mjs';
import {advance,finish,assignments,completed,phrases} from '../../src/gsa/factors/prefixes.mjs';
import {Symbols,progress,recall} from '../../src/gsa/factors/symbols-in-use.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

function print(rows,shape,x,y,size,ink){
  for(const [j,r] of shape.entries())for(const [i,c] of [...r].entries()){
    if(c!=='#')continue;
    for(let u=0;u<size;u++)for(let v=0;v<size;v++)rows[y+j*size+v][x+i*size+u]=ink;
  }
}
const screen=()=>Array.from({length:35},()=>Array(43).fill(2));
const h=['##.','#..','...','###'];
test('a disconnected figure survives quarter turns, displacements, new ink and scales',()=>{
  const a=screen(),b=screen();
  print(a,h,10,10,1,4);
  print(b,['#.##','#..#','#...'],20,13,3,7);
  const first=componentWords(scan(a)),next=componentWords(scan(b));
  assert.equal(first.length,1);assert.equal(next.length,1);
  assert.equal(first[0].orbit,next[0].orbit);
  assert.notEqual(first[0].identity,next[0].identity);
  const r=recall({chosen:first[0],items:first},next,new Map());
  assert.equal(r.votes.size,1);
  assert(!recall({chosen:first[0],items:first},next,new Map(),true).votes.size);
});
test('occlusion of a progress mark need not erase an overlapping subject',()=>{
  const marks=screen(),now=screen();
  for(const r of [marks,now])for(let i=0;i<4;i++)print(r,['####','####','####'],5+i*8,1,1,5);
  print(now,['####','####','####'],5,1,1,9);
  print(now,h,6,3,2,12);
  const s=scan(marks),n=scan(now),order=s.objects.filter(t=>t.color===5);
  assert.equal(progress(n,{order}),1);
  const {items}=figuresOn(n,order.map(t=>t.bbox));
  assert.equal(items.length,1);assert.equal(items[0].mass,6);
});
test('two positions may share a cursor only when the same outline can travel to both',()=>{
  const rows=screen();
  for(let x=2;x<=38;x++)rows[6][x]=rows[24][x]=9;
  for(let y=6;y<=24;y++)rows[y][2]=rows[y][38]=9;
  print(rows,['#######','#.....#','#.....#','#.....#','#.....#','#.....#','#######'],8,12,1,13);
  print(rows,['.#.','###','.#.'],10,14,1,6);
  print(rows,['###','#..','###'],25,14,1,7);
  assert.equal(phrases(scan(rows)).length,1);
  print(rows,['###','#..','#..','#..','#..','#..','#..','#..','###'],25,11,1,7);
  assert.equal(phrases(scan(rows)).length,0);
});
test('a control inferred by elimination is still an experiment',()=>{
  const a=['p','q','r'],m=[3,6,8];
  const bindings=new Map([['p',{d:8}]]),failed=new Map([['q',new Set([6])]]);
  assert.deepEqual(assignments(a,m,'r',bindings,failed),[6]);
  assert.equal(bindings.size,1);
  assert.deepEqual(assignments(a,[3,6],'r',bindings,failed),[]);
});
test('empty misses, interruptions and completed prefixes have different consequences',()=>{
  const words=[['a','b'],['a','a','c'],['a']];
  const at=[1,1,1];
  assert.deepEqual(advance(words,at,'d'),at);
  assert.deepEqual(advance(words,at,'a'),[0,2,1]);
  assert.deepEqual(advance(words,at,'a',false),[1,2,1]);
  assert(!finish(words,at,true,1));
  assert.equal(completed(scan(screen()),{items:[{p:[2,2],bbox:[1,1,3,3],ink:8,
    tokens:[8,8,8,8,-1,8,8,8,8],scale:1,a:3}],marker:[[1,1]],ink:8}),undefined);
});
test('shortest collective plans agree with exhaustive enumeration of short words',()=>{
  const codes=['a','b','aa','ab','ba','bb','aba'];
  for(const u of codes)for(const v of codes)for(const loss of [false,true]){
    const words=[u,v],p=finish(words,[0,0],loss);
    const done=seq=>{
      let a=0,b=0;
      for(const char of seq){
        const x=u[a]===char,y=v[b]===char;
        if(x)a++;else if(y&&loss&&a<u.length)a=0;
        if(y)b++;else if(x&&loss&&b<v.length)b=0;
      }
      return a===u.length&&b===v.length;
    };
    assert(done(p));
    for(let n=1;n<p.length;n++)for(let j=0;j<2**n;j++){
      const seq=Array.from({length:n},(_,i)=>j&(1<<i)?'a':'b');
      assert(!done(seq));
    }
  }
});
test('local evidence has a boundary independent of the visual grammar',()=>{
  const base=configuration('factoredsymbols');
  for(const [suffix,field] of Object.entries({glyphs:'glyphs',prefixes:'noPrefixes',antecedents:'noRecallTask',
    lettertransfer:'noLetterTransfer',formtransfer:'noFormTransfer',glyphorbit:'strictRecall',interruption:'holdPrefixes'})){
    const off=configuration('factoredsymbolswithout'+suffix);
    assert.deepEqual({...base,[field]:!base[field]},off);
  }
  const x=new Symbols({...base,noLetterTransfer:true});
  x.bindings.set('a',{d:2});x.recognized='seen';
  x.boundary();
  assert(!x.bindings.size);assert.equal(x.recognized,'seen');
});
