// U803 development on the exposed U800 draw. Every policy sees the
// same signed parent but no earlier actions of other policies.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {gunzipSync,gzipSync} from 'node:zlib';
import {session,replay} from './continuity-session.mjs';
import {checksum} from './continuity-seals.mjs';
import {material} from './continuity-revision.mjs';
import {target as previous} from './continuity-options.mjs';
import {trajectory} from './continuity-trials.mjs';
import {menus} from './continuity-draw.mjs';

export const target='docs/unified/evidence/U803-preview.json.gz';
export const modes=['original','agree','insured','shared','defer','neutral','cheapest',
  'direct','immediateDirect'];
export const parameters=name=>({recourse:{open:true},
  preview:name==='direct'?'defer':name==='immediateDirect'?'shared':name,
  direct:name==='direct'||name==='immediateDirect'});
const won=t=>t.report.stop==='credit';
export function correspondence(t,name){
  const choice=t.report.proposals[0]?.preview.options?.[parameters(name).preview];
  if(!choice)return 'none';
  const {follow,candidate}=choice;
  assert.deepEqual(t.actions.slice(0,candidate.ops.length),candidate.ops);
  const first=t.report.receipts[0];
  assert.equal(first.cost,candidate.ops.length);
  assert.deepEqual(first.features,candidate.properties);
  if(first.success)return 'accepted';
  const second=t.report.proposals[1];
  const actual=second?.inferred;
  if(!follow&&!actual)return 'blocked';
  if(checksum([follow?.restart,follow?.ops])===checksum([second?.restart,actual?.ops]))return 'matched';
  return 'deviated';
}
export async function measure(){
  const records=[];
  for(const id of menus.keys()){
    const {problems,parent}=material(id);
    const data={};
    for(const name of id%2?modes.slice().reverse():modes)
      data[name]=await session(problems,parent,parameters(name));
    records.push(data);
  }
  return records;
}

function counter(){
  return {n:0,solved:0,won:0,first:0,gestures:0,reset:0,changed:0,firstMoves:0,worse:0,better:0,
    compared:{},extra:[],loss:[],cost:{expansions:0,edges:0,searches:0,limits:0,branches:0},ms:0};
}
export function summarize(records){
  const before=JSON.parse(gunzipSync(readFileSync(previous))).records;
  const summary=Object.fromEntries(modes.map(k=>[k,{regular:counter(),twins:counter()}]));
  const exceptional=[],contrasts=[];
  assert.equal(records.length,menus.length);
  for(const [id,data]of records.entries()){
    const {worlds,problems,parent}=material(id);
    for(const name of modes){
      const v=data[name];
      assert.equal(v.load.loaded,parent.sha256);
      assert.deepEqual(v.options,parameters(name));
      assert.equal(v.episodes.length,problems.length);
      for(const [i,w]of worlds.entries()){
        const cell=summary[name][w.reference?'twins':'regular'];
        const key=id+'/'+w.address;
        const pair=v.episodes.slice(i*2,i*2+2);
        const old=before[id].together.episodes.slice(2*i,2*i+2);
        cell.n++;cell.solved+=+pair.every(won);
        if(pair.every(won)&&!old.every(won))cell.extra.push(key);
        if(!pair.every(won)&&old.every(won))cell.loss.push(key);
        for(const [side,item]of pair.entries()){
          const j=i*2+side;
          assert.equal(item.opening,old[side].opening);
          replay(problems[j],item);
          const prior=data.original.episodes[j];
          const initial=item.report.proposals[0];
          const test=correspondence(item,name);
          cell.compared[test]=(cell.compared[test]??0)+1;
          if(test==='deviated'||item.report.cost.limits||name==='original'&&trajectory(prior)!==trajectory(old[side]))
            exceptional.push({key,side,name,test,limits:item.report.cost.limits,original:name==='original'});
          if(parameters(name).direct){
            assert.equal(trajectory(item),trajectory(data[parameters(name).preview].episodes[j]));
          }else if(name!=='original'){
            const base=prior.report.proposals[0];
            assert.deepEqual(initial?.charge,base?.charge);
            assert.equal(checksum(initial?.preview??null),checksum(base?.preview??null));
          }
          const {actions,report}=item;
          cell.won+=+won(item);
          cell.first+=+!!report.receipts[0]?.success;
          cell.gestures+=actions.length;
          cell.reset+=actions.filter(x=>x==='reset').length;
          cell.ms+=item.cycle.reduce((s,x)=>s+x,0);
          for(const k of ['expansions','edges','searches','limits'])cell.cost[k]+=report.cost[k];
          cell.cost.branches=Math.max(cell.cost.branches,report.cost.branches);
          if(trajectory(item)!==trajectory(prior)){
            cell.changed++;
            if(won(item)&&!won(prior))cell.better++;
            if(!won(item)&&won(prior))cell.worse++;
            let rank=0;
            while(rank<actions.length&&actions[rank]===prior.actions[rank])rank++;
            cell.firstMoves+=+(rank===0);
            if(won(item)!==won(prior))
              contrasts.push({key,side,name,rank:rank+1,after:actions[rank]??null,before:prior.actions[rank]??null,
                earned:won(item),first:!!report.receipts[0]?.success,secondary:test});
          }
        }
      }
    }
  }
  return {summary,exceptional,contrasts};
}
export function verify(file=target){
  const {records,verdict}=JSON.parse(gunzipSync(readFileSync(file)));
  assert.equal(checksum(verdict),checksum(summarize(records)));
  return verdict;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file=target,flag]=process.argv.slice(2);
  if(flag==='--write'){
    const records=await measure(),verdict=summarize(records);
    writeFileSync(file,gzipSync(JSON.stringify({records,verdict}),{level:8}),{flag:'wx'});
  }
  const {summary,exceptional}=verify(file);
  console.log('exceptions',exceptional.length);
  for(const [name,data]of Object.entries(summary))for(const t of [data.regular,data.twins])
    console.log(name,t.n,t.solved,t.first,t.gestures,t.reset,t.extra.length,t.loss.length,
      t.changed,t.compared.matched,t.compared.deviated??0,t.cost.limits,t.cost.expansions);
}
