import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {symmetryOf} from '../../src/gsa/factors/movable-conditions.mjs';
import {placementPlan} from '../../src/gsa/factors/placement-plan.mjs';
import {PlacementControl,readPlacement} from '../../src/gsa/factors/placement-control.mjs';

function crossing(radius){
  const rows=Array.from({length:17},()=>Array(20).fill(0));
  const x=5,y=8,c=13;
  rows[y][x]=2;rows[y-radius-1][c]=5;rows[y+radius+1][c]=6;
  const scene=scan(rows),actor=scene.label([c,y-radius-1]),body=scene.label([x,y]);
  const partner={...body,x:x-radius,r:x+radius,a:2*radius+1,color:3,
    mask:Array.from({length:radius*2+1},(_,i)=>[i,0]).filter(([i])=>i!==radius)};
  const lesson={body,partner,hub:key(actor.p),moves:new Map([['shift',[c-x,0]]]),
    sites:[{id:(c+1)+','+(y-radius-1),heading:4,input:'shift'}],
    locations:new Map([[key(body.p),body.p],[key([c,y]),[c,y]]])};
  const binding={actor,field:{color:0,bbox:[0,0,19,16]}};
  const items=new Map(rows.flatMap((row,j)=>row.map((v,i)=>{
    const p=[i,j],id=key(p);return [id,{id,p,samples:[v],open:v===5||v===6}];
  })));
  const field={stride:1,start:lesson.hub,target:key([c,y+radius+1]),items};
  const links=new Map([['turn',[key([x-1,y]),key([x,y-1])]]]);
  return {scene,binding,lesson,field,links,channels:[],blocked:new Set(),barred:new Set(),
    local:new Set(),menu:[1,2,3,4,6],left:40,background:0};
}
test('W225 M · changer le centre de la transformation en conservant ses témoins aux deux orientations',()=>{
  for(const r of [1,2,3,4]){
    const {binding,lesson,field,links}=crossing(r),chart={positions:[...lesson.locations.values()],index:0};
    const fit=m=>symmetryOf(field,binding.actor,lesson,chart,m);
    const {configurations:[horizontal,vertical]}=fit(links);
    assert.equal(vertical.coverage[1].size,2*r+1);
    assert(vertical.coverage[1].has('13,'+(8-r)));
    assert(!horizontal.coverage[1].has('13,'+(8-r)));
    assert(!fit(new Map([['turn',['4,8']]])));
    assert(!fit(new Map([...links,['rival',links.get('turn')]])));
  }
});
test('W225 P · chercher ensemble le déplacement du support et sa rotation pour rendre un franchissement possible',()=>{
  for(const r of [1,2,3,4]){
    const q=crossing(r),plan=placementPlan(q).best;
    assert(plan.displaced);
    assert.deepEqual(plan.center,[13,8]);
    assert.deepEqual(plan.steps,[4,'shift',3,'turn',...Array(2*r+2).fill(2)]);
    assert(!placementPlan({...q,left:plan.steps.length-1}).best);
    assert(!placementPlan({...q,positions:false}).best);
    assert(!placementPlan({...q,cover:false}).best);
  }
});
function overlap(w,missing=false){
  const rows=Array.from({length:18},()=>Array(24).fill(0));
  for(const y of [13,14])rows[y].fill(6,3,3+w);
  rows[2][17]=5;rows[7].fill(2,5,18);rows[8].fill(3,5,18);
  const s=scan(rows),actor=s.label([3,13]);
  const binding={actor,goal:s.label([17,2]),field:s.inks.get(0)[0],signatures:[],stride:1};
  const pose={body:s.label([5,7]),partner:s.label([5,8])};
  const after=structuredClone(rows);
  for(const y of [13,14])after[y].fill(0,3,3+w);
  after[8].fill(6,8,8+w-Number(missing));
  return {binding,pose,scene:scan(after),place:key([8+actor.p[0]-actor.x,7])};
}
test('W226 M · préserver l’hypothèse d’une occultation seulement pour les fragments prédits visibles',()=>{
  for(const w of [2,3,4,5])for(const missing of [false,true]){
    const {binding,place,pose,scene}=overlap(w,missing);
    assert.equal(!!readPlacement(scene,binding,place,pose,true)?.partial,!missing);
    assert(!readPlacement(scene,binding,place,pose,false));
  }
});
test('W226 P · suspendre la poursuite au premier désaccord et réévaluer la présence après un écran',()=>{
  for(const missing of [false,true]){
    const {binding,place,pose,scene}=overlap(3,missing);
    const t=new PlacementControl();
    t.program={index:0,turn:'turn',uses:[]};
    t.pending={input:1,proposal:'1',place,pose};
    t.observe({prior:{binding},n:scene,c:{d:1},temporal:{channels:[]}});
    assert.equal(t.disabled,missing);assert.equal(t.stats.verified,Number(!missing));
    assert.equal(!!t.refresh(scene,binding),!missing);
    if(!missing)assert(!t.refresh(overlap(3,true).scene,binding));
    t.boundary();assert(!t.refresh(scene,binding));
  }
});
