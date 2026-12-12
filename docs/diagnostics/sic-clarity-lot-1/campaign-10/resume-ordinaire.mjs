// Measure the existing summary gate, without installing any review text in it.
// Replay its evidence set, candidate order and recovery handling on retained timelines.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {explanationPresentation,exactFieldDigest} from '../../../../src/sic/resolution-explanation-migration.ts';
import {resolutionSentence,resultClauses} from '../../../../src/sic/resolution-language-en.ts';
import {controlHoldingClause} from '../../../../src/sic/control-language-en.ts';
import {applyReading} from '../../../../src/sic-lot-1-projection.ts';
const root='docs/diagnostics/sic-clarity-lot-1/',pub='public/sic-lot-1-review/campaign-2/';
const load=f=>JSON.parse(readFileSync(f)),sha=b=>createHash('sha256').update(b).digest('hex');
const samples=[4,5,6,7,8,9,10].map(n=>Object.assign({},...load(root+'campaign-'+n+'/verify.json').requests.map(r=>r.actions)));
const fields=['reason','expectation','result'];
const init=()=>({composed_qualified:0,prewritten:0,absent:0});
const normalize=x=>x?.trim().replace(/\s+/g,' ');
const slice=samples.map(()=>init()),all=init(),games=[],channels=fields.map(init);
for(const {game:g} of load(root+'campaign-10/counts.json')){
  const bytes=gunzipSync(readFileSync(pub+'viewer/'+g.toLowerCase()+'.json.gz')),v=JSON.parse(bytes);
  const patch=gunzipSync(readFileSync(pub+'tenth/'+g+'.json.gz'));
  assert.equal(sha(patch),load('src/sic-lot-1-tenth-seals.json')[g]);
  const current=applyReading(v,JSON.parse(patch),sha(bytes),'tenth');
  const steps=v.levels.flatMap(l=>l.timeline),knownEvidence=new Set();
  const tally={game:g,ordinary:init(),byChannel:[0,0,0],whiteInReviewOnly:0,identicalUnapproved:0,signable:0,conflicts:[]};
  for(const s of steps){
    if(s.decisionBoard&&s.choice)knownEvidence.add(s.choice.capturedAt.observationRef);
    if(s.reasoning?.evidenceRef)knownEvidence.add(s.reasoning.evidenceRef);
    for(const r of s.recoveryEvents??[])if(r.choice&&r.board)knownEvidence.add(r.choice.capturedAt.observationRef);
    for(const link of [...s.evidence??[],...s.recoveryEvents?.flatMap(r=>r.evidence??[])??[]]){
      const n=link.beforeAction??link.action;
      if(link.observationRef&&n!==null&&v.levels.some(l=>l.level===link.level&&l.timeline.some(z=>z.action===n)))knownEvidence.add(link.observationRef);
    }
  }
  for(const s of steps){
    const action=current.actions[s.action-1];assert.equal(action.sequence,s.action);
    const ops=[action,...action.recoveries??[]];assert.equal(ops.length,1+(s.recoveryEvents?.length??0));
    for(const [i,op] of ops.entries()){
      const r=i?s.recoveryEvents[i-1]:null,choice=r?r.choice:s.choice;
      const legacy=r?[r.rationale??s.recovery,undefined,undefined]:[s.rationale,s.expected,s.result];
      const options=r?[[choice?.clause],[choice?.expected],[r.resultClause]]:[[s.reasoning?.why],[s.reasoning?.expected],
        [...(s.controlHoldingClaim?[controlHoldingClause(s.controlHoldingClaim)]:[]),...resultClauses(s)]];
      for(const [j,field] of fields.entries()){
        const reviewed=op.fields[field],approved=reviewed.verdict==='approved';
        const inputs=(options[j].length?options[j]:[undefined]).map(clause=>({gameCode:g,choice,clause,field,knownEvidence,
          returnedRef:!r&&j===2?s.reasoning?.evidenceRef:undefined,palette:v.palette,legacy:legacy[j]}));
        const outputs=inputs.map(explanationPresentation);
        const shown=outputs.find(t=>t.status==='composed_qualified')??outputs[0];
        const state=shown.status;
        assert(Object.hasOwn(all,state));
        all[state]++;tally.ordinary[state]++;channels[j][state]++;
        for(const [k,actions] of samples.entries())if(actions[g].includes(s.action))slice[k][state]++;
        if(state==='composed_qualified'){
          tally.byChannel[j]++;
          if(!approved||normalize(shown.text)!==normalize(reviewed.candidate))tally.conflicts.push(reviewed.id);
        }else if(approved){
          tally.whiteInReviewOnly++;
          const exact=inputs.filter(o=>o.clause&&normalize(resolutionSentence(o.clause,v.palette,choice))===normalize(reviewed.candidate));
          if(exact.length)tally.identicalUnapproved++;
          if(exact.some(o=>exactFieldDigest(o)))tally.signable++;
        }
      }
    }
  }
  games.push(tally);
}
const sum=k=>games.reduce((n,x)=>n+x[k],0);
const totals={all,channels,slice,whiteInReviewOnly:sum('whiteInReviewOnly'),identicalUnapproved:sum('identicalUnapproved'),
  signable:sum('signable'),conflicts:games.flatMap(t=>t.conflicts).length};
assert.deepEqual(slice[0],load(root+'campaign-4/controles.json').totals.normal);
assert.deepEqual(slice[1],load(root+'campaign-5/controles.json').totals.normal);
assert.deepEqual(slice[2],load(root+"campaign-6/controles.json").totals.normal);
assert.deepEqual(slice[3],load(root+'campaign-9/resume-ordinaire.json').totals.slice[3]);
assert.deepEqual(slice[4],load(root+'campaign-9/resume-ordinaire.json').totals.slice[4]);
assert.deepEqual(slice[5],load(root+'campaign-9/resume-ordinaire.json').totals.slice[5]);
assert.deepEqual(channels,load(root+'campaign-9/resume-ordinaire.json').totals.channels);
assert.equal(Object.values(all).reduce((a,b)=>a+b),11661);
assert.equal(totals.conflicts,0,'Review text diverges from a signed field in the ordinary summary');
assert.equal(totals.all.composed_qualified,1143+3);
assert.equal(totals.all.absent,0);
assert.equal(totals.signable,2774);
const output={totals,games},path=root+'campaign-10/resume-ordinaire.json';
if(process.argv[2]==='build')writeFileSync(path,JSON.stringify(output,null,2)+'\n');
else assert.deepEqual(load(path),output);
console.log(JSON.stringify(totals));
