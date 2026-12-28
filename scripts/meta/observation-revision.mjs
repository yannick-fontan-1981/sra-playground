import {ObservationLab} from '../../src/gsa/observation-lab.mjs';
import {accepts} from '../../src/gsa/observation-focus.mjs';
import {checkpoint} from './observations.mjs';
import {save} from './principles.mjs';
import snapshot from '../../docs/meta/M58-checkpoint.json' with {type:'json'};
import assert from 'node:assert/strict';

const lab=new ObservationLab(snapshot.observations);
const before=lab.focus();
const after=lab.reconsider();
assert.equal(before.phase,'withdrawn');
assert.equal(after.phase,'shadow');
const predictions=snapshot.observations.focus.tests.map(t=>({
  source:t.source,before:accepts(before.winner.rule,t.view,t.detail),
  after:accepts(after.winner.rule,t.view,t.detail)
}));
assert.deepEqual(new ObservationLab(lab.checkpoint()).focus(),after);
console.log(before.observation,after.observation,predictions.map(p=>p.after));
save('M59',{before,after,predictions});
save('M59-checkpoint',checkpoint(lab.checkpoint()));
