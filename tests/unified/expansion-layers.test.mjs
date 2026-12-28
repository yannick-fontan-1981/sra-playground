import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {readKey,localKeys} from '../../src/gsa/factors/relative-keys.mjs';
import {select} from '../../src/gsa/factors/cooperation.mjs';
import {perspectives,uncovered,displace} from '../../src/gsa/factors/layers.mjs';
import {stillness,handover,changes,Intervals} from '../../src/gsa/factors/decision-intervals.mjs';
import {duration} from '../../src/gsa/factors/metered.mjs';
import {afterRestore,resumeEvidence,WitnessPaths} from '../../src/gsa/factors/witness-paths.mjs';

function cards({flip=false,marks=1,d=1}={}){
  const w=52,h=44,rows=Array.from({length:h},()=>Array(w).fill(0));
  for(const j of [0,1]){
    const m=j?d:1;
    for(let y=0;y<5*m;y++)for(let x=0;x<8*m;x++){
      const i=Math.floor(x/m),v=Math.floor(y/m);
      const h=j?(flip?8*m-x-1:x):x;
      const [a,b]=j?[21+y,10+h]:[1+x,1+y];
      rows[b][a]=i<2?4+j:v>=3?2+j:j<marks&&i===3&&v===1?15:(i<5?6:9)+j;
    }
  }
  return {w,h,rows};
}
test('W043 M · read local frames in a mixed, mirrored and independently resized legend',()=>{
  for(const flip of [true,false])for(const d of [1,2,3]){
    const s=cards({flip,d});
    assert(!readKey(s));
    const key=localKeys(s);
    assert.deepEqual(key.cards.map(t=>t.walk),[[2],[3]]);
    assert.deepEqual(key.cards.map(t=>t.pair),[[6,9],[7,10]]);
    assert.deepEqual(key.cards.map(t=>t.frame.horizontal),[true,false]);
    assert.equal(key.cards[1].frame.sx,flip?-1:1);
    for(const t of key.cards)assert.deepEqual(t.selectors.map(([x,y])=>s.rows[y][x]===15?key.selected:s.rows[y][x]),t.pair);
    assert.equal(key.selected,6);
  }
  for(const marks of [0,2])assert(!localKeys(cards({marks})));
});
test('W043 P · vary the reader of a surface and distinguish a freed floor from a replaced cover',()=>{
  const k=localKeys(cards({d:2,flip:true}));
  const roles=k.cards.map(c=>({...c,a:c.pair[0],b:c.pair[1]}));
  roles[1].walk=[9];roles[0].walls=[3];
  const g={roles,conditions:[],direct:true,directOnly:true};
  const s={v:[2,9,3,9],p:[0,2],turn:0,under:{1:2}};
  const selection=select(g,s,1);
  assert.deepEqual(selection,[{d:6,p:roles[1].selectors[0],j:1}]);
  const next=displace(g,s,selection[0]);
  const read=state=>perspectives(g,state,1).map(r=>[r.supports,r.moves,r.selected]);
  assert.deepEqual(read(s),[[false,true,true],[true,false,false]]);
  assert.deepEqual(read(next),[[false,true,false],[true,false,true]]);
  const cleared={...next,v:[2,2,3,9],under:{}};
  const [item]=uncovered(g,s,cleared);
  assert.deepEqual([item.i,item.prior,item.actual],[1,2,2]);
  assert.deepEqual(item.views.map(t=>t.supports),[true,false]);
  assert.equal(uncovered(g,s,{...cleared,layer:{1:9}}).length,0);
  assert.equal(uncovered(g,s,{...cleared,v:[2,3,3,9]})[0].views[0].wall,true);
});

const scene=(p=2,time=0,stock=4)=>({self:[1,0],peers:[{p:[p,3],rim:8}],
  time:{used:time,left:2-time,size:2},stock:{left:stock},cells:[]});
