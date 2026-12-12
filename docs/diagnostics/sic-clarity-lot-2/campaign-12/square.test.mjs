import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {inputChoiceRationale} from '../../../../src/sic/choice-input-rationale.ts';
import {squareReading, squareReturn, squareResultText} from '../../../../src/sic/repeated-square-reading.ts';
import {isReasoningClause} from '../../../../src/sic/reasoning-english.ts';

const palette=['#777777','#ef4141','#2765d3'];
const ref=(n,frame)=>'proof:epoch:1:revision:'+n+':frame:'+createHash('sha256').update(JSON.stringify(frame)).digest('hex').slice(0,16);
function sample({large=false,x=1,y=1,ink=2}={}){
  const make=(x,y,color,n)=>({command:{action_ref:'ACTION6',data:{x,y}},box:[x,y,x+n-1,y+n-1],
    marker:false,repeated:n===2,shape:{color,area:n*n}});
  const before=Array.from({length:8},()=>Array(12).fill(0));
  const target=make(x,y,ink,2), peer=make(8,2,3-ink,large?3:2);
  for(const {box:[l,t,r,b],shape} of [target,peer])
    for(let i=t;i<=b;i++)before[i].fill(shape.color,l,r+1);
  const probe='ACTION6:'+x+','+y,alternative='ACTION6:8,2',observationRef=ref(6,before);
  const comparison={probe,alternative,criterion:'encounter_order',witnessedReturns:0,alternativeReturns:0,otherInputs:1,
    nearestAlternatives:[{action:alternative,returns:0,deferred:false}]};
  const c={...inputChoiceRationale(comparison,0,null,new Map([[probe,target],[alternative,peer]]),
    [observationRef,ref(5,before)]),capturedAt:{observationRef,sequence:5,level:1,stepIndex:0}};
  const r={sessionId:'proof',command:6,clickPosition:[x,y],sequence:6,fromLevel:1,toLevel:1,frameCount:1,
    explorationStep:0,nativeCheck:{family:'sic_public_input_exploration',matched:null,
      reason:'observed_public_input_return',observationRef:ref(7,before)},changes:{totalPixels:0},
    publicResponse:{available:[],unavailable:[],commandsUnchanged:true}};
  const boards={before,after:structuredClone(before),frames:[structuredClone(before)]};
  return {c,r,boards};
}
test('Exact corner and full extent use one-based pixels. The alternative may be a larger region.',()=>{
  for(const large of [true,false]){
    const {c,r,boards}=sample({large,x:3,y:4,ink:1});
    const why=squareReading(c,'reason',palette);
    assert.match(why,/red square at \(4, 5\)/);
    assert.ok(why.includes(large?'blue region':'blue square'));
    assert.match(squareReading(c,'expectation',palette),/columns 4–5, rows 5–6/);
    const observed=squareReturn(c,r,boards);
    assert.ok(isReasoningClause(observed));
    assert.match(squareResultText(c,observed,palette),/still needs its own test/);
    observed.clauses.pop();
    assert.equal(squareResultText(c,observed,palette),undefined);
  }
});
test('The runner-up changes alone or only in an intermediate frame',()=>{
  for(const transient of [false,true]){
    const {c,r,boards}=sample();
    boards.frames[0][2][8]=0;
    if(!transient){ boards.after[2][8]=0; r.nativeCheck.observationRef=ref(7,boards.after); }
    else { boards.frames.push(boards.after); r.frameCount=2; }
    assert.equal(squareReturn(c,r,boards),undefined);
    assert.match(squareReading(c,'reason',palette),/blue square/);
  }
});
test('Different command, missing evidence, inconsistent rank or control change disqualifies the claim',()=>{
  for(const change of [
    ({c})=>c.evidence.pop(), ({c})=>c.facts.target.box[0]++, ({c})=>c.facts.comparison.alternativeReturns++,
    ({c})=>c.facts.comparison.nearestAlternatives[0].deferred=true, ({c})=>c.expected.clauses.pop(),
    ({r})=>r.clickPosition[1]++,({r})=>r.publicResponse.available.push(3),({r})=>r.nativeCheck.matched=true,
    ({r})=>r.nativeCheck.observationRef=r.nativeCheck.observationRef.replace('revision:7','revision:8')]){
    const s=sample();change(s);assert.equal(squareReturn(s.c,s.r,s.boards),undefined);
  }
});
