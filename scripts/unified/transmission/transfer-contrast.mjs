// Single replay arm to check extraction. The proof seal includes
// requests, hypotheses, commands, debits and observed contradictions.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {run} from './control.mjs';
import {paired} from './surfaces.mjs';
import {checkedReport,analyze} from './impact.mjs';
import {identical} from './audit.mjs';
import {reference} from './matched.mjs';

const prior='docs/unified/evidence/U864b-general.json.gz';
const verdict='docs/unified/evidence/U865b-retention.json.gz';
const arms={active:paired.active};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [dir,mode]=process.argv.slice(2);
  if(dir==='--check'){
    checkedReport(verdict,mode,arms,undefined,record=>{
      const refs=reference(prior);
      const {source}=record.index;
      const {groups,report}=analyze(record,{arms,source,reference:refs});
      for(const r of groups.get('active'))identical(r,refs.get(r.code));
      return {active:{...report.active,source}};
    });
  }else await run(import.meta.url,arms);
}
