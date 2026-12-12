// Run one independent cold campaign per process. The existing driver owns all
// proposals, dispatches, budgets, captures and checks against physical returns.
// node --max-old-space-size=512 docs/diagnostics/inner-voice/iv04/native.mjs life [--write] [--levels PATH]
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {ChoiceRationaleRecorder} from '../../../../scripts/sic-choice-rationale-audit.mjs';
import {InnerVoice} from '../../../../src/sic/inner-voice.ts';
import {materialSuspension} from '../../../../src/sic/inner-voice-material.ts';
import {typedMaterialRequests} from '../../../../src/logos-engine/v6-typed-material-observation.ts';

const name=process.argv[2], life=name==='life';
assert.ok(life || name==='ss10','Specify life or ss10');
const url=file=>new URL(file,import.meta.url);
const ref=JSON.parse(await readFile(url('../iv03/'+name+'.json')));
const path=url(name+'.json');
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const normalized=x=>digest(JSON.parse(JSON.stringify(x).replace(/sra-v6-[a-f0-9-]+:epoch:/g,'session:epoch:')));
const {capture:runLife,campaign:runActors}=await import('../iv03/'+name+'-native.mjs');

// Construct an alternative view, never an action. Only the frame selected
// before the turn moves. Re-detect the requests in both alternative rasters.
function displaced({request,binding,filled,rows},count) {
  const copy=structuredClone(rows), histogram=new Map();
  for(const value of rows.flat()) histogram.set(value,(histogram.get(value)??0)+1);
  const bg=[...histogram].sort((a,b)=>b[1]-a[1])[0][0];
  const [l,t,r,b]=request.bbox, width=r-l+1, height=b-t+1;
  let remaining=count;
  for(let y=1;y<rows.length-height && remaining;y++) for(let x=1;x<rows[0].length-width && remaining;x++){
    if(!copy.slice(y-1,y+height+1).every(row=>row.slice(x-1,x+width+1).every(v=>v===bg))) continue;
    for(let i=0;i<height;i++) for(let j=0;j<width;j++) copy[y+i][x+j]=rows[t+i][l+j];
    remaining--;
  }
  assert.equal(remaining,0);
  for(let y=t;y<=b;y++) for(let x=l;x<=r;x++) copy[y][x]=bg;
  const open=typedMaterialRequests(copy,binding,filled.map(([x,y,r,b])=>[r-x,b-y]))
    .filter(q=>!filled.some(box=>digest(box)===digest(q.bbox)));
  const matches=open.filter(q=>digest(q.descriptor)===digest(request.descriptor));
  assert.equal(matches.length,count);
  const dialogue=materialSuspension(request,open);
  assert.ok(dialogue?.suspended);
  return {constructed:true,frame:digest(copy),matches:matches.length,dialogue};
}

// The recorder sees a transient publication before advance. Use exactly its
// acquisition guard. The second projection in the original capture sees the
// same ticket, and its unmodified capture path receives one optional argument.
const iv=new InnerVoice(), proto=ChoiceRationaleRecorder.prototype;
const {prepared,capture,recovery}=proto;
let audit, session, palette, held, variant, prepMs=0, acquireMs=0;
const projected=[], previews=new Map();
proto.prepared=function(state,action,board) {
  const started=performance.now();
  const preview=iv.prepare(state,action,board.frame);
  prepMs+=performance.now()-started;
  audit=this; session=state.sessionId; palette??=structuredClone(board.palette);
  if(iv.selection) previews.set(state.sequence+1,structuredClone({...iv.selection,before:preview}));
  const p=state.proposal;
  if(life && p.strategy==='select_produced_piece' && p.choice.reorient)
    held=structuredClone({request:p.choice.request,binding:p.binding,filled:p.local.filled});
  return prepared.call(this,state,action,board);
};
proto.recovery=function(...args) {
  iv.reset();
  return recovery.apply(this,args);
};
proto.capture=function(draft,state) {
  if(state.sessionId!==draft.sessionId || state.sequence!==draft.sequence || state.actions!==draft.sequence)
    return capture.call(this,draft,state);
  const {before,after}=draft;
  const started=performance.now();
  const voice=iv.acquire(state,after.frame,after.frames,after.levelsCompleted>before.levelsCompleted);
  acquireMs+=performance.now()-started;
  const saved=previews.get(draft.sequence);
  assert.deepEqual(voice?.before,saved?.before);
  if(voice) {
    assert.equal(voice.action,draft.sequence);
    assert.deepEqual({why:voice.why,check:voice.check,before:voice.before},saved);
    assert.equal(voice.why,draft.decision.resolutionEvidence.why);
    assert.equal(voice.check,draft.decision.resolutionEvidence.expected);
    assert.equal(voice.selected,draft.decisionRef);
    assert.ok(!voice.usedAt && !voice.source);
    projected.push(voice.action);
    if(life && !variant && held && voice.verdicts?.fit==='confirmed' && voice.fact)
      variant={...held,rows:structuredClone(after.frame)};
  }
  const history=this.history, original=history.capture;
  history.capture=function(...args){return original.call(this,...args,voice)};
  try {return capture.call(this,draft,state)}
  finally {delete history.capture}
};

