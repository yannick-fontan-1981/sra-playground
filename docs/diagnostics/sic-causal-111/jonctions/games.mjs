import assert from 'node:assert/strict';

import {registerHooks} from 'node:module';
import {createGameDispatcher} from '../../../../src/runtime/native-game-dispatcher.ts';
const script=registerHooks({load(url,ctx,next){
  const r=next(url,ctx);
  if(url.endsWith('/scripts/check-sic-chronological.mjs')){
    const s=String(r.source).split('const metric=values=>');
    assert.equal(s.length,2);
    r.source=s[0]+'export {loadLegacy};';
  }
  return r;
}});
const {loadLegacy}=await import('../../../../scripts/check-sic-chronological.mjs');
script.deregister();
export const games=createGameDispatcher(loadLegacy);
