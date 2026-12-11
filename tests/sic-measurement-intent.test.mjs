import assert from 'node:assert/strict';
import test from 'node:test';
import { measurementIntent, measuredSurfaceResult } from '../src/sic/measurement-intent.ts';

const palette=['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF'];
const project=(criterion,facts,c)=>measurementIntent({criterion,facts,evidence:['prior']},c,palette);
const stroke='surface-copy.stroke-fit-and-control-information.v1';
const letter='legend-recolor.example-correspondence.v1';
function fixture() {
  return {phase:'control',color:9,active:9,pose:6,desired:2,models:12,variants:3,commandsCompared:4,
    command:{action_ref:'ACTION1',data:{}}, alternative:{command:{action_ref:'ACTION2',data:{}},gain:0.5,variants:3},
    current:[6,9,[0,0]],goal:[9,0],predictions:[[5,9,[0,0]],[6,9,[9,9]],[6,9,[0,0]]],beforeMismatch:1,
    gain:0.5,agreed:false,workBox:[1,4,2,4],referenceBox:[1,0,2,0],initialObservation:true};
}

test('equal progress keeps both response counts, input order and the possibility of no change',()=>{
  const f=fixture(), t=project(stroke,f,{id:1});
  assert.match(t.reason,/Up and Down tie.*each can distinguish 3 outcomes.*Up first/);
  assert.match(t.expectation,/upper left.*2 changed pixels and 1 mismatch.*stay unchanged/);
  f.alternative.variants=4;
  assert.equal(project(stroke,f,{id:1}),undefined);
  f.alternative.variants=2;
  assert.match(project(stroke,f,{id:1}).reason,/3 outcomes compared with 2 for Down/);
  f.alternative.gain=1;
  assert.equal(project(stroke,f,{id:1}),undefined);
});

test('one outcome does not imply one compatible model, and a stamp forecast is only a test',()=>{
  const f=fixture();
  Object.assign(f,{pose:2,current:[2,9,[0,0]],agreed:true,variants:1,expected:[2,9,[9,0]],
    predictions:[[2,9,[9,0]]],models:2,afterMismatch:0,gain:1});
  assert.match(project(stroke,f,{id:1}).reason,/Both remaining models agree.*from 1 to 0/);
  f.afterMismatch=1;
  assert.equal(project(stroke,f,{id:1}),undefined);
  Object.assign(f,{afterMismatch:0,phase:'stamp',attachment:true,attachmentBox:[3,3,4,4],agreed:false,
    command:{action_ref:'ACTION6',data:{x:3,y:4}}});
  const reason=project(stroke,f,{id:6,data:{x:3,y:4}}).reason;
  assert.match(reason,/smaller stamp.*Test whether/);
  assert.doesNotMatch(reason,/models/);
  assert.equal(project(stroke,f,{id:6,data:{x:2,y:4}}),undefined);
});

test('partial outlines cite a real boundary cell, and the visible count cannot be silently extrapolated',()=>{
  const f={regionAnchor:[2,2],regionCells:[[2,2],[2,3],[2,4]],field:[1,1,9,4],relation:'shell',unfinished:1,
    exampleBounds:[0,0,2,3],click:[2,2],target:9,active:9,selecting:false,pockets:1,
    topologyEvidence:{pocket_count:1,complete_object_topology:false},partialTopology:true};
  const click={id:6,data:{x:2,y:2}};
  assert.match(project(letter,f,click).reason,/edge at row 5, column 3.*only the visible part.*last unfinished region/);
  f.topologyEvidence.pocket_count=2;
  assert.equal(project(letter,f,click),undefined);
  f.topologyEvidence.pocket_count=1;
  f.regionCells.pop();
  assert.equal(project(letter,f,click),undefined);
});

test('quota of one survives, and incompatible row or column totals are rejected',()=>{
  const f={singletonPaths:[[[0,0],[1,0]]],expected:[2],rowMarks:[2],columnMarks:[1,1],
    clickCell:[1,0],chain:0,rowAfter:2,columnAfter:1};
  const call=()=>project('quotas.extend_unique_prefix',f,{id:6,data:{x:8,y:8}});
  assert.match(call().expectation,/Column 2 should have 1 filled cell, meeting its target/);
  f.columnAfter=2;
  assert.equal(call(),undefined);
});

test('a selected swatch needs a complete changed border and an unchanged field',()=>{
  const click={id:6,data:{x:1,y:1}}, choice={criterion:letter,evidence:['earlier'],facts:{click:[1,1],
    swatchBounds:[1,1,1,1],field:[0,3,2,3],selecting:true,target:9}};
  const board=b=>{const frame=[[b,b,b],[b,9,b],[b,b,b],[2,1,2]]; return {frame,frames:[frame],level:1,levelsCompleted:0,palette,state:'NOT_FINISHED'};};
  const receipt={command:6,clickPosition:[1,1],fromLevel:1,toLevel:1,
    nativeCheck:{reason:'legend_color_effect_observed',matched:true,observationRef:'after'}};
  const run=after=>measuredSurfaceResult(choice,click,board(1),after,receipt,false);
  assert.match(run(board(5)),/selection border.*row 2, column 2.*unchanged/);
  const a=board(5);a.frame[2][2]=1;
  assert.equal(run(a),undefined);
  const b=board(5);b.frame[3][0]=9;
  assert.equal(run(b),undefined);
  assert.equal(run(board(1)),undefined);
});

