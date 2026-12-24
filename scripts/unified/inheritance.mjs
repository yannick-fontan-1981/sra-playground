// A = HID aggregate statistics, B = earlier AN transfer libraries. An
// empty library is still given the same authored hypothesis language.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { digest,evidence,factorial,read,save,sum } from './harness.mjs';
import { checked,paired,armSummary,requireSameSetup,versusInitial } from './campaign.mjs';

const pick=(rows,test)=>rows.filter(r=>test.includes(r.code));
function block(collection) {
  const [z,a,b,ab]=collection;
  const effect=factorial(z,a,b,ab);
  const changes=(after,before)=>after.filter((r,i)=>r.hash!==before[i].hash).map(r=>r.code);
  return {games:z.length,arms:collection.map(rows=>({
    finished:sum(rows,r=>+r.finished),levels:sum(rows,r=>r.won),actions:sum(rows,r=>r.steps.length),
    cpuMs:Math.round(sum(rows,r=>r.cpuUs)/1000)})),
    withHid:changes(a,z),withAn:changes(b,z),addingHid:changes(ab,b),addingAn:changes(ab,a),
    interaction:{wins:sum(effect.effects,r=>r.wins),levels:sum(effect.effects,r=>r.levels),
      actions:sum(effect.effects,r=>r.gestures)},...effect};
}
export function attribution(){
  const first=checked('U55k-native');
  const arms=['c','d','e','b'].map(k=>checked('U56'+k+'-native'));
  const [z,a,b,ab]=arms;
  requireSameSetup(arms);
  assert.deepEqual(arms.map(x=>x.policy),['counted-isolated','counted-filteredhid','counted-filteredan','counted-filtered']);
  const rows=arms.map(x=>x.rows);
  const {summaries}=read(evidence+'U56-separation.json');
  const groups=summaries.map(({test,train})=>({test,train:train.length,
    ...block(rows.map(g=>pick(g,test)))}));
  const total=block(rows);
  for(const key of Object.keys(total.interaction))
    assert.equal(sum(groups,g=>g.interaction[key]),total.interaction[key]);
  const contrasts={
    versusCompiled:paired(first.rows,ab.rows),
    versusEmpty:paired(z.rows,ab.rows),
    hidOnly:paired(z.rows,a.rows),anOnly:paired(z.rows,b.rows),
    hidWithAn:paired(b.rows,ab.rows),anWithHid:paired(a.rows,ab.rows),
  };
  const games=z.rows.map(({code,levels},i)=>{
    const scores=rows.map(g=>g[i]);
    assert(scores.every(r=>r.code===code));
    const parity=key=>scores.map((r,j)=>scores.findIndex(q=>q[key]===r[key]));
    return {code,levels,won:scores.map(r=>r.won),gestures:scores.map(r=>r.steps.length),
      path:parity('physical'),log:parity('audit')};
  });
  return {register:digest(read(evidence+'U56-separation.json')),historical:armSummary(first),
    arms:arms.map(armSummary),initial:versusInitial(ab),total,groups,contrasts,games};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const out=evidence+'U56f-inheritance.json',study=attribution();
  if(process.argv.includes('--write'))save(out,study);
  assert.deepEqual(read(out),study);
  console.log(study.total.arms,study.total.interaction);
  for(const [label,r]of Object.entries(study.contrasts))
    console.log(label,r.gains,r.losses,r.changedPaths.length,r.differentAudits.length);
}
