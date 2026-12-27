// Paired negative control. Holding each alphabet fixed, exchange only
// the arguments of the two-colour mark. The ambiguous measurement must
// remain ambiguous, and the individual readings must reverse later.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {archive,run,totals} from './glyph-variations.mjs';
import {read,save,digest,evidence,sum} from './harness.mjs';

export function reverse(k){
  return {...k,flip:!k.flip,pairs:k.pairs.map(([s,t,swap])=>
    [s,t,swap.length===2?swap.slice().reverse():swap])};
}
export function compare(a,b){
  assert.equal(a.archive,b.archive);
  assert.deepEqual(a.alphabets,b.alphabets);
  const rows=a.scores.map((old,i)=>{
    const current=b.scores[i];
    const r=current.entries.flatMap((e,j)=>e.rivals?[{at:j+1,rivals:e.rivals,
      prior:e.conditional,actual:e.actual,newTest:e.sample,
      projectedPreviously:old.entries[j]?.prediction}]:[]);
    const change=current.entries.findIndex((v,j)=>v.command!==old.entries[j]?.command);
    return {i,oldLevels:old.levels,newLevels:current.levels,
      gained:current.levels>old.levels,lost:current.levels<old.levels,change:change<0?null:change+1,
      held:old.forecasts,wasWrong:old.forecasts-old.correct,nowWrong:current.forecasts-current.correct,
      proposals:r};
  });
  const tested=rows.flatMap(t=>t.proposals.flatMap(v=>v.rivals));
  return {levels:sum(rows,t=>t.newLevels-t.oldLevels),wins:b.scores.filter(t=>t.won).length-
      a.scores.filter(t=>t.won).length,losses:rows.filter(t=>t.lost).length,
    tested:tested.length,verified:tested.filter(t=>t.verified===true).length,
    refuted:tested.filter(t=>t.verified===false).length,rows};
}
export function control(){
  const a=archive();
  const primary=['U185a','U186a'].map(k=>read(evidence+k+'-variations.json.gz'));
  const paired=primary.map(({archive,alphabets},j)=>{
    assert.equal(archive,digest(a.rows));
    const other=alphabets.map(reverse);
    const scores=other.map(t=>run(a,t,j?{separate:true}:{}));
    return {archive,alphabets:other,scores,summary:totals(scores)};
  });
  const checks=primary[1].scores.map((l,i)=>{
    const r=paired[1].scores[i];
    assert.equal(l.flip,!r.flip);
    const uncertain=t=>t.entries.find(x=>x.sample>1&&x.effects?.some(z=>z.length>1));
    const measured=t=>t.entries.find(x=>x.effects?.some(z=>z.length>1&&z.every(v=>v!==null)));
    const first=[uncertain(l),uncertain(r)],last=[measured(l),measured(r)];
    assert(first.every(t=>t&&t.effects.flat().every(v=>v===null)));
    assert(last.every(t=>t&&t.effects.length===1));
    const before=first.map(t=>[t.command,t.sample,t.survivors,t.actual]);
    assert.deepEqual(before[0],before[1]);
    const after=last.map(t=>t.effects[0]);
    assert.deepEqual(after[0],after[1].slice().reverse());
    assert.notDeepEqual(after[0],after[1]);
    return {i,before:before[0],after,identical:l.route===r.route};
  });
  return {reference:primary.map(digest),comparison:[compare(...primary),compare(...paired)],checks,paired};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode]=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const f=evidence+'U186a-swaps.json.gz';
  const result=control();
  if(mode==='--write')save(f,result);
  else assert.equal(digest(result),digest(read(f)));
  console.log(result.comparison.map(({rows,...t})=>t),result.checks.length);
}
