// Development only. Reuse the exact views and sealed anonymous parent
// already exposed in U800. No new teaching, no persistence after a view.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {gunzipSync,gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {manifest,loadRun,trajectory,worldSignature} from './continuity-trials.mjs';
import {draw,presentations,menus} from './continuity-draw.mjs';
import {rootPath,divergence} from './continuity-verdict.mjs';
import {session,replay} from './continuity-session.mjs';
import {open,seal,checksum} from './continuity-seals.mjs';

export const policies={
  inherited:{},suspend:{rethink:'suspend'},transfer:{rethink:'transfer'},
  derive:{rethink:'derive'},both:{rethink:'both'},shadow:{rethink:'both',shadow:true},
  direct:{rethink:'both',direct:true},siblingShadow:{rethink:'transfer',shadow:true},
  siblingDirect:{rethink:'transfer',direct:true}
};
export const target='docs/unified/evidence/U801-revision.json.gz';
export function material(id){
  const run=loadRun(rootPath,id,0);
  const bundle=draw(manifest(rootPath).seed,id);
  assert.equal(worldSignature(bundle),run.bundle);
  const parent=seal(open(run.records.lessons.at(-1)).parent);
  const old=run.rows.find(t=>t.name==='kept');
  assert.equal(parent.sha256,old.load.loaded);
  const worlds=[...bundle.hold,...bundle.twins];
  const problems=presentations(worlds);
  return {worlds,problems,parent,old};
}
async function measure(){
  const records=[];
  for(const id of menus.keys()){
    const {problems,parent}=material(id),results={};
    const entries=Object.entries(policies);
    for(const [name,opt]of id%2?entries.reverse():entries){
      results[name]=await session(problems,parent,opt);
    }
    records.push(results);
  }
  return records;
}
const win=t=>t.report.stop==='credit';
function oneCell(){
  return {bases:0,solved:0,views:0,commands:0,reset:0,opportunities:0,
    overturned:0,candidates:0,changed:0,earned:0,missed:0,cut:0,expansions:0,edges:0,
    searches:0,branches:0,acquired:[],lost:[],ms:0};
}
function summarize(records){
  const stats=Object.fromEntries(Object.keys(policies).map(k=>[k,{regular:oneCell(),inversions:oneCell()}]));
  const events=[];
  assert.equal(records.length,menus.length);
  for(const [id,result]of records.entries()){
    const {worlds,problems,parent,old}=material(id);
    for(const [name,options]of Object.entries(policies)){
      const v=result[name];
      assert.equal(v.episodes.length,problems.length);
      assert.equal(v.load.loaded,parent.sha256);
      assert.deepEqual(v.options,options);
      for(const [j,w]of worlds.entries()){
        const entry=id+'/'+w.address;
        const start=j*2;
        const pair=v.episodes.slice(start,start+2),previous=old.episodes.slice(start,start+2);
        const c=stats[name][w.reference?'inversions':'regular'];
        c.bases++;c.solved+=+pair.every(win);
        if(pair.every(win)&&!previous.every(win))c.acquired.push(entry);
        if(!pair.every(win)&&previous.every(win))c.lost.push(entry);
        for(const [i,t]of pair.entries()){
          const prior=previous[i],{report,actions}=t,{cost}=report;
          assert.equal(t.opening,prior.opening);
          replay(problems[start+i],t);
          assert.deepEqual(report.proposals[0]?.forecast,prior.report.proposals[0]?.forecast);
          if(name==='inherited'||options.shadow)assert.equal(trajectory(t),trajectory(prior));
          if(name==='direct')assert.equal(trajectory(t),trajectory(result.both.episodes[start+i]));
          if(name==='siblingDirect')assert.equal(trajectory(t),trajectory(result.transfer.episodes[start+i]));
          c.views+=+win(t);
          c.commands+=actions.length;
          c.reset+=actions.filter(op=>op==='reset').length;
          c.opportunities+=report.proposals.filter(t=>t.review).length;
          c.overturned+=report.proposals.filter(t=>t.review?.applied).length;
          c.candidates+=report.proposals.filter(t=>t.review?.recovery?.ops).length;
          for(const k of ['expansions','edges','searches'])c[k]+=cost[k];
          c.cut+=cost.limits;
          c.branches=Math.max(c.branches,cost.branches);
          c.ms+=t.cycle.reduce((p,n)=>p+n,0);
          const d=divergence(t,prior);
          if(!d)continue;
          const first=prior.report.receipts[0];
          assert(first&&!first.success&&d.move>first.cost);
          if(name==='both'||name==='transfer'){
            const baseline=result[name==='both'?'shadow':'siblingShadow'].episodes[start+i];
            const locate=x=>x.report.proposals.findLast((p,k)=>p.review&&
              x.report.receipts.slice(0,k).reduce((s,z)=>s+z.cost,0)<d.move);
            const p=locate(t),q=locate(baseline);
            assert.deepEqual(p.charge,q.charge);
            assert.deepEqual(p.review.recovery,q.review.recovery);
            assert.deepEqual(p.review.revision,q.review.revision);
          }
          c.changed++;c.earned+=+(win(t)&&!win(prior));c.missed+=+(!win(t)&&win(prior));
          events.push({name,entry,view:i,gate:w.law,move:d.move,firstAt:first.cost,
            before:d.before,current:d.current,won:win(t),earlier:win(prior)});
        }
      }
    }
  }
  return {stats,events};
}
export function verify(f=target){
  const {records,summary}=JSON.parse(gunzipSync(readFileSync(f)));
  assert.equal(checksum(summary),checksum(summarize(records)));
  return summary;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file=target,go]=process.argv.slice(2);
  if(go==='--write'){
    const records=await measure();
    const summary=summarize(records);
    writeFileSync(file,gzipSync(JSON.stringify({records,summary}),{level:9}),{flag:'wx'});
  }
  const {stats}=verify(file);
  for(const [name,t]of Object.entries(stats))for(const q of [t.regular,t.inversions])
    console.log(name,q.bases,q.solved,q.commands,q.expansions,q.changed,q.earned,q.missed,q.cut);
}
