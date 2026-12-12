// No game or policy call. Recompute the explanation from each retained native decision and its own images.
import {readFileSync,writeFileSync,openSync,closeSync,unlinkSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {readAuditJournal} from '../../../scripts/sic-choice-rationale-audit.mjs';
import {variants,evidenceOf} from '../../../scripts/build-sic-exact-field-reviews.mjs';
import {resolutionSentence} from '../../../src/sic/resolution-language-en.ts';
import {exactFieldDigest,explanationPresentation} from '../../../src/sic/resolution-explanation-migration.ts';
import {projectResolutionReasoning} from '../../../src/sic/resolution-reasoning.ts';
const root=process.argv[2], basis=JSON.parse(readFileSync(new URL('series-26-baseline.json',import.meta.url)));
const groups=JSON.parse(readFileSync(new URL('series-25-panel.json',import.meta.url))).groups;
let actions=0;
for(const game of Object.keys(basis)){
 const group=game.startsWith('SS')?'ss':'proofs-'+groups.findIndex(a=>a.includes(game));
 const path=join(root,game+'.jsonl'),fd=openSync(path,'w');
 execFileSync('unzip',['-p',join(root,group+'.zip'),game+'/native.jsonl.audit.jsonl'],{stdio:['ignore',fd,'inherit']});closeSync(fd);
 const known=new Set(), index=new Map(), readings=JSON.parse(readFileSync(join(root,game+'.json')));
 let previous,rows=[],changes=[],negative=0;
 for(const {event:r,error} of readAuditJournal(path)){
   assert.ok(!error);
   if(r.kind!=='action'){previous=undefined;continue;}
   const n=r.sequence, step=r.summary, old=readings[n-1];
   assert.equal(step.action,n);assert.equal(r.code,game);
   const boards={before:r.publicBefore.frame,after:r.publicAfter.frame,frames:r.publicAfter.frames,previous};
   const reasoning=projectResolutionReasoning(r.receipt,r.decision,!!step.completed,boards);
   const current={...step,reasoning};
   index.set(n,r.level);evidenceOf(current,known,index);
   previous={board:boards.before,returnedRef:reasoning?.evidenceRef,decisionRef:r.decisionRef};
   for(const [k,field] of Object.entries({Why:'reason',Check:'expectation',Observed:'result'})){
    const white=basis[game].fields[k].white.includes(n);
    const variantsNow=variants(current,game,r.publicBefore.palette,known,field);
    const options=variantsNow.map(input=>{
      const signature=exactFieldDigest(input);
      if(signature){
        const deprived=new Set(known);
        assert.ok(deprived.delete(field==='result'?input.returnedRef:input.choice.capturedAt.observationRef));
        assert.equal(exactFieldDigest({...input,knownEvidence:deprived}),undefined);negative++;
      }
      return {text:resolutionSentence(input.clause,input.palette,input.choice),signature,status:explanationPresentation(input).status};
    });
    const v=options.find(o=>o.status==='composed_qualified')??options.find(o=>o.signature)??options[0]??{};
    const lost=white&&v.status!=='composed_qualified';
    const changed=old.candidate[k]!==v.text && (k!=='Observed'||options.length===1||!old.candidate[k]?.startsWith(v.text));
    const row=[game,n,k,white,v.signature,v.text,old.candidate[k],old.legacy[k],old.criterion,r.level,old.decisionRef,reasoning?.evidenceRef,old.proof.beforeSha256,old.proof.afterSha256];
    rows.push(row);
    if(k==='Observed' && [1,2,3,7,9,12,15,21,28,31,45,56,73,90,116,142].includes(n)&&['CAVA','AMZE','CLRS','LIFE','SIGN','DAME','LKEY','LP85'].includes(game)) console.log('FACT26',game,n,r.receipt.nativeCheck?.reason,JSON.stringify(step.choice?.facts)?.slice(0,900));
    if(changed||lost){changes.push(row);console.log('DELTA26 '+JSON.stringify(row));}
    else if(!white&&v.signature&&['SIGN','POLA','LKEY','LP85','DAME','LIFE','STCK','PRTL','CAVA','CLRS','ELAS','SMLP'].includes(game)&&!v.text.includes('pixels changed'))console.log('OPTION26 '+JSON.stringify(row));
   }
 }
 unlinkSync(path);
 assert.equal(rows.length,basis[game].actions*3);actions+=rows.length/3;
 writeFileSync(join(root,game+'-fields.json'),JSON.stringify(rows));
 console.log('COUNTS26',game,rows.length,changes.length,negative);
}
assert.equal(actions,3909);
