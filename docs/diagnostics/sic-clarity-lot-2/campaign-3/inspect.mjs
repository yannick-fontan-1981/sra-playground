// Read the retained public returns and pre-action facts in chronological order.
// This is an inspection, never a gate for admissions.
import {createReadStream,readFileSync,writeFileSync} from 'node:fs';
import {createGunzip} from 'node:zlib';
import {createInterface} from 'node:readline';
import {join} from 'node:path';
import {resolutionSentence,resultClauses} from '../../../../src/sic/resolution-language-en.ts';
const [root,out] = process.argv.slice(2);
const read=p=>JSON.parse(readFileSync(p));
const {sources}=read(new URL('../campaign-2/validated.json',import.meta.url));
const registry=read('src/sic/exact-field-reviews.json');
const inspect={R11L:[3,15,35,42,43,44,52,71,97],MEMO:[1,2,24,60],LOGI:[1,2,5,14,30],
  SEQN:[1,2,3,4],BP35:[5,65,100,156,184,197,237,242,274,288,395,397],
  UPST:[1,28,38,39,40,50,62,72],SS07:[7,11,41,43,221,416],CGWL:[77,94],CONN:[42,44],COMB:[9],CATL:[17,39,41],
  COLM:[42,68],SELE:[1,2,12],RECR:[1,12],SK48:[1,4],CWSE:[39,40],DNOI:[42,59],M0R0:[3,181,198],RE86:[419],AR25:[225]};
for(const [game,meta] of Object.entries(sources)){
  const path=join(root,meta.run===48573613590?'v382':'latest',game,'native.jsonl.audit.jsonl.gz');
  const results=[],seen=new Map();
  for await(const line of createInterface({input:createReadStream(path).pipe(createGunzip())})){
    const r=JSON.parse(line);
    if(r.kind!=='action')continue;
    const s=r.summary,c=s.choice,n=r.sequence;
    const result={game,n,criterion:c.criterion,legacy:[s.rationale,s.expected,s.result],current:[s.reasoning?.why,s.reasoning?.expected,...resultClauses(s)].map(t=>resolutionSentence(t,r.publicBefore.palette,c)),before:r.decisionRef,after:s.reasoning?.evidenceRef};
    results.push(result);
    const group=[c.criterion,...['reason','expectation','result'].map(k=>+!!registry[game]?.[k]?.[n-1])].join(' ');
    if(!seen.has(group))seen.set(group,[]);
    seen.get(group).push(n);
    if(inspect[game]?.includes(n)){
      const data=[game,n,c.criterion,result.legacy,result.current,c.facts,r.receipt.nativeCheck?.reason];
      console.log('EXAMINE',JSON.stringify(data));
      if(game==='R11L'||game==='MEMO'||game==='LOGI'||game==='SEQN'||game==='BP35'&&n===237)
        console.log('RETURN',JSON.stringify([game,n,Object.keys(r.receipt),r.receipt.animation?.map?.(x=>Object.keys(x))?.slice(0,2),r.receipt.completionEvidence,s.check,r.publicAfter.frames?.length,r.publicBefore.palette]));
    }
  }
  console.log('GROUPS',JSON.stringify([game,[...seen].map(([k,v])=>[k,v.length,v.slice(0,5),v.at(-1)])]));
  writeFileSync(join(out,game+'.json'),JSON.stringify(results)+'\n');
}
