// Fixture producer only. Neither this module nor the target is imported
// by the predictor. Replay fixed public commands, never ask SIC to play.
import {createGame} from '../BCA-02/reserve/cible.mjs';
import {createPrismesBackend} from '../../../../src/runtime/prismes-backend.ts';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const load=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)));
const emit=event=>console.log(JSON.stringify(event));
const {histories}=load('archives.json');
const actions=Object.values(histories)[0].events.map(e=>e.command);
// Use the two original read/return pairs and original opening control.
// Only the fixture knows which order and which game it is replaying.
for(const order of [[1,5,6,8,52],[6,8,1,5,52]]) for(const variant of ['A','B']) {
  const game=createGame(variant);
  emit({start:game.initial().frame});
  for(const n of order) {
    const xy=actions[n-1];
    emit({xy});
    emit({rows:game.click(...xy).frame});
  }
  emit({end:true});
}

// Independent off-domain check. Reset the adapter at each new level.
const game=createPrismesBackend();
let view=await game.dispatch({type:'load',code:'PRSM'});
emit({start:view.frame});
for(const e of load('../preuves/integration.json').events) {
  assert.equal(e.level,view.level);
  const [x,y]=e.action;
  emit({xy:[x,y]});
  const next=await game.dispatch({type:'action',actionId:6,data:{x,y}});
  emit({rows:next.frame});
  if(next.levelsCompleted!==view.levelsCompleted) {
    emit({end:true});
    if(next.state!=='WIN') emit({start:next.frame});
  }
  view=next;
}
