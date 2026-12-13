// Diagnostic only, run on a disposable CI checkout. No input is sent to the page.
import { readFileSync,writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const dir='docs/diagnostics/sic-clarity-lot-4/';
const file='src/sic/resolution-explanation-migration.ts';
const read=p=>readFileSync(p,'utf8');
if(process.argv[2]==='prepare'){
  const anchor='  if (!gameCode || !choice?.capturedAt || !Object.hasOwn(registry, gameCode)) return;';
  const src=read(file);
  assert.equal(src.split(anchor).length,2);
  writeFileSync(file,src.replace(anchor,`
  if (typeof window !== 'undefined' && registry===currentFieldSignatures && choice?.capturedAt) {
    const digest=exactFieldDigest(input);
    const snapshots=((window as any).fieldSnapshots??={});
    const at=choice.capturedAt;
    snapshots[at.sequence+'/'+field]={
      digest,field,choice,clause:input.clause,legacy:input.legacy,returned:input.returnedRef,
      text:resolutionSentence(input.clause,input.palette,choice),
      missing:[...choice.evidence,at.observationRef,...(choice.continuation?[choice.continuation.observationRef]:[])].filter(ref=>!input.knownEvidence?.has(ref))
    };
  }
`+anchor));
  writeFileSync('/tmp/inspect.mjs',read(dir+'delivery/ordinary.mjs').replace('await visit(page,report,prior);',
    "writeFileSync('/tmp/debug/browser.json',JSON.stringify(await page.evaluate(()=>window.fieldSnapshots)));"));
}else{
  const browser=JSON.parse(read('/tmp/debug/browser.json'));
  const native=read('/tmp/original/native.jsonl.audit.jsonl').trim().split('\n').map(s=>JSON.parse(s)).filter(x=>x.game==='HANO'&&x.kind==='action');
  const report=JSON.parse(read('/tmp/original/native.jsonl.HANO.json'));
  const norm=obj=>JSON.parse(JSON.stringify(obj,(_,v)=>typeof v==='string'?v.replace(/^.+?:epoch:/,':epoch:'):v));
  const diffs={}, comparisons=[];
  function diff(a,b,p,at){
    if(JSON.stringify(a)===JSON.stringify(b))return;
    if(a&&b&&typeof a==='object'&&typeof b==='object'){
      if(Object.keys(a).join()!==Object.keys(b).join())diff(Object.keys(a).join(),Object.keys(b).join(),p+'.keys',at);
      for(const k of new Set([...Object.keys(a),...Object.keys(b)]))diff(a[k],b[k],p+'.'+k,at);
      return;
    }
    const d=diffs[p]??={count:0,first:[at,JSON.stringify(a)?.slice(0,140),JSON.stringify(b)?.slice(0,140)]};d.count++;
  }
  for(const [key,b] of Object.entries(browser)){
    const i=Number(key.split('/')[0]),r=native[i],s=r.summary;
    const candidate=report[i].result.find(c=>c.field===b.field).candidates[0];
    const prior={choice:s.choice,legacy:s[{reason:'rationale',expectation:'expected',result:'result'}[b.field]],text:candidate.text,returned:b.field==='result'?s.reasoning?.evidenceRef:undefined};
    const live={choice:b.choice,legacy:b.legacy,text:b.text,returned:b.returned};
    diff(norm(prior),norm(live),'',key);
    comparisons.push([i+1,b.field,b.digest===candidate.digest,b.digest,b.missing.length]);
  }
  console.log('DIFF',Object.keys(browser).length,JSON.stringify(Object.entries(diffs).slice(0,16)));
  console.log('SIG',comparisons.filter(c=>!c[2]).length);
  writeFileSync('/tmp/debug/diff.json',JSON.stringify({diffs,comparisons}));
}
