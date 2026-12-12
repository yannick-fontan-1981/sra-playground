import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createReadStream } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { createGunzip } from 'node:zlib';
import { planReading } from '../../../../src/sic/resolution-explanation-migration.ts';
import { measuredStep } from '../../../../scripts/sic-measured-observation.mjs';
import { conciseProjection } from '../../../../src/sic/concise-projection-en.ts';
import { observedReorder } from '../../../../src/sic/observed-reorder.ts';
import { captureChoiceRationale } from '../../../../src/sic/choice-rationale.ts';
import { orderedContactChoice } from '../../../../src/sic/choice-ordered-contact-rationale.ts';
import { receptionClarityChoice } from '../../../../src/sic/choice-reception-clarity.ts';
import { renderSentence } from '../../../../src/sic/reasoning-english.ts';

const ref = 'review:epoch:2:revision:7:frame:abcdef9876543210';
const capture = (source, link) => captureChoiceRationale(source,
  { observationRef:ref, level:2, sequence:5, stepIndex:0 }, link);
const continuation = { action:5, matched:true, observationRef:ref, guard:'bound' };
const palette = ['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF'];

function shift(complete) {
  const fixed = {axis:1, root:[10,1], tip:[10,13], reference:[10,18], referenceColors:[2,1]};
  const bar = y => ({axis:0, root:[2,y], tip:[8,y], reference:[1,18], referenceColors:[9,8]});
  const progress = [{matched:complete ? 2:1, total:2},{matched:1, total:2}];
  const landings = [{point:[4,8],ink:9}];
  if (complete) landings.push({point:[8,8],ink:8}, {point:[10,8],ink:1});
  return capture(orderedContactChoice({
    phase:'compose_stocked_order', command:'ACTION2', predicted:true, measured:['ACTION2'],
    guides:0, receivers:false, transferred:[], counterexample:[], omission:{result:'incomplete',remaining:3},
    crossed:{axis:0,active:0,select:false,knownSelection:true,possible:1,progressBefore:progress,
      progressAfter:progress,nextContact:{axis:0,after:1,moved:landings.length}},
  }, {before:[bar(6),fixed], after:[bar(8),fixed],activeBefore:0,activeAfter:0,remaining:4,
      landings, selectionPoint:null, crossesLink:true,
      later:{after:1,landing:[4,10],motion:{before:bar(8),command:'ACTION2'},support:bar(10)}},
    [ref]), continuation);
}

test('More projected landings than ordered pieces: verify all sites without assigning membership', () => {
  const c = shift(true), read = () => conciseProjection(c,palette,'expectation');
  assert.match(read(),/blue piece at pixel \(5, 9\).*red piece at pixel \(9, 9\).*pixel \(11, 9\).*order of 2 pieces/);
  assert.equal(conciseProjection(c,palette,'reason'),undefined);
  c.facts.display.landings[1].point=[4,8];
  assert.equal(read(),undefined);
});

test('A partial order stays partial, and later contact requires a coherent projection', () => {
  const c = shift(false), read = () => conciseProjection(c,palette,'reason');
  assert.match(read(),/^Down.*action 5.*1 of 2 pieces.*additional command.*next contact.*mismatch/);
  assert.equal(conciseProjection(c,palette,'expectation'),undefined);
  c.facts.display.later.motion.before.root=[1,4];
  assert.equal(read(),undefined);
});

test('A colored replacement at an already matching site does not earn a second match', () => {
  const change = (from,to) => ({before:{pos:[from,4],color:8},after:{pos:[to,4],color:8},requiredColor:8});
  const c = capture(receptionClarityChoice({kind:'exposure',command:'ACTION3',measured:true,actor:[6,4],
    exposure:{filledBefore:1,filledAfter:2,total:3,beforeActor:[6,4],afterActor:[5,4],beforeFacing:0,afterFacing:0,
      continuedFrom:ref, newMatches:[[2,4]], lostMatches:[], moved:[[2,4]], recolored:[], restoresAll:true,
      next:{matches:[[1,3]],after:1},omission:{result:'incomplete',remaining:1}}}, [ref],
    {changes:[change(3,2),change(4,3)]}));
  const read = () => conciseProjection(c,palette,'reason');
  assert.match(read(),/^Action 5.*Left.*row 5, column 3.*2 of 3 receivers.*row 4, column 2/);
  assert.doesNotMatch(read(), /row 5, column 4/);
  c.facts.exposure.newMatches.push([3,4]);
  assert.equal(read(),undefined);
});

