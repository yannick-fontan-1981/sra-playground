import assert from 'node:assert/strict';
import test from 'node:test';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {field,motionModels,decompose,assessDisruption} from '../../src/gsa/factors/supports.mjs';
import {convergence,discrepancies,recordAgreement,correspondences,bindMatch} from '../../src/gsa/factors/figures.mjs';
import {alternatives,atSites} from '../../src/gsa/factors/search.mjs';
import {episode,assimilate} from '../../src/gsa/factors/effects.mjs';
import {WorldGraph} from '../../src/gsa/world-schema.mjs';

function canvas(n=24){return Array.from({length:n},()=>Array(n).fill(7))}
function shape(rows,x,y,w,h,v){
  for(let b=0;b<h;b++)rows[y+b].fill(v,x,x+w);
  return rows;
}
const body=(t,sign=[1,1],rate=2)=>({t,sign,rate,observation:{floor:new Map([[7,6]])}});

test('a centre pixel can hide a risky partial support',()=>{
  const rows=shape(canvas(),8,8,3,3,13);
  for(let y=2;y<=20;y+=2)rows[y][12]=0;
  const s=scan(rows),r=body(s.objects.find(t=>t.color===13),[1,1],3);
  const f=field(s,[r])(0,[12,9]);
  assert(!f.blocked&&f.unfamiliar&&f.irregular&&f.texture>0);
  const [accept,doubt]=motionModels(episode(),s,[r]);
  assert(accept.project([r.t.p],4));
  assert(!doubt.project([r.t.p],4));
  assert.deepEqual(doubt.project([r.t.p],3),accept.project([r.t.p],3));
});
test('a merged patch must be exactly covered, never completed from a forecast',()=>{
  const old=scan(shape(shape(canvas(),4,7,2,2,2),10,7,2,2,2));
  const actors=[body(old.objects[0]),body(old.objects[1],[-1,1])];
  const combined=shape(canvas(),6,7,4,2,2);
  const single=scan(combined);
  assert.equal(single.objects.length,1);
  const parts=decompose(single,actors,{d:4});
  assert.deepEqual(parts.objects.map(t=>key(t.p)),['6,7','8,7']);
  assert(parts.objects.every(t=>t.ambiguous));
  assert.equal(parts.raw,single);
  const extra=scan(shape(combined,6,9,1,1,2));
  assert.equal(decompose(extra,actors,{d:4}),extra);
  assert.equal(decompose(single,actors,{d:1}),single);
});
test('a refused movement is distinct from a collective return',()=>{
  const old=scan(shape(shape(canvas(),4,7,2,2,2),10,7,2,2,2));
  const start=scan(shape(shape(canvas(),4,3,2,2,2),10,3,2,2,2));
  const actors=old.objects.map(t=>body(t));
  const e=episode(),plan={bodies:actors,command:{d:2},projection:[[4,9],[10,9]]};
  e.origins.set(actors[0].t.kind,start.objects.map(t=>t.p));
  assert(!assessDisruption(e,plan,old,old,false));
  assert.equal(assessDisruption(e,plan,old,start,false).cause,'return');
  assert(!e.impaired.size);
});
function renditions(identical,ink=12){
  const rows=canvas(40);
  const paint=(x,y,s,h)=>{
    for(const [i,j] of [[0,0],[1,0],[1,1],[1,2],[2,h],[2,3]])shape(rows,x+s*i,y+s*j,s,s,ink);
  };
  paint(2,3,2,identical?1:2);paint(21,22,3,1);
  return rows;
}
test('an appearance can become equal at two scales in transformed frames',()=>{
  for(const transform of [x=>x,x=>x.reverse(),x=>x[0].map((_,i)=>x.map(r=>r[i]))]){
    const old=scan(transform(renditions(false,4))),now=scan(transform(renditions(true,4)));
    const e=episode();
    assert(discrepancies(old).length);
    assert(!convergence(old,old).length);
    assert(recordAgreement(e,old,now,'observation').length);
    const [link]=correspondences(e,now);
    assert(link);
    assert.notEqual(link.target.scale,link.updated.scale);
    const g=new WorldGraph('sample',0);
    assert.equal(bindMatch(g,link).expects,'satisfaction');
    assert.deepEqual(g.models.map(t=>t.schema),['stationDisplay','stationTarget']);
    link.against++;
    assert.equal(correspondences(e,now).length,0);
  }
});
test('a vacated footprint teaches composition, preserving uncertainty when occluded',()=>{
  const make=x=>{
    const rows=canvas();
    for(let a=3;a<=18;a+=3)rows[8][a]=4;
    return scan(shape(rows,x,8,3,3,1));
  };
  const e=episode(),s=make(3),n=make(6);
  assimilate(e,s,{d:4},n,'after');
  const t=n.objects.find(t=>t.color===1),r={t,observation:e.tracks.get(t.signature),rate:3};
  const seen=field(n,[r])(0,[10,9]);
  assert.equal(seen.traversed,1);
  assert(!seen.irregular&&!seen.unfamiliar&&!seen.risk);
  const novel=field(n,[r],{noMaterials:true})(0,[10,9]);
  assert(novel.unfamiliar&&!novel.irregular&&novel.risk>0);
  assert(field(n,[r],{noMarks:true,noMaterials:true})(0,[10,9]).irregular);
  const uncertain=episode(),overlap=make(4);
  assimilate(uncertain,s,{d:4},overlap,'partial');
  assert.equal([...uncertain.tracks.values()][0].carpets.size,0);
  assert.equal(field(n,[r])(0,[8,9]).traversed,0);
});
test('appearance of another moving object is not the support it occludes',()=>{
  const make=x=>scan(shape(shape(canvas(),x,7,3,3,2),x-3,7,3,3,5));
  const e=episode(),s=make(6),n=make(9);
  assimilate(e,s,{d:4},n,'after');
  const next=n.objects.find(t=>t.color===2);
  assert.equal(e.tracks.get(next.signature).carpets.size,0);
});
test('indexing obligations preserves direct and relative goals, order and paths',()=>{
  const gs=Array.from({length:18},(_,i)=>{
    const body=i%2,site=[Math.floor(i/2),0];
    return {site,body,holds:q=>q[body][0]===site[0],worth:()=>1,charge:()=>0};
  });
  gs.splice(2,0,{holds:q=>q[0][0]===q[1][0],worth:()=>1,charge:()=>0});
  const ops=[1,-1].map(d=>({command:{d},project:([[x],[y]])=>({state:[[x+d,0],[y-d,0]]})}));
  const plan=eligible=>alternatives([[2,0],[6,0]],ops,gs,{remaining:5,identify:String,eligible});
  const full=plan(),short=plan(atSites(gs,2));
  assert.deepEqual(short.paths,full.paths);
  assert(short.evaluated<full.evaluated);
});