let run;
try {run=await (life?runLife():runActors())}
finally {Object.assign(proto,{prepared,capture,recovery})}
const levels=audit.history.within(session), steps=levels.flatMap(l=>l.timeline);
const index=process.argv.indexOf('--levels');
if(index!==-1) await writeFile(process.argv[index+1],JSON.stringify(levels));
const evidence=steps.map(step=>step.voice).filter(Boolean);
const moments=evidence.map(({action,why,check,before,after,verdicts,source,usedAt})=>({action,why,check,before,after,verdicts,source,usedAt}));
const links=evidence.filter(v=>v.source).map(v=>[v.source.action,v.action]);
const additions=Object.fromEntries(['question','answer','revision','usedAt'].map(field=>{
  const present=evidence.filter(v=>field==='usedAt'?v.usedAt?.length:[v.before,v.after].some(d=>d?.[field])).length;
  return [field,{prewritten:present,absent:steps.length-present}];
}));
const result={schema:'iv04.'+name+'.v1',palette,actions:steps.length,byLevel:levels.map(l=>l.timeline.length),
  credits:life?run.series.length:run.credits,trajectory:life?run.series.at(-1).hash:run.trajectory,
  acquired:projected.length,attached:evidence.length,links,additions};
const timing={node:process.version,elapsedMs:Math.round(life?run.ms:run.elapsed),
  prepareMs:+prepMs.toFixed(3),acquireMs:+acquireMs.toFixed(3)};
console.log(JSON.stringify({result,timing}));
assert.deepEqual(evidence.map(v=>v.action),projected);
for(const [from,to] of links)
  assert.ok(from<to && evidence.find(v=>v.action===from).usedAt.some(v=>v.action===to));
if(life) {
  assert.deepEqual(run.series,ref.series);
  assert.equal(digest(run.plans),ref.planDigest);
  assert.equal(digest(run.fields),ref.fieldDigest);
  assert.deepEqual(links,ref.uses.map(u=>[u.from,u.to]));
  assert.deepEqual(projected,ref.rows.map(r=>r.n));
  assert.deepEqual(moments.filter(m=>m.after).map(m=>m.action),[37,45]);
  for(const m of moments) assert.deepEqual(m.verdicts,ref.rows.find(r=>r.n===m.action).verdicts);
  Object.assign(result,{series:run.series,plans:digest(run.plans),fields:digest(run.fields),moments,
    withoutAction:[1,2].map(n=>displaced(variant,n))});
} else {
  const baseline=ref.modes.off;
  const tickets=normalized(run.tickets), summary=normalized(run.rows.map(({origin,...row})=>row));
  for(const [key,value] of Object.entries({actions:steps.length,credits:run.credits,trajectory:run.trajectory,
    tickets,summary,resets:run.resets})) assert.equal(value,baseline[key],key);
  assert.deepEqual(result.byLevel,[73,114,62,40,18]);
  // Compare only the reviewed claims. An absent live assessment cannot
  // qualify as a deliberate silence, even if no message reached the screen.
  const {inspect}=await import('../iv03/ss10-adapter.mjs');
  const checks=run.tickets.map(inspect);
  assert.equal(normalized(checks),ref.judgements);
  const reviewed=checks.flatMap((check,i)=>check?[{...check,action:i+1,voice:steps[i]?.voice}]:[]);
  const boundaries=reviewed.filter(c=>c.boundary);
  const absent=reviewed.filter(c=>!c.voice?.verdicts).map(c=>c.action);
  const differences=reviewed.filter(c=>c.voice?.verdicts && Object.entries(c.verdicts)
    .some(([key,value])=>c.voice.verdicts[key]!==value)).map(c=>c.action);
  const silent=boundaries.filter(c=>c.voice?.verdicts && !differences.includes(c.action) &&
    [c.voice.before,c.voice.after].every(d=>!d || d.onRequest)).length;
  const coverage={reviewed:reviewed.length,boundaries:boundaries.length,silent,absent,differences};
  console.log(JSON.stringify({coverage}));
  assert.equal(coverage.reviewed,63);
  assert.equal(coverage.boundaries,31);
  assert.deepEqual(coverage.absent,[]);
  assert.deepEqual(coverage.differences,[]);
  assert.equal(coverage.silent,31);
  assert.deepEqual(links,[[244,245],[295,296]]);
  assert.equal(steps[294].voice.verdicts.independent,'confirmed');
  assert.equal(steps[300].voice.verdicts.end,'not-tested');
  assert.equal(steps[306].voice.verdicts.end,'confirmed');
  Object.assign(result,{tickets,summary,resets:run.resets,coverage,
    moments:moments.filter(m=>[198,199,200,295,296,301,307].includes(m.action)),
    all:normalized(moments)});
}
const receipt=JSON.parse(JSON.stringify(result));
if(process.argv.includes('--write')) await writeFile(path,JSON.stringify({...receipt,timing},null,2)+'\n');
else {
  const {timing:archived,...expected}=JSON.parse(await readFile(path));
  assert.deepEqual(receipt,expected);
}
