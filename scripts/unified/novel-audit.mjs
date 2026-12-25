// Check each trajectory against a fresh instance. Count paired wins
// both by task and by draw, since the renderings of a draw are related.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,read,sum} from './harness.mjs';
import {design,dynamics,menus,displays,chance,allowance} from './novel-scenes.mjs';
import {report,replay} from './novel-evaluation.mjs';

export function validate(data,otherDraws=[]){
  const {results,policies,summary}=data;
  assert.equal(data.allowance,allowance);
  assert(policies.length);
  assert.equal(new Set(policies.map(t=>t.policy)).size,policies.length);
  const seen=new Set(otherDraws.flatMap(t=>t.results.map(r=>r.seed)));
  let checked=0;
  for(const row of results){
    const {seed}=row;
    assert(!seen.has(seed),'draw reused');seen.add(seed);
    const t=design(seed);
    assert.equal(row.trial,digest(t));assert.equal(t.distance,row.distance);
    const rates=Object.fromEntries(dynamics.map(d=>[d,chance(t,d)]));
    let index=0;
    for(const display of displays)for(const menu of menus){
      const initial=[];
      for(const law of dynamics){
        const {attempts,...cell}=row.results[index++];
        assert.deepEqual(cell,{law,display,menu,chance:rates[law]});
        assert.equal(attempts.length,policies.length);
        for(const [i,r]of attempts.entries()){
          const first={hash:r.opening,command:r.events[0]?.command};
          assert.deepEqual(initial[i]??=first,first);
          checked+=replay(t,cell,r);
        }
      }
    }
    assert.equal(index,row.results.length);
  }
  assert.deepEqual(summary,report(results));
  const rows=policies.map(({policy},i)=>{
    const count=results.map(r=>sum(r.results,c=>Number(c.attempts.at(-1).won)-Number(c.attempts[i].won)));
    const {won,plannedWins,wrongFinal}=summary.all.results[i];
    const {gained=0,lost=0}=summary.all.paired[i]??{};
    assert.equal(sum(count,x=>x),gained-lost);
    const positive=count.filter(x=>x>0).length,negative=count.filter(x=>x<0).length;
    const unchanged=results.length-positive-negative;
    return {policy,won,plannedWins,wrongFinal,gained,lost,positive,negative,unchanged};
  });
  return {checked,rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,...previous]=process.argv.slice(2);
  const {checked,rows}=validate(read(file),previous.map(read));
  console.log(checked);console.table(rows);
}
