import assert from 'node:assert/strict';
import test from 'node:test';
import type { SlottedCatalogue } from '../src/sic/catalogue-slots.ts';
import { chooseJointCatalogue, type JointCatalogue } from '../src/sic/joint-catalogue-views.ts';
import { jointCatalogueRationale } from '../src/sic/choice-catalogue-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

test('Only an evaluated shift of the same subject can supply a competing one-command gain', () => {
  const scene: SlottedCatalogue = {
    field: [0,0,8,5], background: 0, palette: 1, selectedCard: null, controls: [{ palette: 1, point: [1,0], bbox:[1,0,2,0] }],
    cards: [
      { mask:[[0,0]], extent:[1,1], point:[1,7], bbox:[1,7,1,7] },
      { mask:[[0,0],[0,1]], extent:[1,2], point:[3,7], bbox:[3,7,3,8] },
    ],
  };
  const rows = Array.from({length: 9}, () => Array(9).fill(0));
  rows[1]![3] = 1;
  rows[2]![2] = rows[2]![3] = 2;
  const local: JointCatalogue = { epoch:1, lastRef:'before', step:null, tried:[], evidence:[], submitted:[], stopped:false,
    subjects:[{palette:1, origin:[3,1], scale:1, cards:scene.cards, options:[{card:0,above:0},{card:1,above:0}]}] };
  const run = (available: string[]) => {
    const choice = chooseJointCatalogue(local,scene,rows,'frame',available,1)!;
    assert.equal(choice.action.action_ref,'ACTION4');
    const result = jointCatalogueRationale(local,scene,choice,rows,{available,remaining:1},['before'])!;
    return renderSentence(result.clause,['#000000','#ff0000','#ffffff']);
  };
  assert.match(run(['ACTION3','ACTION4']), /Right .*may exclude 1 arrangement.*Left may exclude 0 arrangements.*same cost of 1 command.*unconfirmed/);
  assert.doesNotMatch(run(['ACTION4']), /Left may exclude/);
  local.tried.push(JSON.stringify(['frame',{action_ref:'ACTION3',data:{}}]));
  assert.doesNotMatch(run(['ACTION3','ACTION4']), /Left may exclude/);
});