async function inspect(game, actions, visit) {
  const pending = new Set(actions);
  const stream = createReadStream(join(process.env.P,'fresh',game,'native.jsonl.audit.jsonl.gz')).pipe(createGunzip());
  for await (const line of createInterface({input:stream})) {
    const r=JSON.parse(line);
    if (r.kind!=='action' || !pending.delete(r.sequence)) continue;
    visit(r);
    if(!pending.size)break;
  }
  assert.equal(pending.size,0);
}

if (process.env.P) {
  for (const [game, cases] of Object.entries({
    SK48:{212:['reason',77],286:['expectation',76],293:['expectation',76],301:['reason',77]},
    CWSE:{113:['reason',95],114:['reason',82]},
  })) test(game+' pre-command alternatives neither use future feedback nor accept broken evidence',async () => {
    await inspect(game,Object.keys(cases).map(Number), r => {
      const [field,n]=cases[r.sequence], c=r.summary.choice;
      const read = choice => conciseProjection(choice,r.publicBefore.palette,field);
      const text=read(c);
      const s=r.summary, option={gameCode:game, field, choice:c, palette:r.publicBefore.palette,
        knownEvidence:new Set([r.decisionRef,...c.evidence]),
        clause:field==='reason'?s.reasoning.why:s.reasoning.expected,
        legacy:field==='reason'?s.rationale:s.expected};
      assert.equal(planReading(option)?.text,text);
      assert.equal(planReading({...option,knownEvidence:new Set()}),undefined);
      assert.equal(text.split(/\s+/).length,n);
      assert.equal(read({...c, result:'not yet available'}),text);
      assert.equal(read({...c, expected:undefined}),undefined);
      assert.equal(read({...c, evidence:[]}),undefined);
      if(field==='expectation')assert.match(text,/blue piece.*green piece.*red piece.*red piece.*order of 3 pieces/);
      if(game==='CWSE')c.facts.exposure.continuedFrom=r.receipt.nativeCheck.observationRef;
      else c.continuation.matched=false;
      assert.equal(read(c),undefined);
    });
  });
  test('COLM changes the order, never the column or the settled cells', async () => {
    await inspect('COLM',[11,12,18,22,23,28,29,32,33,35,43,61,62,65,66,74,75,78,79,82,83,86,94,97,101,102], r => {
      const c=r.summary.choice, before=r.publicBefore.frame, after=r.publicAfter.frame;
      const read = (a=after,frames=[a]) => observedReorder(c,r.receipt,{before,after:a,frames});
      const observation=read(after,r.publicAfter.frames);
      assert.deepEqual(measuredStep(r).reasoning.observation,observation);
      const text=renderSentence(observation,r.publicBefore.palette);
      assert.match(text,/settled cells stayed in place.*1 tested rule fits/);
      if(r.sequence===43)assert.match(text,/column 1 /);
      if(r.sequence===78){
        assert.match(text,/column 4 changed from purple, red, and yellow to yellow, purple, and red/);
        const extra=structuredClone(after);
        for(let y=3;y<=5;y++)for(let x=3;x<=5;x++)extra[y][x]=extra[y][x]===5?8:5;
        assert.equal(read(extra),undefined);
      }
      assert.equal(read(before),undefined);
      assert.equal(read(after,[before,after]),undefined);
      c.facts.ambiguity=2;
      assert.equal(read(),undefined);
    });
  });
}
