import assert from 'node:assert/strict';
import test from 'node:test';
import { inputChoiceRationale } from '../src/sic/choice-input-rationale.ts';
import { measureInputReturn, readInputReturn, composeInputReturn } from '../src/sic/input-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { observedCommandState, observedCommandKey } from '../src/sic/observed-command-frontier.ts';

const command = { action_ref:'ACTION6', data:{ x:2, y:3 } };
const probe = observedCommandKey(command);
const ref = (i: number) => 'test:epoch:2:revision:' + i + ':frame:aa';
const before = { observation_ref: ref(8), level_epoch: 2, levels_completed:1, state:'NOT_FINISHED',
  frame_hash:'aa', available_action_refs:['ACTION5','ACTION6'], palette:['#ffffff','#333333','#ff851b'] };
const source = observedCommandState(before);
const after = { ...before, observation_ref: ref(9) };
const edge = (action:string, n:number) => ({ action, destination: source, evidence: ref(n) });
const first = Array.from({length:10},(_,y)=>Array.from({length:20},(_,x)=>
  [2,6,10,14].some(l=>x>=l && x<l+2 && y>=3 && y<5) ? 1 : 0));
const group = { source, key: edge('ACTION5',1), clicks:[1,2,3,4].map(n=>edge('ACTION6:'+n+',1',n+1)),
  peers:[[6,3,7,4],[10,3,11,4],[14,3,15,4]] };
function choose(g = group, n = 0, m = 0, refs = [1,2,3,4,5,8]) {
  return inputChoiceRationale({ probe, alternative:'ACTION6:6,3', criterion:n<m?'fewer_returns':'encounter_order',
    otherInputs:3, nearestAlternatives:[], witnessedReturns:n, alternativeReturns:m },
    0,null,new Map([[probe,{marker:false,repeated:true,box:[2,3,3,4],shape:{color:1,area:4}}]]),refs.map(ref),g)!;
}

test('the new group needs the actual key and four distinct stationary clicks in the current state',()=>{
  const choice = choose();
  assert.match(renderSentence(choice.clause),/Space and 4 earlier clicks.*repeated shape.*no recorded tests/);
  assert.match(renderSentence(choice.expected!,before.palette),/pixel \(3, 4\) with 3 matching shapes/);
  assert.match(renderSentence(choose(group,0,1).clause), /0 recorded tests.*while a click at pixel \(7, 4\) has 1 test/);
  assert.match(renderSentence(choose(group,1,1).clause), /pixel \(3, 4\) has 1 recorded test.*pixel \(7, 4\) has 1 recorded test/);
  const repeated = structuredClone(group);
  repeated.clicks[1] = repeated.clicks[0];
  for (const c of [choose(repeated), choose({...group, clicks:group.clicks.slice(1)}), choose({...group,source:'other'}),
    choose(group,0,0,[1,2,3,4,8])]) {
    assert.equal(c.facts.rectangle, undefined);
    assert.doesNotMatch(renderSentence(c.clause),/earlier clicks/);
  }
});

test('a complete local replacement, unchanged peers and remote patches need separate witnesses',()=>{
  const second = structuredClone(first);
  for (const y of [3,4]) for (const x of [2,3]) second[y][x] = 2;
  second[8][16] = 1;
  const observe = (end:number[][], c=choose()) => measureInputReturn(c,before,after,command,first,end,[end]);
  const facts = observe(second);
  const retained = readInputReturn(facts,ref(8),ref(9));
  assert.ok(retained);
  const text = renderSentence(composeInputReturn(retained)!,before.palette);
  assert.match(text,/dark gray shape at pixel \(3, 4\) became orange.*3 matching shapes kept.*1 connected pixel changed/);
  const altered = structuredClone(facts);
  altered.group.boxes.push(altered.group.boxes[0]);
  assert.equal(readInputReturn(altered,ref(8),ref(9)),undefined);
  assert.equal(observe(second,choose({...group,peers:group.peers.slice(1)})),undefined);
  second[4][3] = 1;
  assert.equal(composeInputReturn(observe(second)!),undefined,'a partial recoloring does not change the whole shape');
  second[3][6] = 0;
  assert.equal(observe(second),undefined,'a changed peer rules out an unchanged group');
});

test('a later arrival, not the older stationary key, restored the layout',()=>{
  const returned = {...group,arrival:{...edge('ACTION5',7),from:'different'},inks:[1,2,1]};
  const full = choose(returned,0,1,[1,2,3,4,5,7,8]);
  assert.match(renderSentence(full.clause),/Space restored the earlier layout.*Space left this layout unchanged on an earlier visit/);
  assert.match(renderSentence(full.expected!),/4 same-sized shapes have 2 different colors.*3 same-sized shapes/);
  for(const candidate of [choose(returned), choose(returned,0,1,[2,3,4,5,7,8]),
    choose({...returned,arrival:{...returned.arrival,from:source}},0,1,[1,2,3,4,5,7,8]),
    choose({...returned,arrival:{...returned.arrival,evidence:ref(0)}},0,1,[0,1,2,3,4,5,8])])
    assert.doesNotMatch(renderSentence(candidate.clause),/restored/);
  assert.equal(measureInputReturn(full,before,after,command,first,first,[first]),undefined);
});
