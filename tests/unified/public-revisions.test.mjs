import test from 'node:test';
import assert from 'node:assert/strict';
import {digest} from '../../scripts/unified/harness.mjs';
import {packet} from '../../scripts/unified/public-questions.mjs';
import {validateEvents} from '../../scripts/unified/public-revisions.mjs';

const s=(v,state='NOT_FINISHED',levelsCompleted=0)=>({frame:[[v]],availableActionIds:[1,6],state,levelsCompleted});
const example=()=>[
  ...packet(0,s(0),{action:1},s(1)),
  ...packet(1,s(1),{action:'undo'},s(0)),
  ...packet(2,s(0),{action:6,point:{x:0,y:0}},s(2,'WIN',1))
];
const proof={physical:digest([[1,null,null],['undo',null,null],[6,0,0]]),count:3,reached:[3]};
test('Expose only stable observations, the fixed command, then the public answer',()=>{
  validateEvents(example(),proof);
  for(const change of [
    p=>p[0].rights={...p[0].rights,propose:true},
    p=>p[0].observation.target=1,
    p=>p[1].command.origin='agent',
    p=>p[1].command.d=2,p=>p[1].id++,
    p=>p[2].credit=true,p=>p[3].observation.rows=[[0]],
    p=>p[5].source='examiner',p=>p[7].command.p.push(42)
  ]){
    const p=example();change(p);assert.throws(()=>validateEvents(p,proof));
  }
});
