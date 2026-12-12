import test from 'node:test';
import assert from 'node:assert/strict';
import {assignedApproach} from '../../../../src/sic/assigned-approach-en.ts';
test('Only measured, ordered alternatives can break a tie',()=>{
  const f={mode:'move',from:[3,5],cursor:[3,5],next:[2,5],placement:{ink:1,markers:3,pose:[0,0]},
    command:'ACTION3',display:{pieceInk:1,unobservedSupportPixels:0},unmeasured:[],
    acquiredControls:[['ACTION3',[-1,0]],['ACTION4',[1,0]],['ACTION1',[0,-1]],['ACTION2',[0,1]]],reducingCommands:['ACTION3','ACTION1']};
  const c={criterion:'marker_placement.follow_assigned_fit',facts:f,expected:{},capturedAt:{stepIndex:0,observationRef:'ref'},evidence:['ref']};
  const read=z=>assignedApproach(z,['#000000','#ffffff']);
  assert.match(read(c),/Up also brings it closer, but SIC measured Left first/);
  for(const change of [z=>z.facts.acquiredControls.reverse(),z=>z.facts.next=[4,5],
    z=>z.facts.display.unobservedSupportPixels=1,z=>z.facts.reducingCommands.pop(),
    z=>z.capturedAt.stepIndex++,z=>z.facts.routeCommands=4,z=>z.evidence=[]]){
    const copy=structuredClone(c);change(copy);assert.equal(read(copy),undefined);
  }
});
