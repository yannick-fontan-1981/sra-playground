import {survey} from './observation-challenge.mjs';
import {init,checkpoint} from './observations.mjs';
import {save} from './principles.mjs';
import {ObservationLab} from '../../src/gsa/observation-lab.mjs';
import M49 from '../../docs/meta/M49.json' with {type:'json'};
import M51 from '../../docs/meta/M51-pool.json' with {type:'json'};
import M54 from '../../docs/meta/M54-pool.json' with {type:'json'};
import M55 from '../../docs/meta/M55.json' with {type:'json'};
import assert from 'node:assert/strict';

const available=[...M49.rows.map(t=>({...t,source:t.event.source,facts:t.event.facts})),...M51.cases,...M54.cases];
const lab=new ObservationLab(M55.final);
const focus=await lab.expand((source,measure)=>survey(available.find(r=>r.source===source),init,measure));
const snapshot=lab.checkpoint();
assert.deepEqual(new ObservationLab(snapshot).focus(),focus);
console.log(focus.observation,focus.inspected,focus.admissible,focus.ties.length,
  focus.winner?.gains.length,focus.winner?.redundant.length);
save('M56',{focus});
save('M56-checkpoint',checkpoint(snapshot));
