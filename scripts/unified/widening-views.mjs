// Compile a different question on the *same* evidence. No data rows
// or actual predicted answers enter this compilation.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {prior} from './widening-prior.mjs';
import {bindings,pairs} from '../../src/gsa/factors/variable-arguments.mjs';
import {views,theory} from '../../src/gsa/factors/contrast-views.mjs';

export function readings(contracts){
  const direct=[],indirect=[];
  for(const t of bindings(contracts)){
    if(pairs(t).some(z=>z.task==='principle')){
      direct.push(t.contract);
      continue;
    }
    const args=t.inquiry.map(s=>s.argument);
    const input=args.includes('observed')&&args.includes('predicted')?'comparison':
      args.includes('cases')?'controlled contrast':null;
    assert(input);
    indirect.push({contract:t.contract,input,arguments:t.inquiry,descriptions:views,
      status:'hypothetical',premises:['answers encoded as comparable vectors','same domain',
        'same records and controls','meaningful invariance to be established']});
  }
  return {direct,indirect,theory:theory()};
}
if(import.meta.main){
  const path='docs/unified/evidence/U248b-views.json.gz';
  const {contracts}=prior();
  const r=readings(contracts);
  if(process.argv[2]==='--write')writeFileSync(path,gzipSync(JSON.stringify(r)+'\n',{level:9}));
  else assert.equal(process.argv[2],'--check');
  assert.deepEqual(r,JSON.parse(gunzipSync(readFileSync(path))));
  console.log({direct:r.direct.length,indirect:r.indirect.length,allowed:r.theory.length});
}
