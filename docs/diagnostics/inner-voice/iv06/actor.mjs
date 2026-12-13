import {laboratory} from './lab.mjs';
import {regulator,brief} from './obligations.mjs';
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const file=s=>new URL(s,import.meta.url);
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const [mode,out]=process.argv.slice(2);
const variants={base:'',observe:'ICM',I:'I',C:'C',M:'M',IC:'IC',IM:'IM',CM:'CM',
  full:'ICM',entry:'ICM',outside:'ICM',return:'ICM',obligation:'ICM',restore:'ICM',mute:'ICM',rollback:''};
const flags=variants[mode];
assert.ok(flags!==undefined);
const policy=flags?regulator({info:flags.includes('I'),cost:flags.includes('C'),memory:flags.includes('M'),
  cut:['entry','outside','return','obligation'].find(k=>mode===k),write:mode!=='observe'}):null;
const r=await laboratory(policy);
const {receipts:ts,initial,triplets,batches,commands}=r;
const decisions=policy?.decisions??[],history=policy?.observer.history??[];
const events=decisions.filter(x=>x.rule);
const rows=mode==='mute'?[]:policy?.observer.render(initial)??[];
const byN=n=>history[n-1];
for(const d of decisions){
  const p=byN(d.at);
  assert.equal(d.view,p.startFrame);
  const actual=brief(p.offer);
  d.taken=actual;
  const terminal=byN(d.at+p.offer.steps.length-1);
  if(terminal&&terminal.binding===p.binding){
    const e=terminal.effect;
    d.observedAt=terminal.n;
    d.outcome=!e.to||!e.from?'lost':e.otherChanges?.length?'external':
      e.to.join(',')===actual.target?'entry':e.to.join(',')===actual.stance?'stationary':'retreat';
    d.next=history[terminal.n]&&brief(history[terminal.n].offer);
  }
  if(!d.rule)continue;
  if(d.applied)assert.equal(actual.test,d.alternative.test);
  if(mode==='mute')continue;
  const row=rows[d.at-1],word=text=>({text,status:'orange'});
  const [question,answer,revision]={
    information:['What would another entry tell me?',
      'The piece entered from this view without a visible change elsewhere. I still need to test a different command.',
      'Compare a new test here. If the piece stays put, returning to the mark costs one more move.'],
    resume:['Do I have to step onto the mark before the next test?',
      'I have seen this piece enter. Going there and back would add two moves. The other piece still has no verified route.',
      'Try the open contact first. Keep the route back in case the mark needs to be occupied.'],
    parent:['Can visiting both marks with one piece settle the joint placement?',
      'The passage changed back when the other piece left the control. Its crossing failed. I still need a way through.',
      'Test a different object. If it moves, check the passage separately.']
  }[d.rule];
  Object.assign(row.fields,{question:word(question),answer:word(answer),revision:word(revision)});
  row.revision=d.applied?'applied':'proposed';
  if(d.applied)for(const n of new Set(d.sources)){
    const f=rows[n-1].fields;
    if(f.usedAt.status==='missing')f.usedAt=word('A'+d.at+' used this return to compare the remaining plans.');
  }
}
assert.equal(events.filter(e=>e.applied).length,r.interventions.length);
const receipts=ts.map(t=>t.transition);
const witnesses=JSON.parse(readFileSync(file('../iv03/ss11.json'))).receipts;
const positions=[25,27,35,43,51,53,61,62,70].map(at=>[at,receipts.flatMap((t,i)=>t===witnesses[at-1].transition?[i+1]:[])]);
const selected=history.filter(p=>p.completed);
const contacts=selected.map(p=>({n:p.n,target:p.offer.target,from:p.effect.from,to:p.effect.to,
  command:p.command,external:p.effect.otherChanges,
  novel:!history.slice(0,p.n-1).some(x=>x.command===p.command&&x.startFrame===p.startFrame),
  entry:p.proposal.verdicts.entry,performed:p.proposal.verdicts.testPerformed}));
const horizons=[80,160,240].filter(n=>n<=ts.length).map(n=>{
  const t=ts.slice(0,n),cs=contacts.filter(x=>x.n<=n),fresh=cs.filter(x=>x.novel&&x.performed==='confirmed');
  return {n,credits:t.filter(x=>x.credit).length,closed:batches.find(b=>b.actions===n)?.closed,returns:t.length,
    commands:digest(commands.slice(0,n)),tickets:digest(t),fields:digest(r.snapshots[n]),initial:digest(initial.slice(0,n)),
    enriched:digest(triplets.slice(0,n)),different:new Set(t.map(x=>x.transition)).size,
    contradictions:t.filter(x=>!x.matched).map(x=>x.n),contacts:cs.length,fresh:fresh.length,
    entries:fresh.filter(x=>x.entry==='confirmed').map(x=>x.n),external:cs.filter(x=>x.external?.length).map(x=>x.n),
    objections:rows.slice(0,n).filter(x=>x.fields.question.text).map(x=>x.n)};
});
const result={mode,source:r.source,trace:r.trace,firstCredit:ts.find(t=>t.credit)?.n??null,
  horizons,positions,contacts,events,elapsed:r.elapsed,projectionMs:r.projectionMs,monitor:r.overhead,wall:r.wall,
  snapshots:r.snapshotsAtReturn,actions:commands,transitions:receipts,series:ts.filter(t=>!t.index).map(t=>[t.n,t.plan]),
  decisions,initial,triplets,rows};
mkdirSync(out,{recursive:true});
writeFileSync(out+'/'+mode+'.json',JSON.stringify(result));
console.log('RESULT',mode,ts.length,positions,events.map(d=>[d.at,d.rule,d.outcome,d.observedAt]),
  'time',r.wall,r.elapsed,r.overhead,r.projectionMs);
assert.ok(r.elapsed+r.overhead+r.projectionMs<10000);
if(['base','observe','rollback'].includes(mode)){
  const old=JSON.parse(readFileSync(file('../iv05/ss11.json'))).summaries[0];
  for(const [i,key] of ['at80','at160','final'].entries())
    for(const k of ['commands','tickets','fields','closed'])assert.equal(horizons[i][k],old[key][k]);
  assert.equal(old.trace,r.trace);
  assert.deepEqual(ts.slice(0,80),witnesses);
  for(const n of [18,36,54])for(let j=0;j<7;j++)assert.equal(receipts[n+j-1],receipts[17+j]);
}
