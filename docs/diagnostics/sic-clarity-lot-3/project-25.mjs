// Reproject all actions without starting a solver. Read one archived game at a time.
import {createProjection,evidenceOf,variants} from '../../../scripts/build-sic-exact-field-reviews.mjs';
import {readAuditJournal} from '../../../scripts/sic-choice-rationale-audit.mjs';
import {exactFieldDigest} from '../../../src/sic/resolution-explanation-migration.ts';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,openSync,closeSync,unlinkSync,globSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const read=p=>JSON.parse(readFileSync(p));
const root=process.argv[2],folder=join(root,'projection-all');
const registry=read('src/sic/exact-field-reviews.json');
const manifest=read(new URL('series-25-manifest.json',import.meta.url));
const basis=read(new URL('series-25-baseline.json',import.meta.url));
const source=manifest.strictSource;
const inputs=manifest.strict.artifacts;
const projection=createProjection(source,folder,{});
const votes=read(new URL('votes-25.json',import.meta.url)).votes;
const dormant=[],games={},actual={},prior={},withdrawn={reason:0,expectation:0,result:0};
for(const group of ['ss',...Array.from({length:8},(_,i)=>'proofs-'+i)]){
  const path=join(root,group+'.zip'),zip=inputs.find(a=>a.group===group);
  assert.ok(zip && zip.source===source,group);
  assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'),zip.sha256,group);
  const report=JSON.parse(execFileSync('unzip',['-p',path,'report.json']));
  assert.ok(report.verified && report.sourceSha===source && report.runId===String(zip.run));
  for(const {code,actions,levels,verified} of report.games){
    assert.ok(verified && !games[code] && actions===basis[code].actions && levels===basis[code].levels);
    const file=join(folder,code+'.jsonl');
    const fd=openSync(file,'w');
    try{execFileSync('unzip',['-p',path,code+'/native.jsonl.audit.jsonl'],{stdio:['ignore',fd,'inherit']});}
    finally{closeSync(fd);}
    const known=new Set(),index=new Map();
    const totals={actions:0,negative:0};
    const observed={reason:[],expectation:[],result:[]};
    try{
      for(const {event:r,error} of readAuditJournal(file)){
        assert.ok(!error);
        if(r.kind!=='action')continue;
        assert.equal(r.code,code); assert.equal(++totals.actions,r.sequence);
        projection.ingest(r);
        index.set(r.sequence,r.level); evidenceOf(r.summary,known,index);
        for(const field of Object.keys(withdrawn)){
          const unique=new Set();
          for(const input of variants(r.summary,code,r.publicBefore.palette,known,field)){
            const token=exactFieldDigest(input);
            if(!token||unique.has(token))continue;
            unique.add(token);
            if(registry[code]?.[field]?.[r.sequence-1]===token)observed[field].push(r.sequence);
            const deprived=new Set(known);
            assert.ok(deprived.delete(field==='result'?input.returnedRef:input.choice.capturedAt.observationRef));
            assert.equal(exactFieldDigest({...input,knownEvidence:deprived}),undefined);
            totals.negative++;withdrawn[field]++;
          }
        }
      }
    }finally{unlinkSync(file);}
    assert.equal(totals.actions,actions);
    projection.flush(code);games[code]={...totals,observed};
  }
}
const result=projection.finish(),generated=read(join(folder,'field-reviews.json'));
assert.equal(result.totals.actions,3909);
assert.deepEqual(Object.keys(games).sort(),Object.keys(basis).sort());
for(const g of Object.keys(games)){
  actual[g]={};
  for(const [channel,key] of Object.entries({Why:'reason',Check:'expectation',Observed:'result'})){
    const assigned=registry[g]?.[key]??[],computed=generated[g]?.[key]??[];
    const white=games[g].observed[key];
    const approved=basis[g].fields[channel].white.concat(votes.filter(v=>v.game===g&&v.channel===channel).flatMap(v=>v.actions));
    assert.deepEqual(white,approved.sort((a,b)=>a-b),g+' '+key+' signed positions');
    // A historical signature may belong to a different observation at this index.
    // Its absence needs a comparison to the actual S24 panel, even when not white.
    for(const [i,token] of assigned.entries())if(token){
      if(white.includes(i+1))assert.equal(computed[i],token,g+' '+key+' projected token at '+(i+1));
      else {
        const panel=root=>read(globSync(join(root,'readings-?',g,'panel.json'))[0]).fields[i].channels[channel];
        const old=panel(process.argv[3]),now=panel(root);
        assert.ok(old.every(v=>v.signature!==token&&v.status!=='composed_qualified'));
        assert.deepEqual(now,old,g+' historical contrast '+(i+1));
        dormant.push([g,i+1,key]);
      }
    }
    actual[g][channel]=white.length;
    prior[channel]=(prior[channel]??0)+basis[g].fields[channel].white.length;
  }
}
for(const g in games)delete games[g].observed;
const installed=Object.values(actual).flatMap(x=>Object.values(x)).reduce((s,n)=>s+n,0);
assert.equal(installed,3057+read(new URL('votes-25.json',import.meta.url)).votes.reduce((s,x)=>s+x.actions.length,0));
const receipt={source,live:installed,dormant,actual,prior,withdrawn,games,projected:result.totals,uninstalled:result.proof.filter(p=>
 registry[p.game]?.[p.field]?.[p.sequence-1]!==p.signature).map(p=>[p.game,p.sequence,p.field]),rejected:result.rejected};
const inactiveRejections=result.rejected.filter(r=>registry[r.game]?.[r.field]?.[r.sequence-1]);
assert.deepEqual([...receipt.uninstalled,...inactiveRejections.map(r=>[r.game,r.sequence,r.field])].sort(),dormant.slice().sort());
// A review record alone does not install a signature. Rejected historical
// alternatives outside the registry must also be unchanged on the S24 panel.
receipt.unregistered=[];
for(const r of result.rejected)if(!inactiveRejections.includes(r)){
  const label={reason:'Why',expectation:'Check',result:'Observed'}[r.field];
  const panel=dir=>read(globSync(join(dir,'readings-?',r.game,'panel.json'))[0]).fields[r.sequence-1].channels[label];
  const old=panel(process.argv[3]);
  assert.ok(old.every(v=>v.status!=='composed_qualified'));
  assert.deepEqual(panel(root),old);
  receipt.unregistered.push([r.game,r.sequence,r.field]);
}
writeFileSync(join(folder,'verified.json'),JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify({live:installed,dormant:dormant.length,withdrawn,uninstalled:receipt.uninstalled.length,rejected:receipt.rejected.length}));
