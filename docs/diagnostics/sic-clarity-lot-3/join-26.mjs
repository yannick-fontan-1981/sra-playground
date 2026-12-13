// Only compare the pre-existing and projected decisions. No approval is written here.
import {reviewed} from './revalidate-26.mjs';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {readAuditJournal} from '../../../scripts/sic-choice-rationale-audit.mjs';
import {evidenceOf,variants} from '../../../scripts/build-sic-exact-field-reviews.mjs';
import {exactFieldDigest,explanationPresentation} from '../../../src/sic/resolution-explanation-migration.ts';
const [root,base,out]=process.argv.slice(2),read=p=>JSON.parse(readFileSync(p));
const local=n=>read(new URL(n,import.meta.url)), report=read(join(root,'report.json'));
assert.ok(report.verified&&report.sourceSha===(process.env.S26_RETAINED||process.env.GITHUB_SHA));
const basis=local('series-26-baseline.json'),votes=new Map(local('series-26-review.json').decisions.map(v=>[[v.game,v.action,v.channel].join('/'),v]));
const reg=read('src/sic/exact-field-reviews.json'),diff=[];
for(const game of report.games){
 const g=game.code,b=basis[g],dir=join(root,g),prior=read(join(base,g+'.json'));
 assert.ok(game.verified && Object.values(game.comparison.checks).every(Boolean));
 const receipt=read(join(dir,'native.jsonl'));
 for(const k of ['trace','resumes','actions','levels','recoveries'])assert.deepEqual(receipt[k],b[k],g+k);
 const rows=readFileSync(join(dir,'chronological-reading.jsonl'),'utf8').trim().split('\n').map(l=>JSON.parse(l));
 const known=new Set(),levels=new Map();
 for(const {event:e,error} of readAuditJournal(join(dir,'native.jsonl.audit.jsonl'))){
  assert.ok(!error);
  if(e.kind!=='action')continue;
  const n=e.sequence,r=rows[n-1],old=prior[n-1],step=e.summary;
  for(const k of ['action','command','level','completed','criterion'])assert.deepEqual(r[k],old[k],g+n+k);
  for(const k of ['beforeSha256','afterSha256'])assert.equal(r.proof[k],old.proof[k],g+n+k);
  levels.set(n,e.level);evidenceOf(step,known,levels);
  for(const [k,field] of Object.entries({Why:'reason',Check:'expectation',Observed:'result'})){
   const key=[g,n,k].join('/'),v=votes.get(key),active=b.fields[k].white.includes(n)||!!v;
   const options=variants(step,g,e.publicBefore.palette,known,field);
   const input=options.find(o=>explanationPresentation(o).status==='composed_qualified');
   const token=reg[g]?.[field]?.[n-1],digest=input&&exactFieldDigest(input);
   const bound=reviewed(key,token,r);
   const text=bound.text??v?.text??old.candidate[k];
   if((!!input!==active)||(active&&(text!==r.candidate[k]||digest!==bound.signature||explanationPresentation(input).text!==text))||r.legacy[k]!==old.legacy[k]){
    const entry={key,game:g,action:n,field,channel:k,level:e.level,criterion:r.criterion,
      before:e.decisionRef,after:step.reasoning?.evidenceRef,beforeSha256:r.proof.beforeSha256,afterSha256:r.proof.afterSha256,
      approved:active,displayed:!!input,original:token,current:digest,options:options.map(exactFieldDigest),
      previous:text,candidate:r.candidate[k],legacy:r.legacy[k],oldLegacy:old.legacy[k]};
    diff.push(entry);console.log('BIND26 '+JSON.stringify(entry));
   }
  }
 }
 assert.equal(levels.size,b.actions);
 console.log('TRAJECTORY26',g,b.actions,b.trace);
}
mkdirSync(out,{recursive:true});
writeFileSync(join(out,'differences.json'),JSON.stringify(diff,null,2)+'\n');
if(process.env.S26_RETAINED)assert.equal(diff.length,0,'unresolved field differences');
