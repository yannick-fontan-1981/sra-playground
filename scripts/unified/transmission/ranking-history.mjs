// Recompute the existing level accounting from the admitted cases only.
import assert from 'node:assert/strict';
import {progress} from './progress.mjs';
import {digest,read} from '../harness.mjs';

const tags='U853b U854b U855b U856b U857b U858b U859b U862b U864b U868b U870b U874b U876b U879b U882b U884b U884d U886b U888b U890b U891b U893b U895b U896b U896d U898b U900b'.split(' ');
const load=(tag,part)=>read('docs/unified/evidence/'+tag+'-'+part+'.json.gz');
for(const tag of tags){
  const table=progress(load(tag,'general'));
  const stored=load(tag,'levels');
  assert.equal(digest(table),digest(stored));
  assert.equal(table.table.length,270);
  assert.equal(table.teaching['search-guidance']??0,tag==='U900b'?2:0);
  console.log(tag,table.table.length,digest(table));
}
