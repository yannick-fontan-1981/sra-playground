import assert from 'node:assert/strict';
import test from 'node:test';
import { actorChoiceRationale, type ActorChoiceFacts } from '../src/sic/choice-actor-rationales.ts';
import { coupledClarityRationale, type CoupledClarityFacts } from '../src/sic/choice-coupled-clarity.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

test('the final input uses a measured still pair only if both displacements vanish', () => {
  const probe = (second: number[]) => coupledClarityRationale({
    kind:'probe', input:'ACTION2', untested:['ACTION2'], samples:[{ input:'ACTION4', first:[0,0], second }],
    previous:[], route:null, remaining:1, sites:{ unit:'pixel', pieces:[[4,3],[6,9]], projected:null, meeting:null,
      changes:[], crossings:[], occupied:[], matchingAppearance:true },
  } as CoupledClarityFacts, ['prior'])!;
  assert.match(renderSentence(probe([0,0]).clause), /Both pieces stayed in place after Right. Down is the last untested direction/);
  assert.doesNotMatch(renderSentence(probe([0,1]).clause), /stayed in place|first in the order/);
});

test('a route snapshot does not prove the original control is still occupied', () => {
  const f: ActorChoiceFacts = { kind:'route', command:'ACTION1', actor:4, index:3, planned:8,
    actors:[{ink:4,cell:[0,1]}], from:[3,1], to:[3,0], goals:[[7,0]], unoccupied:[[7,0]],
    directions:[{action:'ACTION1',axis:[0,-1], evidence:'up'}],role:{moved:true,contact:false,capacity:0},
    relay:{held:{control:[0,1],before:true,after:true},future:{kind:'destination',at:[7,0],remaining:5},
      goals:[[7,0]],finalActors:[[7,0]],remaining:5,addedSupports:[],movedLoads:[]} };
  const r=actorChoiceRationale(f,['up'])!;
  assert.match(renderSentence(r.clause), /row 2, column 4 to row 1, column 4.*5 remaining commands.*row 1, column 8/);
  assert.doesNotMatch(renderSentence(r.clause), /occupied|control/);
  assert.match(renderSentence(r.expected!), /row 2, column 4 to row 1, column 4/);
  const pieces=[{ink:4,from:f.from,to:f.to!},{ink:6,from:[5,5] as const,to:[5,5] as const}];
  const live={...f,relayStep:{pieces},relay:{...f.relay!,goals:[...f.goals,[5,5] as const]}};
  const continued=actorChoiceRationale(live,['up'])!;
  assert.equal(continued.criterion,r.criterion);
  assert.match(renderSentence(continued.expected!),/stays at row 6, column 6/);
  assert.notEqual(actorChoiceRationale({...live,relayStep:{pieces:pieces.slice(1)}},['up'])?.criterion,r.criterion);
  assert.notEqual(actorChoiceRationale(f,[])?.criterion,r.criterion);
  assert.notEqual(actorChoiceRationale({...f,to:[4,1]},['up'])?.criterion,r.criterion);
});

test('a new prefix follows a measured route only with its stationary partner on the other goal', () => {
  const f: ActorChoiceFacts = { kind:'route', command:'ACTION1', actor:4, index:0, planned:5,
    actors:[{ink:4,cell:[3,1]},{ink:6,cell:[5,5]}], from:[3,1], to:[3,0], goals:[[7,0],[5,5]], unoccupied:[[7,0]],
    directions:[{action:'ACTION1',axis:[0,-1], evidence:'up'}],role:{moved:true,contact:false,capacity:0},
    relayStep:{pieces:[{ink:4,from:[3,1],to:[3,0]},{ink:6,from:[5,5],to:[5,5]}]},
    relay:{held:{control:[0,1],before:true,after:true},future:{kind:'destination',at:[7,0],remaining:5},
      goals:[[7,0],[5,5]],finalActors:[[7,0],[5,5]],remaining:5,addedSupports:[],movedLoads:[]} };
  const c=actorChoiceRationale(f,['up'])!;
  assert.equal(c.criterion,'actors.follow_required_route');
  assert.match(renderSentence(c.expected!), /stays at row 6, column 6/);
  assert.doesNotMatch(renderSentence(c.clause), /occupied|control/);
  assert.notEqual(actorChoiceRationale({...f, actors:f.actors.slice(0,1)},['up'])?.criterion,c.criterion);
  assert.notEqual(actorChoiceRationale(f,[])?.criterion,c.criterion);
});
