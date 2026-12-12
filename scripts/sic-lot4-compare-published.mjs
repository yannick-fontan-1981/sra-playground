// Project the actual registered choices from the common campaign. No solver.
import assert from 'node:assert/strict';
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {acquireCampaignArchives} from './sic-choice-rationale-campaign-download.mjs';
import {artifactJson,artifactLines,artifactDigest} from './sic-choice-rationale-artifact.mjs';
import {resultClauses,resolutionSentence} from '../src/sic/resolution-language-en.ts';
import {explanationPresentation} from '../src/sic/resolution-explanation-migration.ts';
import {controlHoldingClause} from '../src/sic/control-language-en.ts';

const root='docs/diagnostics/sic-clarity-lot-4/';
const read=p=>JSON.parse(readFileSync(p));
const {runId,sourceSha,attempt}=read('docs/diagnostics/sic-clarity-integration/projection.json');
const index=read(root+'review-index.json');
const games=new Map(index.games.map(entry=>[entry.game,entry]));
const out=process.argv[2]; mkdirSync(out,{recursive:true});
const archives=await acquireCampaignArchives({root:'parts',repo:process.env.GITHUB_REPOSITORY,
  sources:[{runId,sourceSha,attempt}],token:process.env.GITHUB_TOKEN});
const manifest=await artifactJson('parts/'+archives.find(x=>x.name.includes('-inventory-')).name+'.zip/manifest.json');
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const result={sourceSha,runId,renderer:process.env.GITHUB_SHA,games:{}};
const active='composed_qualified';
for (const group of manifest.groups) {
  if(!group.games.some(g=>games.has(g.code??g)))continue;
  const name=archives.find(x=>x.name.startsWith('choice-rationale-lot-'+group.label+'-')).name;
  const zip='parts/'+name+'.zip/', receipt=await artifactJson(zip+'receipt.json');
  assert.equal(receipt.candidateSha,sourceSha);
  const member='candidate.jsonl.audit.jsonl';
  const stamp=await artifactDigest(zip+member);
  assert.deepEqual(stamp,receipt.sides.candidate.files[member]);
  const cache=new Map();
  for await(const row of artifactLines(zip+member)) {
    if(row.kind!=='action')continue;
    const game=row.code??row.game;
    if(!games.has(game))continue;
    assert.equal(row.sourceSha,sourceSha); assert.ok(!row.sourceDirty);
    if(!cache.has(game))cache.set(game,{known:new Set(),levels:new Map(),rows:[]});
    const {known,levels,rows}=cache.get(game);
    const s=row.summary, palette=row.publicBefore.palette, n=row.sequence;
    assert.equal(n,rows.length+1); levels.set(n,row.level);
    if(s.decisionBoard && s.choice)known.add(s.choice.capturedAt.observationRef);
    if(s.reasoning?.evidenceRef)known.add(s.reasoning.evidenceRef);
    for(const e of s.recoveryEvents??[])if(e.choice&&e.board)known.add(e.choice.capturedAt.observationRef);
    for(const e of [...s.evidence??[],...s.recoveryEvents?.flatMap(r=>r.evidence??[])??[]])
      if(e.observationRef&&levels.get(e.beforeAction??e.action)===e.level)known.add(e.observationRef);
    const legacy=[s.rationale,s.expected,s.result];
    const selected=[[s.reasoning?.why],[s.reasoning?.expected],
      [...s.controlHoldingClaim?[controlHoldingClause(s.controlHoldingClaim)]:[],...resultClauses(s)]];
    const fields=selected.map((clauses,i)=>{
      const field=['reason','expectation','result'][i];
      const candidates=clauses.map(clause=>explanationPresentation({gameCode:game,field,clause,choice:s.choice,legacy:legacy[i],palette,knownEvidence:known,returnedRef:s.reasoning?.evidenceRef}));
      const retained=candidates.find(r=>r.status===active)??candidates[0];
      return {legacy:legacy[i],composed:[...new Set(clauses.map(c=>resolutionSentence(c,palette,s.choice)).filter(Boolean))].join(' '),status:retained?.status,shown:retained?.text};
    });
    const checked=row.receipt?.nativeCheck;
    const data={game,n,l:row.level,local:rows.filter(r=>r.l===row.level).length+1,fields,criterion:s.choice?.criterion,
      family:row.family,decision:row.decisionRef,returned:checked?.observationRef,refs:s.choice?.evidence,
      before:hash(row.publicBefore),after:hash(row.publicAfter),observation:checked?.observationFacts?.schema??null,audit:row.audit};
    rows.push(data);
    const detail={...data,palette,chosen:s.choice?.facts,measured:checked?.observationFacts};
    if(['GRIL','PIPE','GARE','SKBN'].includes(game)||game==='WA30'&&[81,379,380,381,403,451,452,487,512,513,557,558,559,612,613].includes(n))
      console.log('RECEIPT '+JSON.stringify(detail));
  }
  for(const [game,{rows}] of cache) {
    assert.equal(rows.length,games.get(game).totalActions);
    const stats={name,stamp,actions:rows.length,hash:hash(rows),white:[],missing:[],missingFacts:rows.filter(r=>!r.observation).length};
    for(let i=0;i<3;i++){
      stats.white.push(rows.filter(r=>r.fields[i].status===active).length);
      stats.missing.push(rows.filter(r=>!r.fields[i].composed).length);
    }
    writeFileSync(out+'/'+game+'.json.gz',gzipSync(JSON.stringify(rows)));
    result.games[game]=stats;
    console.log('REVIEW '+JSON.stringify([game,stats]));
    for(const r of rows)console.log('PAIR '+JSON.stringify([game,r.l,r.n,r.local,r.fields.map(f=>[f.legacy,f.composed,f.status===active]),r.observation,r.before,r.after]));
  }
}
assert.equal(Object.keys(result.games).length,games.size);
writeFileSync(out+'/index.json',JSON.stringify(result,null,2)+'\n');
