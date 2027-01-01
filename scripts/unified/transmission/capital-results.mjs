// Run from a checkout containing the two public seals and their ancestry.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {read,save,digest,sum} from '../harness.mjs';
import {verify,describe} from './audit.mjs';
import {contrastOf} from './impact.mjs';
import {lineage,evidence,summarize,atlasUsage,prefix,totals,tally} from './capital.mjs';
import {render} from './capital-report.mjs';

const start='602163021607651a0a6edd787b2cbcf08b6d81f3';
const snapshots={
  U858b:['0c558558693bc6821d13f7dd18f5ed863f909857','2f008218b36f21fa1fea2c38bac74325e750afaf'],
  U859b:['1b2f6d26dbd12a0652658b1814a1c8ea25bc6cef','2be73bceb695ebb4f1d005a6e8a4923dde4c241f']
};
const git=(...a)=>execFileSync('git',a,{encoding:'utf8',maxBuffer:8e6}).trimEnd();
const path='docs/unified/evidence/',out=path+'U860b-capital.json.gz';
const document='docs/unified/U860-capital.md';
function checked(f,ref=snapshots.U858b[0]){
  const object=git('rev-parse',ref+':'+f);
  assert.equal(git('hash-object',f),object,f);
  return read(f);
}
function engineering(a,b){
  const stats=git('diff','--numstat','--no-renames',a,b,'--','src/gsa','scripts/unified','tests/unified','docs/unified');
  const files=stats.split('\n').filter(Boolean).map(line=>{
    const [added,removed,path]=line.split('\t');
    const group=path.startsWith('src/')?/(?:lesson-contract|extended-lessons)\.mjs$/.test(path)?
      'contracts':'mechanisms':path.startsWith('tests/')?'tests':path.startsWith('scripts/')?'instrumentation':
      path.includes('/instruction/')?'courses':path.includes('/evidence/')?'archives':'docs';
    return {path,group,added:Number.isInteger(+added)?+added:null,removed:Number.isInteger(+removed)?+removed:null};
  });
  const count=list=>({files:list.length,added:sum(list,t=>t.added??0),removed:sum(list,t=>t.removed??0),
    binary:list.filter(t=>t.added===null).length});
  const epoch=v=>+git('log','-1','--format=%ct',v);
  return {a,b,seconds:epoch(b)-epoch(a),human:null,implementation:count(files.filter(t=>t.path.startsWith('src/'))),
    groups:Object.fromEntries(Array.from(Map.groupBy(files,f=>f.group),([k,v])=>[k,count(v)])),files};
}
const aggregate=group=>({n:group.length,levels:sum(group,t=>t.levels),won:sum(group,t=>t.won),
  finished:group.filter(t=>t.finished).length,gestures:sum(group,t=>t.steps.length)});
