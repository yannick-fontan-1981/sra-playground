import assert from 'node:assert/strict';
import test from 'node:test';
import {observedHighlightAppearance} from '../../../../src/sic/observed-highlight-appearance.ts';
import {observedHighlight} from '../../../../src/sic/observed-highlight.ts';
import {renderSentence,isReasoningClause} from '../../../../src/sic/reasoning-english.ts';

function appearance({end=[3,2],extra=[8,5],inks=[1,2,3,4,5]}={}){
  const [background,body,highlight,remote,returnInk]=inks;
  const before=Array.from({length:9},()=>Array(11).fill(background));
  before[end[1]][end[0]]=body;before[extra[1]][extra[0]]=remote;
  const after=structuredClone(before);after[end[1]][end[0]]=highlight;after[extra[1]][extra[0]]=returnInk;
  return {c:{criterion:'marker_placement.reuse_selector',facts:{mode:'cycle',active:0,knownSelector:true,
      cursor:[2,6],from:[2,6],command:'ACTION5',unmeasured:[],acquiredControls:[],display:{highlightInk:highlight}},
      expected:{},capturedAt:{observationRef:'before'},evidence:['before']},
    r:{command:5,fromLevel:1,toLevel:1,frameCount:1,nativeCheck:{family:'sic_verify_marker_placement',
      reason:'compare_frozen_joint_supports',matched:null}},b:{before,after,frames:[after]}};
}
function read(z,fn=observedHighlightAppearance){const clause=fn(z.c,z.r,z.b);if(clause){assert.ok(isReasoningClause(clause));return renderSentence(clause);}}

test('A remembered cursor with no visible highlight cannot become an invented visible origin',()=>{
  const z=appearance(),text=read(z);
  assert.match(text,/No highlight was visible before Space/);
  assert.match(text,/highlight appeared at pixel \(4, 3\)/);
  assert.match(text,/may mark the selected piece/);
  assert.doesNotMatch(text,/moved|pixel \(3, 7\)|selected the/);
  z.c.facts.cursor=z.c.facts.from=[9,7];assert.equal(read(z),text);
});

test('Appearance and the remote change do not depend on a white ink or a last-row interface',()=>{
  for(const options of [{end:[8,6],extra:[3,2],inks:[6,10,8,7,9]},{end:[1,4],extra:[7,1],inks:[9,7,0,5,3]}]){
    const text=read(appearance(options));assert.match(text,/appeared at pixel/);
    assert.match(text,/changed from/);assert.match(text,/may mark/);assert.doesNotMatch(text,/HUD|counter|status|score/);
  }
});

test('Ambiguous identities, missing images and overlapping changes leave appearance unqualified',()=>{
  const damages=[
    z=>z.b.before[0][0]=3,z=>z.b.after[0][0]=3,z=>z.b.after[2][3]=2,
    z=>z.b.after[5][8]=4,z=>z.b.after[0][0]=8,z=>z.b.after[5][8]=2,
    z=>{z.b.after[5][8]=4;z.b.after[2][4]=5;},
    z=>z.c.facts.knownSelector=false,z=>z.c.facts.unmeasured=['ACTION5'],
    z=>z.c.facts.active=null,z=>delete z.c.expected,z=>z.c.evidence=[],
    z=>delete z.b.frames,z=>z.r.frameCount=2,z=>z.r.nativeCheck.matched=true,
    z=>z.r.toLevel++,z=>z.r.command=1,z=>z.r.gameOver=true,
  ];
  for(const damage of damages){const z=appearance();damage(z);assert.equal(read(z),undefined,String(damage));}
});

function trial(){
  const z=appearance({end:[5,4],extra:[8,1]});
  z.b.before[2][2]=3;z.b.after[2][2]=6;
  Object.assign(z.c.facts,{cursor:[2,2],from:[2,2],knownSelector:false,unmeasured:['ACTION5'],
    acquiredControls:[['ACTION1',[0,-1]]]});
  z.c.criterion='marker_placement.test_selector';return z;
}

test('An unmeasured selector trial describes the three changes while keeping selection hypothetical',()=>{
  const z=trial(),text=read(z,observedHighlight);
  assert.match(text,/Space moved the highlight from pixel \(3, 3\) to pixel \(6, 5\)/);
  assert.match(text,/Pixel \(9, 2\) changed/);assert.match(text,/may mark the selected piece/);
  assert.doesNotMatch(text,/learned|confirmed|selected the|reuse|already/);
  assert.equal(read(z),undefined);
});

test('An unknown selector must not borrow known-control evidence or hide missing animation frames',()=>{
  for(const damage of [z=>z.c.facts.knownSelector=true,z=>z.c.facts.unmeasured=[],
    z=>z.c.facts.acquiredControls.push(['ACTION5',[1,0]]),z=>z.r.frameCount=2,
    z=>delete z.b.frames,z=>z.b.after[0][0]=8,
    z=>{z.b.after[1][8]=4;z.b.after[2][3]=5;}]){
    const z=trial();damage(z);assert.equal(read(z,observedHighlight),undefined,String(damage));
  }
});