test('W047 M · fixed pose can hide a distant displacement, a round trip or a restoration',()=>{
  const a=scene();
  assert.equal(stillness(a,scene(4)).kind,'other');
  assert.equal(stillness(a,scene(),{forced:[{p:[3,0]}]}).kind,'returned');
  assert.equal(stillness(scene(2,1,3),a,{}).kind,'restored');
  assert.equal(stillness(a,{...a,self:[2,0]}).kind,'moved');
  assert.equal(stillness(a,undefined),undefined);
});
test('W047 P · a quiet return needs observations of both time and cost, and a real command interval',()=>{
  const a=scene(),same=scene(),idle={ticks:[],modes:[],moves:[],charges:[]};
  assert.equal(stillness(a,same,idle).kind,'unchanged');
  assert.equal(stillness(a,same).kind,'unmeasured');
  assert.equal(stillness(a,{...same,stock:undefined},idle).kind,'unmeasured');
  assert.equal(stillness(a,scene(2,1),idle).kind,'other');
  assert.equal(stillness(a,scene(2,0,3),idle).spent,1);
  assert.equal(stillness(a,same,{...idle,modes:[1,2]}).kind,'other');
});
test('W048 M · restoration can preserve a learned witness without preserving the material result',()=>{
  const routes=new WitnessPaths();
  routes.note([0],1,[1]);routes.note([1],2,[2]);
  routes.note([2],3,[3]);routes.note([3],'reset',[0],{host:true});
  assert.equal(resumeEvidence(routes,[3],['reset']).open,true);
  const saved=resumeEvidence(routes,[0],[1,2]);
  assert.equal(saved.open,false);assert.equal(saved.path.length,2);
  assert.notDeepEqual(saved,resumeEvidence(routes,[3],[1,2]));
  assert.equal(routes.route(routes.identify([3])).saved,1);
  assert.equal(resumeEvidence(routes,[5],[1]).open,true);
});
test('W048 P · compare restored suffixes, withhold agreement after a conflict or missing step',()=>{
  const routes=new WitnessPaths();
  routes.note([0],1,[4]);routes.note([4],2,[5]);
  routes.note([3],1,[4]);routes.note([2],1,[6]);
  const compare=(at,steps)=>afterRestore(routes,[0],[at],steps);
  assert.deepEqual(compare(3,[1,2]),{same:true,verified:2});
  assert.deepEqual(compare(2,[1,2]),{same:false,different:0});
  assert.deepEqual(compare(3,[1,3]),{open:true});
  assert.deepEqual(compare(3,[]),{open:true});
  routes.note([3],1,[7]);
  assert.deepEqual(compare(3,[1,2]),{open:true});
  assert.equal(routes.anticipate([3],1),undefined);
});

function gauge(y,n){return {base:0,items:Array.from({length:n},(_,x)=>({x:x+1,y,mask:[[0,0]]}))}}
const board={panel:{color:9,box:[0,0,5,2]},shrink:r=>r,store:gauge(1,4),time:gauge(0,2)};
const frame=(time,stock)=>[[9,...Array.from({length:2},(_,i)=>+(i<time)),0,0,9],
  [0,...Array.from({length:4},(_,i)=>+(i<stock)),0],[9,0,0,0,0,9]];
test('W049 M · autonomous costs can continue after the goal, stop on a fresh episode',()=>{
  const film=[frame(1,1),frame(2,2),frame(2,3),frame(2,4)];
  const get=f=>duration(board,scene(),1,f,{untilReturn:true});
  assert.equal(duration(board,scene(),1,film).lost,2);
  assert.equal(get(film).lost,4);assert(get(film).spent);
  assert.equal(get(film.slice(0,2).concat([frame(0,0),frame(2,4)])).lost,2);
  assert.equal(get(film.concat([frame(0,0)])).returned,true);
});
test('W049 P · count simultaneous charges and reject nominal completion when control returns at zero',()=>{
  const film=[frame(1,1),frame(2,2),frame(2,3),frame(2,4)];
  const events=changes(duration(board,scene(),1,film,{untilReturn:true}));
  assert(handover(2,4,events,2).complete);
  const late=handover(2,4,events,3);
  assert.equal(late.reserve,0);assert(late.delayedLoss);assert(!late.complete);
  assert(!handover(2,2,events,1).early);
  const known=new Intervals();
  known.observe('a',events,0);known.observe('a',events,1);
  assert(known.project('a',2,4).unsafe);assert(known.project('a',2,5).completes);
  assert(!handover(2,4,events,undefined));
});
test('relative and interval extensions have a reversible switch',()=>{
  assert(configuration('factoredlayerlaws').layerLaws);
  assert.deepEqual(configuration('factoredlayerlawswithoutlayerlaws'),configuration('factoredwitnessed'));
});
