// What can the existing decision trace actually establish? Count
// pre-action hypotheses and their voters separately from the models
// appended to the receipt AFTER a plan was chosen.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {schemas} from '../../src/gsa/world-schema.mjs';
import {coherenceLinks} from '../../src/gsa/factors/coherence-links.mjs';
import {inspect,pathFor} from './panel.mjs';
import {successes} from './admitted-games.mjs';
import {digest,read,save,matchSet} from './harness.mjs';
const fields='actions named fallback exposed voted supported withDonor withLocal predictedFinish endorsesFinish supportsRemote differentRoots namedVotes mixedParents multipleChoices switched switchedPaid creditAfterSwitch laterGraph'.split(' ');
const empty=()=>Object.fromEntries(fields.map(k=>[k,0]));
const mark=(group,k)=>group[k]=(group[k]??0)+1;
export function characterize(q,credit=false){
  const p=q.recognition;
  const named=p&&p.recognized[2]!=='unassigned';
  const v=p?.votes??[];
  const positive=t=>t.probability>.5&&t.evidence>0;
  const namedVotes=v.filter(t=>t.branch&&t.branch[2]!=='unassigned');
  const multiple=new Set(v.filter(t=>t.branch).map(t=>t.branch.join('/'))).size>1;
  return {
    actions:true,named,fallback:p&&!named,exposed:!!p,voted:v.length>0,
    supported:namedVotes.some(positive),withDonor:namedVotes.some(t=>t.fixed>0),
    withLocal:namedVotes.some(t=>t.acquired>0),predictedFinish:namedVotes.some(t=>t.channel==='finish'),
    endorsesFinish:namedVotes.some(t=>t.channel==='finish'&&positive(t)),
    supportsRemote:namedVotes.some(t=>t.channel==='related'&&positive(t)),differentRoots:multiple,
    namedVotes:namedVotes.length>0,mixedParents:new Set(namedVotes.map(t=>t.branch[0])).size>1,
    multipleChoices:p?.candidates>1,switched:p?.switched,switchedPaid:p?.switched&&namedVotes.some(positive),
    creditAfterSwitch:p?.switched&&credit,laterGraph:q.echoes?.length>0
  };
}
export function inspectChoices(base,suffix){
  const policy='counted-factored'+suffix,dir=join(base,'native',policy);
  const archive=read(join(dir,'panel.json.gz')),checked=read(join(dir,'checked.json.gz'));
  assert.equal(archive.manifest.policy,policy);assert.equal(archive.manifest.view,'native');
  matchSet(archive.rows,successes);matchSet(checked.runs,successes);
  assert.equal(checked.executed,archive.summary.gestures);
  const totals=empty(),top={},winners={},family={},cue={},later={},relations={},voters={},within={};
  let votes=0,protectedChoices=0,allChoices=0;
  for(const row of archive.rows){
    assert(successes.includes(row.code));
    const data=read(pathFor(base,policy,'native',row.code));
    const run=inspect(data,archive.manifest);
    for(const k of ['hash','audit','receipt','source'])assert.equal(run[k],row[k]);
    assert(checked.runs.some(t=>t.code===row.code&&t.hash===run.hash&&t.count===run.steps.length));
    const f=data.receipt.unified.knowledge.factored.meaningBranches;
    protectedChoices+=f.protected;allChoices+=f.steps;
    for(const step of data.receipt.unified.decisions){
      const q=step.modeling?.question;
      if(!q)continue;
      const event=characterize(q,step.outcome==='credit');
      for(const field of fields)totals[field]+=+!!event[field];
      for(const k of new Set(q.echoes))mark(later,k);
      if(!q.recognition)continue;
      const p=q.recognition;
      mark(top,p.recognized[2]);
      for(const v of p.votes){
        votes++;
        if(!v.branch)continue;
        const [group,coherence,relation]=v.branch;
        assert(coherenceLinks[group]?.includes(coherence));
        mark(family,group);mark(cue,coherence);mark(relations,relation);
        mark(voters,v.channel);
        if(v.probability>.5)mark(within,v.channel);
        if(p.switched)mark(winners,relation);
      }
    }
  }
  return {source:archive.manifest.source,policy,verified:digest(checked.runs),summary:archive.summary,
    totals,allChoices,protectedChoices,votes,top,winners,family,cue,later,relations,voters,within};
}
export function survey(base){
  const register=read('docs/unified/distillation/codex-questions.json'),entries=Object.values(register);
  const count=side=>new Set(entries.map(k=>k[side].entry)).size;
  const result=inspectChoices(base,'weighedcontext');
  return {scope:'60 admitted teachers and their native replays, U415a. The selected leading claim can be an unnamed role. A vote is a prediction, never direct evidence that it caused the selected action. Several leaders may concern different subjects. Echoes include later bindings. Excludes host actions from the decision denominator.',couples:entries.length,
    modelFunctions:count('M'),principleFunctions:count('P'),distinctFunctions:new Set(entries.flatMap(k=>[k.M.entry,k.P.entry])).size,
    schemas:Object.keys(schemas),families:Object.keys(coherenceLinks),coherences:[...new Set(Object.values(coherenceLinks).flat())].sort(),...result};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const result=survey(process.argv[2]);save(process.argv[3],result);
  const {allChoices,protectedChoices,totals,votes,top,family,cue,later}=result;
  console.log(allChoices,protectedChoices,totals,votes,top,Object.keys(family).length,Object.keys(cue).length,later);
}
