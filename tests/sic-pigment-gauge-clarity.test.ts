import test from 'node:test';
import assert from 'node:assert/strict';
import { action, count, noun, renderSentence } from '../src/sic/reasoning-english.ts';
import { channelPigmentName } from '../src/sic/channel-pigment-name.ts';
import { colorName } from '../src/sic/contact-discoveries.ts';

test('a measured gauge can exceed its marked height, including on the way down', () => {
  for (const [start,end] of [[6,2],[2,6]] as const) {
    const reading = renderSentence(action('change',{subject:noun('gauge'),origin:count('pixel',start,4),
      destination:{preposition:'to',term:count('pixel',end,4)},tense:'past'}));
    assert.ok(reading.includes('6 pixels (target 4)'));
    assert.ok(!reading.includes('6 of 4'));
  }
  assert.ok(renderSentence(action('show',{subject:noun('gauge'),object:count('pixel',3,5)})).includes('3 of 5 pixels'));
});
test('source and mixture colors are independent of indexes and do not rename the neutral outlines', () => {
  const p=['#68ACEB','#88CEA3','#C8D7D5','#76DBD8','#999999'];
  assert.deepEqual(p.map((_,i)=>channelPigmentName(i,p)),['light blue','light green','light gray','cyan','gray']);
  const reversed=[...p].reverse();
  assert.equal(channelPigmentName(3,reversed),'light green');
  assert.equal(channelPigmentName(7,p),'color 7');
  const paint=action('show',{subject:noun('source',{ink:0}),object:{kind:'color',ink:1}});
  assert.match(renderSentence(paint,p,channelPigmentName),/light blue source shows light green/);
  assert.equal(renderSentence(paint,p),renderSentence(paint,p,colorName));
});
