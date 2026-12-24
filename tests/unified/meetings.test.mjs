import test from 'node:test';
import assert from 'node:assert/strict';
import { chambers, population } from '../../src/gsa/chambers.mjs';
import { readEncounters, suggest } from '../../src/gsa/encounters.mjs';
import { Meetings } from '../../src/gsa/meetings.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

function compartments(cols=3,height=15){
  const f=Array.from({length:64},()=>Array(64).fill(12));
  for(let y=7;y<=7+height;y++)for(let x=5;x<=5+cols*12;x++)
    f[y][x]=y===7||y===7+height||(x-5)%12===0?3:6;
  for(let i=1;i<cols;i++){
    for(let r=-2;r<=2;r++)f[14+r][5+i*12]=!r?4:Math.abs(r)===1?8:2;
  }
  for(const p of [8,10,12])f[11][p]=5;
  for(const p of [20,22])f[13][p]=9;
  for(const y of [12,13])for(const x of [0,1])f[y][cols*12+x]=1;
  return f;
}
const turn=f=>f[0].map((_,i)=>f.map(r=>(r[i]*3+5)%16).reverse());
const board=(rows,ref)=>({o:{observation_ref:ref,available_action_refs:['ACTION6']},rows,left:10});
test('infer rooms, transposed opening normals and the more promising encounter on unseen geometry',()=>{
  for(const count of [3,4]){
    const f=compartments(count,18);
    for(const rows of [f,turn(f)]){
      const m=readEncounters(rows);
      assert.equal(m.graph.rooms.length,count);
      const s=population(m.graph,rows);
      assert.equal(s.bodies.length,6);
      const e=m.graph.gates[suggest(m,s,10).k];
      assert.equal(s.bodies.filter(x=>e.sides.includes(x.room)).length,5);
    }
  }
});
test('a nearby object can hide part of one flank. A missing wall can invalidate the partition',()=>{
  const f=compartments();
  f[14][16]=11;
  assert.equal(chambers(f).rooms.length,3);
  f[8][17]=6;
  assert.equal(chambers(f),undefined);
});
test('a claimed aperture needs an observed opening. Losing an arbitration cannot manufacture it',()=>{
  for(const mode of ['other','inert','opened']){
    const world={options:{departure:'learn'},knowledge:new Knowledge(),scope:'scene'};
    const a=new Meetings(world);
    const f=compartments(),p=a.propose(board(f,'a'));
    const trial={source:'a',action:mode==='other'?{action_ref:'ACTION7'}:p.command};
    if(mode==='opened')for(let y=13;y<=15;y++)f[y][17]=6;
    const after=board(f,'b');
    assert.equal(p.test(after),mode==='opened');
    const r=a.observe({trial,after,credit:false});
    assert.equal(r.used,mode!=='other');
    assert.equal(world.knowledge.beliefs.proofs.size,Number(mode==='opened'));
    assert.equal(a.study.history.length,0);
  }
});
