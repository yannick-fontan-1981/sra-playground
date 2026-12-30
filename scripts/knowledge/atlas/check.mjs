import {applyForm,normalize,equal} from '../../../src/gsa/knowledge/atlas/contracts.mjs';
import {readAtlas} from './files.mjs';
const {forms,probes}=await readAtlas(process.argv[2]);
let failed=0,run=0;
for(const f of forms)for(const sample of probes.get(f.id)){
  run++;
  try{
    const r=applyForm(f,sample.slice(0,-1));
    const expected=sample.at(-1);
    const ok=expected===null?r.status==='inapplicable':
      r.status==='found'&&equal(r.value,normalize(f.effect.type,expected));
    if(!ok){console.error(f.id,JSON.stringify(sample),'actual',r);failed++}
  }catch(e){console.error(f.id,JSON.stringify(sample),e.message);failed++}
}
console.log({forms:forms.length,run,failed});
if(!run||failed)process.exitCode=1;
