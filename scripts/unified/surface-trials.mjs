// Research-only trajectories on the disclosed development split. Neither
// the owner of the historical plan nor its choices reach the learner.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {projections} from '../hid/strategy-views.mjs';
import {play,firstChange} from './continuous-play.mjs';
import {read,digest,save,sum} from './harness.mjs';
import {subset} from './condition-admissions.mjs';
import {createSurfaceReader} from '../../src/gsa/factors/surface-intentions.mjs';

export function itineraryCohort(){
  const roster=subset('development');
  const rows=read('docs/unified/evidence/U606b-nominations.json.gz').records;
  assert(rows.length===roster.length&&rows.every(t=>roster.includes(t.code)));
  return rows.filter(t=>t.owner==='itinerary').map(t=>t.code);
}
const settings={active:{},arrival:{arrivalOnly:true},complete:{completeOnly:true},fixed:{fixed:true},free:{noCues:true}};
const first={indicated:true};
const layered={...first,centred:true,layered:true};
const centred={...layered,reconcile:true};
const sets={
  correction:{roster:'sample',models:{active:centred},views:true},
  handoff:{roster:'focused',models:{active:centred,layered,initial:first}},
  reserve:{roster:'development',models:{active:centred}},
  indications:{roster:'development',models:{active:first}},
  identification:{roster:'focused',models:{active:first,unlinked:{...first,unlinked:true},coarse:{}}},
  orbits:{roster:'sample',models:{active:first},views:true}
};
function conditions(mode){
  const primary=itineraryCohort(),dev=subset('development');
  if(['primary','extension','views'].includes(mode)){
    return {roster:mode==='extension'?dev.filter(t=>!primary.includes(t)):primary,
      models:mode==='primary'?settings:{active:{}},views:mode==='views'?projections:['native']};
  }
  const spec=sets[mode];
  assert(spec);
  const failures=read('docs/unified/evidence/U635c-surfaces.json.gz').records;
  const focused=failures.filter(r=>r.active.steps).map(t=>t.code);
  assert(focused.length&&focused.every(n=>dev.includes(n)));
  const success=read('docs/unified/evidence/U635b-surfaces.json.gz').records
    .filter(t=>t.active.won===t.active.levels).map(t=>t.code);
  assert(success.every(n=>primary.includes(n)));
  const roster={focused,sample:[...success,...focused],development:dev}[spec.roster];
  return {roster,models:spec.models,views:spec.views?projections:['native']};
}
export function summary(r,control){
  const first=control&&firstChange(control,r);
  let proposed=0,expanded=0,peak=0,limited=0,agreements=0;
  const changes=[],reviews=[],predicted=[];
  for(const [i,d]of r.decisions.entries()){
    assert.equal(d.commitment,digest(d.before));
    const proof=d.before.candidate.proof,result=d.replyA;
    const {calculations:cost}=proof;
    proposed+=cost.proposals;expanded+=cost.expanded;
    peak=Math.max(peak,cost.expanded);
    limited+=Number(cost.limited);
    agreements+=Number(!!result.expected);
    if(result.predicted)predicted.push(i+1);
    if(result.revised)changes.push({at:i+1,previous:result.previous,now:result.now,
      carried:result.carried,retained:result.retained,command:d.before.candidate.command});
    if(!proof.resumed||proof.terminal||result.status!=='moved'||result.revision){
      reviews.push({at:i+1,level:r.steps[i].level,proof,commitment:d.commitment,result});
    }
  }
  return {code:r.code,view:r.view,won:r.won,levels:r.levels,steps:r.steps.length,
    hash:r.hash,stopped:r.stopped,proof:r.proof,proposed,expanded,peak,limited,changes,reviews,
    predicted,agreements,ms:r.elapsedMs,cpuUs:r.cpuUs,
    ...first&&{first:{at:first.at,prior:first.prior,old:first.old,issued:first.issued}}};
}
export async function trials(mode,codes,views){
  const {roster:allowed,models,views:permitted}=conditions(mode);
  assert(codes.length&&codes.every(c=>allowed.includes(c)));
  assert(views.length&&views.every(v=>permitted.includes(v)));
  const records=[];
  for(const code of codes)for(const view of views){
    const row={code,view};
    let control;
    for(const [name,options]of Object.entries(models)){
      const r=await play(code,{mode:'solo',view,factory:()=>createSurfaceReader(options)});
      row[name]=summary(r,control);
      control??=r;
    }
    records.push(row);
    console.log(code,view,...Object.keys(models).map(k=>[row[k].won,row[k].steps,row[k].expanded].join('/')));
  }
  return {mode,models,records};
}
export function combine(parts){
  const {mode,models}=parts[0];
  for(const t of parts){assert.equal(t.mode,mode);assert.deepEqual(t.models,models)}
  const {roster,views,models:expected}=conditions(mode);
  assert.deepEqual(models,expected);
  const records=parts.flatMap(t=>t.records).sort((a,b)=>a.code.localeCompare(b.code)||a.view.localeCompare(b.view));
  assert.deepEqual(records.map(t=>t.code+'/'+t.view).sort(),roster.flatMap(n=>views.map(v=>n+'/'+v)).sort());
  const totals={};
  for(const k of Object.keys(models)){
    const rows=records.map(t=>t[k]);
    for(const [i,r]of rows.entries()){
      assert.equal(r.code,records[i].code);
      assert.equal(r.view,records[i].view);
      assert.equal(r.proof.code,r.code);
      assert.equal(r.proof.view,r.view);
      assert.equal(r.proof.hash,r.hash);
      assert.equal(r.proof.count,r.steps);
      assert.equal(r.proof.won,r.won);
      assert.equal(!r.first,r.hash===records[i].active.hash);
      assert(r.predicted.every(n=>r.proof.reached.includes(n)));
    }
    totals[k]={started:rows.filter(r=>r.steps>0).length,finished:rows.filter(r=>r.won===r.levels).length,
      won:sum(rows,t=>t.won),levels:sum(rows,t=>t.levels),steps:sum(rows,t=>t.steps),
      projected:sum(rows,t=>t.predicted.length),revisions:sum(rows,t=>t.changes.length),
      proposed:sum(rows,t=>t.proposed),expanded:sum(rows,t=>t.expanded),
      peak:Math.max(...rows.map(t=>t.peak)),limited:sum(rows,t=>t.limited),
      changed:rows.filter(t=>t.first).length,cpuUs:sum(rows,t=>t.cpuUs)};
  }
  return {mode,models,records,totals,checked:sum(Object.values(totals),t=>t.steps),
    scope:'Disclosed historical successes only. Isolated solver from the initial public observation.'};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dest,mode,...rest]=process.argv.slice(2);
  const output=mode==='merge'?combine(rest.map(read)):
    await trials(mode,rest,conditions(mode).views);
  save(dest,output);
  if(output.totals)console.log(output.totals,output.checked);
}
