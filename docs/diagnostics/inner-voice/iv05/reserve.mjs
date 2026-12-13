import {compareTest,revise} from './control.mjs';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const bytes=await readFile(new URL('cases.json',import.meta.url));
const sha=createHash('sha256').update(bytes).digest('hex');
assert.equal(sha,'fc1ebb379aa7ee79453318e319450d827eb6c84220dba7fb878259156e5461d7');
const items=JSON.parse(bytes);
const receipts=items.map(({name,history,test,contract,expected,expectedKept})=>{
  const choice=compareTest(test,history),kept=revise(contract).selective;
  return {name,...choice,kept,correct:choice.decision===expected,
    effectsCorrect:JSON.stringify(kept.toSorted())===JSON.stringify(expectedKept.toSorted())};
});
const pairs=items.flatMap((a,i)=>items.slice(i+1).filter(b=>a.test.view===b.test.view &&
  a.history.length===b.history.length && a.test.cost===b.test.cost &&
  a.test.command===b.test.command && a.test.remaining===b.test.remaining &&
  a.expected!==b.expected).map(b=>[a.name,b.name]));
console.log(JSON.stringify({sha,pairs,receipts},null,1));
if(!pairs.length||receipts.some(r=>!r.correct||!r.effectsCorrect))process.exitCode=1;
