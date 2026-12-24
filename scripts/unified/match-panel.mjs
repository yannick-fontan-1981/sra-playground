// Full-panel audit. Both sides are reconstructed from chronologically
// bound decision receipts and checked against physical replay.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { checked,armSummary,paired } from './campaign.mjs';
import { inspect } from './panel.mjs';
import { read,save,evidence,sum } from './harness.mjs';
import { inspectMatches } from './match-audit.mjs';

function review(id,label){
  const panel=checked(id);
  const raw=read(evidence+label+'-learning-receipts.json.gz');
  assert.equal(raw.length,panel.rows.length);
  const games=raw.map((packet,i)=>{
    const q=panel.rows[i],r=inspect(packet);
    for(const k of ['receipt','code','audit','hash','fingerprint','seed','policy','source','view','cpuUs'])
      assert.deepEqual(r[k],q[k],k);
    const {calls,...meta}=inspectMatches(packet.receipt);
    return {code:q.code,...meta,calls,cpuUs:r.cpuUs};
  });
  return {panel,games};
}
function total(rows){
  const totals={};
  for(const key of ['executed','computed','reused','renamed'])totals[key]=sum(rows,t=>t.calls[key]);
  for(const key of ['unique','ambiguous','incompatible'])totals[key]=sum(rows,t=>t.calls.groups[key]??0);
  return totals;
}
export function assess(){
  const b=review('U59j-native','U59j');
  const a=review('U59oall-native','U59o');
  const comparison=paired(b.panel.rows,a.panel.rows);
  const games=b.games.map((x,i)=>{
    const y=a.games[i];
    assert.equal(x.code,y.code);
    assert.equal(b.panel.rows[i].opening,a.panel.rows[i].opening);
    assert.equal(b.panel.rows[i].seed,a.panel.rows[i].seed);
    assert.equal(x.calls.reused+x.calls.computed,0);
    return {code:x.code,before:x.cpuUs,after:y.cpuUs,saved:x.cpuUs-y.cpuUs,
      original:x.calls.executed,...y.calls,balanced:x.calls.executed===y.calls.executed+y.calls.reused,
      sameActions:x.commands===y.commands,sameBeliefs:x.knowledge===y.knowledge,
      sameDecisions:x.normalized===y.normalized};
  });
  const issues=games.filter(t=>!t.sameActions||!t.sameBeliefs||!t.sameDecisions||!t.balanced);
  const cases=games.filter(t=>t.reused>0);
  const faster=games.filter(t=>t.saved>0);
  const withoutTwo=games.filter(t=>!['ETAG','HDDM'].includes(t.code));
  const costs=rows=>({games:rows.length,before:sum(rows,x=>x.before),after:sum(rows,x=>x.after),
    saved:sum(rows,x=>x.saved)});
  return {before:armSummary(b.panel),after:armSummary(a.panel),comparison,callsBefore:total(b.games),
    callsAfter:total(a.games),issues,withReuse:cases.length,renamed:games.filter(t=>t.renamed).length,
    costsUs:{all:costs(games),other:costs(withoutTwo),withReuse:costs(cases),faster:costs(faster)},games};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const out=assess();
  const file=evidence+'U59o-transfer.json';
  if(process.argv.includes('--write'))save(file,out);
  assert.deepEqual(read(file),out);
  console.log(out.costsUs,out.callsBefore,out.callsAfter,out.renamed,out.issues.slice(0,3));
}
