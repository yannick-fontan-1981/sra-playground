import test from 'node:test';
import assert from 'node:assert/strict';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {normalize,occupied} from '../../../src/gsa/knowledge/atlas/contracts.mjs';
import {insert} from '../../../src/gsa/knowledge/atlas/readers.mjs';
import {episode} from '../../../src/gsa/knowledge/atlas/episode.mjs';
import {surroundings,calculateDirect} from '../../../scripts/knowledge/atlas/cost.mjs';

test('immutable spatial facts agree with linear membership at boundaries and in the interior',()=>{
  const raw=[[0,10],[2,1],[-1,-1],[2,0],[1,4],[0,-2]];
  const held=normalize('cells',raw);
  for(let x=-3;x<=3;x++) for(let y=-3;y<=12;y++)
    assert.equal(occupied(held,[x,y]),raw.some(p=>p[0]===x&&p[1]===y));
  assert.equal(occupied([],[0,0]),false);
  assert.equal(occupied(raw,[0,-2]),true);
  assert.throws(()=>normalize('cells',[[0,0],[-0,0]]));
  assert.throws(()=>normalize('cells',[[0,0],,[1,1]]));
  assert.throws(()=>normalize('cells',Object.freeze([[0,0],[0,1],[0,0]])));
  assert.throws(()=>normalize('cells',[[0,Infinity]]));
  assert.throws(()=>normalize('cells',surroundings(4096)['team.holders']));
  raw[0][0]=99;
  assert(occupied(held,[0,10]));
  assert.throws(()=>held[0][0]++);
  assert.throws(()=>held.sort());
  assert.equal(normalize('cells',held),held);
});

test('growth in irrelevant occupants preserves proof decisions, a changed endpoint does not',()=>{
  const book=compileAtlas(),goals=['team.retention','inquiry.opportunity','team.arrivals'];
  let baseline;
  for(const size of [0,10,100,1000,4095]) {
    const frame=episode(book,{fixed:true}),f=surroundings(size);
    const tickets=insert(frame,f),answer=frame.ask(goals);
    baseline??=answer.cost;
    assert.deepEqual(answer.cost,baseline);
    assert.deepEqual(answer.answers.map(a=>a.value),calculateDirect(f));
    assert.deepEqual(answer.proof,frame.ask(goals,{strategy:'scan'}).proof);
    const k='team.holders',ticket=tickets[Object.keys(f).indexOf(k)];
    f[k].pop();
    assert.deepEqual(frame.ask(goals).answers,answer.answers);
    const w=frame.watch(goals);
    const {revised}=frame.revise({retract:[ticket],add:[{term:k,value:f[k]}]});
    assert.equal(revised[0].id,w.id);
    assert.deepEqual(revised[0].changed,goals);
    assert.deepEqual(revised[0].result.answers.map(a=>a.value),[[0],0,[1,0]]);
    assert.deepEqual(revised[0].result.answers.map(a=>a.value),calculateDirect(f));
  }
});
