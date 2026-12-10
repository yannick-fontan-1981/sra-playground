import assert from 'node:assert/strict';
import test from 'node:test';
import {action, count, noun, site, renderSentence, renderTerm, isReasoningClause} from '../src/sic/reasoning-english.ts';
import {linkedMarkerChoice, linkedGroupRouteChoice} from '../src/sic/choice-linked-marker-rationale.ts';

const text = clause => {
  assert.ok(isReasoningClause(clause));
  return renderSentence(clause);
};
const ref = ['common:epoch:1:revision:1:frame:abcdef01'];
test('a modal purpose must preserve all three sites and the uncertainty of the transfer', () => {
  const describe = tense => text(action('require', {
    subject: noun('contact', {modifier:'projected',location:site(28,28,'pixel')}),
    object: noun('piece',{modifier:'receiving',location:site(25,25,'pixel')}),
    purpose: action('transfer',{object:noun('piece'), destination:{preposition:'to',term:site(28,43,'pixel')},tense}),
  }));
  for (const modal of ['may','can']) {
    const why=describe(modal);
    assert.ok(why.includes('so that the projected contact at pixel (28, 28) '+modal+' transfer the piece to pixel (28, 43)'));
    assert.match(why,/receiving piece at pixel \(25, 25\)/);
    assert.doesNotMatch(why,/to (may|can)/);
  }
  assert.match(describe(undefined),/to transfer the piece to pixel/);
});

test('agreement, difference, articles and number respect their complements', () => {
  assert.equal(text(action('agree',{subject:count('model',2),object:noun('transform',{modifier:'same'})})),
    '2 models agree on the same transform.');
  assert.equal(text(action('differ',{subject:noun('color'),object:noun('prediction')})),
    'The color differs from the prediction.');
  assert.equal(text(action('differ',{subject:noun('color'),destination:{preposition:'from',term:noun('prediction')}})),
    'The color differs from the prediction.');
  assert.equal(renderTerm(noun('position',{article:'a',modifier:'unique'})),'a unique position');
  assert.equal(renderTerm(noun('position',{article:'a',modifier:'open'})),'an open position');
  const stable=n=>text(action('stay',{subject:count('mark',n,n),tense:'past',
    destination:{preposition:'in',term:noun('position',{plural:true,modifier:'same'})}}));
  assert.equal(stable(1),'The mark stayed in the same position.');
  assert.equal(stable(2),'Both marks stayed in the same positions.');
});

test('a midpoint measurement is not an observed coupling or a claimed arrival',()=>{
  const x=linkedMarkerChoice({intent:'measure',actor:[17,47],active:[7,36],passive:[27,59],
    target:[44,15],prediction:[35,37],goal:[39,21],coupling:null},ref);
  assert.match(text(x.clause),/midpoint of both markers/);
  assert.match(text(x.clause),/Check whether/);
  assert.match(text(x.clause),/rounds down each coordinate/);
  assert.doesNotMatch(text(x.clause),/confirmed|reached/);
  assert.match(text(x.expected),/projected center at pixel \(36, 38\)/);
});

test('the number of markers and the contacted quarters matter while selection alone cannot paint',()=>{
  const f={selecting:false, color:0, patterned:true,anchor:[25,35],move:[24,5],center:[34,34],
    nextCenter:[33,19],goal:[13,28],destination:[33,19],anchors:[[43,34],[25,35]],remaining:0,
    otherGroups:1,earlierContacts:[],confirmedAt:null,pickupQuarters:[0,8,0,8],beforeQuarters:[0,0,0,0],
    lastRejected:null};
  const why=v=>text(linkedGroupRouteChoice(v,ref).clause);
  assert.match(why(f),/upper right quarter.*lower right quarter/);
  assert.doesNotMatch(why(f),/left quarter/);
  assert.doesNotMatch(why({...f,selecting:true}),/quarter|become/);
  const four=why({...f,anchors:[[43,34],[25,35],[21,35],[47,32]],nextCenter:[33,26],pickupQuarters:null});
  assert.match(four,/average position of all 4 markers/);
  assert.doesNotMatch(four,/midpoint|quarter/);
});
