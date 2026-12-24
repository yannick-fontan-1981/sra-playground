// U59f/g. Both four-cell designs share one condition. Report the
// total *and* each local interaction, including changes on failed games.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { factorial, sum, save, read, evidence, selected, totals } from './harness.mjs';
import { checked, armSummary, paired, requireSameSetup, versusInitial } from './campaign.mjs';

export const methods=['nobanks','defaultopen','firsthand','opencontacts',
  'selfrelations','selfeffects','selftaught'];
export const ids=methods.map((_,i)=>(i===6?'U59f':'U59g'+i)+'-native');
export function assess(arms,keys){
  assert.equal(arms.length,4);
  assert.equal(keys.length,2);
  requireSameSetup(arms);
  const a=arms.map(q=>q.rows);
  const test=factorial(...a);
  const interaction=Object.fromEntries(['wins','levels','gestures'].map(k=>[k,sum(test.effects,r=>r[k])]));
  return {keys,cells:arms.map(q=>q.policy),interaction,...test,
    differences:[[0,1],[0,2],[1,3],[2,3],[0,3]].map(([i,j])=>({left:i,right:j,...paired(a[i],a[j])}))};
}
export function qualify(){
  const arms=ids.map((id,i)=>{
    const run=checked(id);
    assert.deepEqual([run.policy,run.set,run.view],['counted-'+methods[i]+'-coupledtrace','all','native']);
    return run;
  });
  requireSameSetup(arms);
  const [a,b,c,d,e,f,g]=arms;
  const before=checked('U58g-native');
  const historical=checked('U57e-native');
  const acquisition=checked('U59a-native');
  const transformed=checked('U59f-combined');
  requireSameSetup([g,transformed]);
  const mini=run=>totals(run.rows.filter(r=>selected.transformed.includes(r.code)));
  const tests=[
    assess([a,b,c,d],['default permission','observed contact']),
    assess([d,e,f,g],['relations','effects and preferences']),
  ];
  const games=a.rows.map((r,i)=>{
    const runs=[acquisition,before,...arms,transformed].map(t=>t.rows[i]);
    assert(runs.every(q=>q.code===r.code&&q.seed===r.seed));
    return {code:r.code,levels:r.levels,won:runs.map(x=>x.won),
      gestures:runs.map(x=>x.steps.length),
      paths:runs.map(x=>runs.findIndex(y=>y.physical===x.physical))};
  });
  return {records:[acquisition,before,...arms,transformed].map(armSummary),tests,games,
    dataFree:paired(a.rows,g.rows),permissionsOnly:paired(b.rows,g.rows),
    acquisition:paired(acquisition.rows,a.rows),versusInitial:versusInitial(g),
    versusHistorical:paired(historical.rows,g.rows),versusPrior:paired(before.rows,g.rows),
    transformed:mini(transformed),transformedBefore:mini(before)};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const data=qualify(),name=evidence+'U59g-reacquired.json';
  if(process.argv.includes('--write'))save(name,data);
  assert.deepEqual(read(name),data);
  for(const p of data.records)console.log(p.label,p.totals.finished,p.totals.won,p.totals.gestures,p.cpuMs);
  for(const {keys,interaction,jointWins,belowBest}of data.tests)console.log(keys,interaction,jointWins,belowBest);
  console.log('Prior vs induced',data.versusPrior.changes);
}
