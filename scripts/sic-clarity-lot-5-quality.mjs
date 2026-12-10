import { createReadStream, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { createHash } from 'node:crypto';
import { selectDecisiveMoments } from './sic-explainability-rating.mjs';
import { explanationClauseShapeSha256 } from '../src/sic/resolution-explanation-migration.ts';
import { resolutionSentence, resultClauses } from '../src/sic/resolution-language-en.ts';
const root=process.argv[2], stem=process.argv[3]??'priority', games=new Map();
const runs=readFileSync(root+'/'+stem+'.jsonl','utf8').trim().split('\n').map(JSON.parse);
for await (const line of createInterface({ input:createReadStream(root+'/'+stem+'.jsonl.audit.jsonl'), crlfDelay:Infinity })) {
 const r=JSON.parse(line); if(r.kind!=='action'||!r.summary)continue;
 const s=r.summary,c=r.decision?.resolutionEvidence?.choice??s.choice;
 const render=cl=>cl?resolutionSentence(cl,r.publicBefore?.palette??[],c):null;
 const rawTexts={reason:render(s.reasoning?.why),expectation:render(s.reasoning?.expected),result:resultClauses(s).map(render).find(Boolean)??null};
 const row={game:r.code,level:r.level,kind:r.kind,sequence:r.sequence,criterion:c?.criterion??null,
  clauseShapeSha256:c?.clause?explanationClauseShapeSha256(c.clause):null,
  fields:Object.fromEntries(Object.entries(rawTexts).map(([k,v])=>[k,{structured:v,category:'not_projected'}])),
  choice:c?{facts:c.facts,clause:c.clause}:null,
  knownCitedEvidence:r.audit?.futureEvidence||r.audit?.foreignEvidence||r.audit?.untraceableEvidence?[]:c?.evidence??[],
  summary:{check:s.check},textSha256:createHash('sha256').update(JSON.stringify(rawTexts)).digest('hex')};
 if(!games.has(r.code))games.set(r.code,[]);games.get(r.code).push(row);
}
const result={schema:'sic.lot5-decisive-coverage.v1', sourceSha:runs[0].sourceSha,
 method:'Existing selectDecisiveMoments; result alternatives kept separate; known cited refs use the native temporal audit. Presence is not semantic admission.',games:{}};
for (const [code,rows]of games){
 const run=runs.find(x=>x.code===code),levels=run.levelStats.map(x=>({level:x.level,status:x.won?'won':'stopped'}));
 const moments=selectDecisiveMoments(rows,levels), numerator=moments.filter(x=>x.hasDynamicTriplet&&x.sourceChoiceRetained&&x.priorEvidenceLinked).length;
 result.games[code]={operations:rows.length,sourceTreeFingerprint:run.sourceTreeFingerprint,variants:new Set(rows.map(x=>x.criterion+':'+x.clauseShapeSha256)).size,
  decisiveCoverage:{numerator,denominator:moments.length,score:Math.round(50*numerator/moments.length)/10},moments,
  texts:rows.map(x=>({action:x.sequence,level:x.level,sha256:x.textSha256}))};
}
writeFileSync(root+'/decisive-coverage.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(Object.fromEntries(Object.entries(result.games).map(([k,v])=>[k,{operations:v.operations,variants:v.variants,coverage:v.decisiveCoverage}]))));
