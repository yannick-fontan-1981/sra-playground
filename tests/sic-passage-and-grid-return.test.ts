import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lineFinding,passageFinding } from '../src/sic/passage-and-grid-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

test('A reply is measured independently of the selected square',()=>{
  const selected={point:[0,1]},q:any={criterion:'lines.fixed_board_order',capturedAt:{observationRef:'a'},facts:{selected,clickPoint:[5,10]}};
  const f:any={schema:'sic.mark-and-reply.v1',beforeRef:'a',afterRef:'b',placed:selected.point,reply:[2,0]};
  const r:any={command:6,clickPosition:[5,10],nativeCheck:{matched:true,observationRef:'b',observationFacts:f}};
  const b={before:[],after:[]};
  assert.match(renderSentence(lineFinding(r,q,false,b)!),/reply appeared at row 1, column 3/);
  f.reply=[0,1]; assert.equal(lineFinding(r,q,false,b),undefined);
  f.reply=[2,0]; f.afterRef='later'; assert.equal(lineFinding(r,q,false,b),undefined);
});
test('A winning frame must display the line through the selected square',()=>{
  const line=[[0,2],[1,1],[2,0]], placed=line[0];
  const q:any={criterion:'lines.complete_visible_line',capturedAt:{observationRef:'a'},facts:{selected:{point:placed},clickPoint:[4,9],lineCells:line}};
  const f:any={schema:'sic.mark-and-reply.v1',beforeRef:'a',afterRef:'b',placed,frameIndex:0,line};
  const r:any={command:6,clickPosition:[4,9],fromLevel:1,nativeCheck:{matched:true,observationRef:'b',observationFacts:f}};
  const b={before:[],after:[],frames:[[[5]]]};
  assert.match(renderSentence(lineFinding(r,q,true,b)!),/diagonal line/);
  assert.equal(lineFinding(r,q,true,{...b,frames:[]}),undefined);
  f.line=[...line.slice(0,2),[2,1]];assert.equal(lineFinding(r,q,true,b),undefined);
});
test('The destination alone does not prove a crossing',()=>{
  const start=[0,0],landing=[3,0],crossing={from:[1,0],to:[2,0]};
  const f:any={schema:'sic.paired-passage-return.v1',beforeRef:'a',afterRef:'b',start,landing,actorInk:2,
    crossing,indicatorsChanged:false,indicatorsConfirmed:true,stableBoard:true,landed:true,newPair:null,completedLevel:null};
  const q:any={criterion:'paired-passage.visit-coverage-and-pairing-evidence.v2',capturedAt:{observationRef:'a'},
    facts:{actor:{point:start,color:2,side:1},neutral:true,route:[{direction:['ACTION4'],point:landing,crossing:{from:{point:crossing.from},to:{point:crossing.to}}}]}};
  const r:any={command:4,nativeCheck:{matched:true,observationRef:'b',observationFacts:f}};
  const b={before:[[2,1,1,0]],after:[[0,1,1,2]]};
  assert.match(renderSentence(passageFinding(r,q,false,b)!),/indicators stayed unchanged/);
  f.indicatorsConfirmed=false;assert.equal(passageFinding(r,q,false,b),undefined);
  f.indicatorsConfirmed=true;assert.equal(passageFinding(r,q,false,{...b,before:b.after}),undefined);
});
