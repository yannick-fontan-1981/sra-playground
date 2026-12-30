// Synthetic finite checks. No reference identifiers enter the rules.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {continuation} from '../../src/gsa/knowledge/continuation.mjs';

export function census(){
  const fields=['accessible','payment','funded','bearing','supported','clearance','space'];
  const totals={states:0,ready:0,accessAloneFalsePositives:0,disagreements:0,maxBranches:0};
  for(let bits=0;bits<2**fields.length;bits++){
    const f=Object.fromEntries(fields.map((name,i)=>[name,!!(bits&(1<<i))]));
    const direct=f.accessible&&(!f.payment||f.funded)&&(!f.bearing||f.supported)&&(!f.clearance||f.space);
    const b=continuation.binding(1);
    b.record('visible',f,1);
    const r=b.ask('ready');
    assert(['found','incompatible'].includes(r.status));
    totals.states++;
    totals.ready+=+direct;
    totals.accessAloneFalsePositives+=+(f.accessible&&!direct);
    totals.disagreements+=+((r.status==='found')!==direct);
    totals.maxBranches=Math.max(totals.maxBranches,r.branches+r.checks);
  }
  return totals;
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(census());