function evaluate(tag,courses,catalogue,h){
  const [ref,source]=snapshots[tag];
  const data=checked(path+tag+'-general.json.gz',ref);
  const levels=checked(path+tag+'-levels.json.gz',ref);
  verify(data);
  assert.equal(data.index.source,source);
  assert.equal(levels.source,source);
  assert.deepEqual(data.room.arms.active.lessons,courses.relays);
  assert.deepEqual(checked('docs/unified/instruction/relays.json',ref),courses.relays);
  assert.deepEqual(data.room.arms.empty.lessons,[]);
  const course=lineage(courses);
  const groups=Map.groupBy(data.items,t=>t.arm),summary={};
  const list=k=>groups.get(k).map(t=>t.result);
  const get=(k,code)=>list(k).find(t=>t.code===code);
  const official=h.all.filter(t=>t.official).map(t=>t.code);
  assert.equal(official.length,5);
  const armStats=arm=>{
    const runs=list(arm);
    const reads=runs.map(evidence);
    const activity=summarize(reads.flatMap(t=>t.observations),course);
    const uses=atlasUsage(reads.flatMap(t=>t.calls),catalogue.rows);
    const delta=runs.map(t=>contrastOf(get('empty',t.code),t));
    assert.equal(runs.length,40);
    return {usage:activity,atlas:uses,cost:describe(runs),
      official:aggregate(runs.filter(r=>official.includes(r.code))),
      domestic:aggregate(runs.filter(r=>!official.includes(r.code))),
      delta:{unchanged:delta.filter(t=>t.same).length,losses:sum(delta,t=>t.lost),
        gained:sum(delta,t=>t.gained),detail:delta.filter(t=>!t.same)}};
  };
  for(const k of ['active','empty','passive','unlinked','restart'])summary[k]=armStats(k);
  const games=list('active').map(r=>{
    const code=r.code,original=get('empty',code),restart=get('restart',code);
    const teacher=h.all.find(t=>t.code===code),l=levels.table.filter(t=>t.code===code);
    const credited=k=>l.filter(t=>t[k].status==='credit').length;
    assert.equal(l.length,r.levels);
    assert.equal(credited('trained'),r.won);
    assert.equal(credited('reference'),original.won);
    assert.equal(r.hash,restart.hash);
    assert.equal(r.seal,restart.seal);
    const a=evidence(original),b=evidence(r);
    const before=l.find(t=>t.reference.status!=='credit'),after=l.find(t=>t.trained.status!=='credit');
    const block=(t,key)=>t?{level:t.level,reason:t[key].failure,status:t[key].status}:null;
    const opened=l.filter(t=>t.attribution==='later-enabled').map(t=>t.level);
    const paths=data.items.filter(t=>t.result.code===code).map(t=>({
      arm:t.arm,archive:t.seal,decision:t.result.seal,route:t.result.hash,won:t.result.won,
      cost:t.result.cost,steps:t.result.steps.length}));
    const used=sum(l,t=>t.trained.used??0);
    assert.equal(used,b.observations.filter(t=>t.selected).length);
    return {code,official:teacher.official,group:teacher.population,category:teacher.group,levels:r.levels,h:teacher.h,before:block(before,'reference'),
      after:block(after,'trained'),opened,used,paths,first:contrastOf(original,r).first,
      same:original.hash===r.hash,cost:prefix(a.costs,b.costs),status:tally(l,t=>t.trained.status)};
  });
  const shared=Object.fromEntries(['reference','taught'].map(k=>[k,totals(games.map(g=>g.cost[k]))]));
  const ledger=levels.table;
  const claims={attribution:tally(ledger,t=>t.attribution),status:tally(ledger,t=>t.trained.status),
    teaching:tally(ledger,t=>t.teaching)};
  assert.deepEqual(claims.attribution,levels.attribution);
  const selected=summary.active;
  assert.equal(summary.unlinked.delta.unchanged,40);
  for(const r of selected.atlas.rows)assert(r.examples>=1);
  assert.equal(games.filter(t=>t.group==='A').length,10);
  assert.equal(games.filter(t=>t.group==='B').length,30);
  const match=sum(games,g=>g.used);
  assert.equal(match,selected.usage.activation.selected);
  return {ref,source,graph:data.room.manifest.graph,room:data.room.manifest.seal,
    node:data.index.node,policy:data.index.policy,claims,games,summary,shared,
    matchedLevels:sum(games,g=>g.cost.common)};
}
export function capture(){
  const courses=Object.fromEntries(['initial','properties','timing','visibility','relays'].map(k=>
    [k,checked('docs/unified/instruction/'+k+'.json')]));
  const catalogue=checked(path+'U836b-affinities.json.gz'),h=checked(path+'U850b-inventory.json.gz');
  const record={version:1,register:lineage(courses),historical:{catalogue:catalogue.basis,
    native:h.total},pictures:{},engineering:[]};
  let previous=start;
  for(const tag of Object.keys(snapshots)){
    const p=record.pictures[tag]=evaluate(tag,courses,catalogue,h);
    record.engineering.push(engineering(previous,p.ref));
    previous=p.ref;
    const x=p.summary;
    assert.deepEqual([x.active.cost.complete,x.active.cost.won,x.active.cost.gestures],[18,135,4453]);
    assert.deepEqual([x.empty.cost.complete,x.empty.cost.won,x.empty.cost.gestures],[15,119,4087]);
    assert.deepEqual([x.active.delta.unchanged,x.active.delta.losses],[37,0]);
    assert.equal(x.passive.cost.won,tag==='U858b'?117:119);
  }
  const {U858b:old,U859b:current}=record.pictures;
  const route=(g,k)=>g.paths.find(v=>v.arm===k).route;
  record.delta={changes:{},added:[],revised:[],retired:[],domain:'course-only'};
  for(const k of ['active','empty','passive','unlinked','restart']){
    record.delta.changes[k]=old.games.filter(g=>route(g,k)!==
      route(current.games.find(t=>t.code===g.code),k)).map(t=>t.code);
  }
  assert.deepEqual(record.delta.changes.active,[]);
  assert.equal(record.register.rows.length,15);
  assert.equal(record.register.occurrences.length,58);
  const gitCost=record.engineering[0];
  assert.deepEqual(gitCost.implementation,{files:32,added:3385,removed:13,binary:0});
  assert.equal(gitCost.seconds,9231);
  return record;
}
if(import.meta.filename===resolve(process.argv[1]??'.')){
  const record=capture();
  const markdown=render(record);
  if(process.argv.includes('--write')){
    save(out,record);
    writeFileSync(document,markdown);
  }
  assert.equal(digest(read(out)),digest(record));
  assert.equal(readFileSync(document,'utf8').replaceAll('\r\n','\n'),markdown);
  console.log('capital',digest(record),record.pictures.U858b.summary.active.usage.activation,record.delta);
}
