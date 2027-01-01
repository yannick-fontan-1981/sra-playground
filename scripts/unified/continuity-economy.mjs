// Exposed calibration only. Compare to the frozen paths of U803, with
// full replay after every change in computational strategy.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {gunzipSync,gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {target as base,correspondence,parameters} from './continuity-preview.mjs';
import {material} from './continuity-revision.mjs';
import {session,replay} from './continuity-session.mjs';
import {menus} from './continuity-draw.mjs';
import {checksum} from './continuity-seals.mjs';

export const target='docs/unified/evidence/U804-economy.json.gz';
export const options={
  entire:{},validated:{continueProof:true},early:{economy:true},
  paired:{continueProof:true,economy:true},literal:{continueProof:true,economy:true,direct:true}
};
const config=name=>({...parameters('defer'),...options[name]});

async function measure(){
  const records=[];
  for(const id of menus.keys()){
    const {problems,parent}=material(id),data={};
    const keys=Object.keys(options);
    for(const k of id%2?keys.reverse():keys)data[k]=await session(problems,parent,config(k));
    records.push(data);
  }
  return records;
}
function summarize(records){
  const baseline=JSON.parse(gunzipSync(readFileSync(base)));
  const result={};
  for(const k of Object.keys(options))result[k]={won:0,actions:0,searches:0,expansions:0,
    edges:0,terms:0,limits:0,unanimous:0,attainable:0,validated:0,
    measured:0,peers:0,ms:0,changes:[],signals:[],unfulfilled:[]};
  assert.equal(records.length,menus.length);
  for(const [id,entries]of records.entries()){
    const {problems,parent}=material(id);
    for(const [k,v]of Object.entries(entries)){
      const t=result[k];
      assert.deepEqual(v.options,config(k));
      assert.equal(v.load.loaded,parent.sha256);
      assert.equal(v.episodes.length,problems.length);
      for(const [i,attempt]of v.episodes.entries()){
        const old=baseline.records[id].defer.episodes[i];
        assert.equal(old.opening,attempt.opening);
        replay(problems[i],attempt);
        const {actions,report}=attempt;
        const {cost}=report;
        const stamp=id+'/'+problems[i].address+'/'+problems[i].side;
        if(checksum([actions,attempt.returns])!==checksum([old.actions,old.returns]))t.changes.push(stamp);
        if(checksum(report.receipts)!==checksum(old.report.receipts))t.signals.push(stamp);
        t.ms+=attempt.cycle.reduce((s,n)=>s+n,0);
        t.won+=+(report.stop==='credit');
        t.actions+=actions.length;
        for(const key of ['searches','expansions','edges','limits'])t[key]+=cost[key];
        t.terms+=cost.tests;
        const first=report.proposals[0];
        if(first?.preview?.shortcut)t[first.preview.shortcut]++;
        if(report.proposals[1]?.recourse?.validated)t.validated++;
        if(first?.preview?.options?.defer?.follow&&!report.receipts[0]?.success){
          t.measured++;
          if(correspondence(attempt,'defer')==='matched')t.peers++;
          else t.unfulfilled.push(stamp);
        }
      }
    }
  }
  return result;
}
export function verify(file=target){
  const d=JSON.parse(gunzipSync(readFileSync(file)));
  assert.deepEqual(summarize(d.records),d.summary);
  return d.summary;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file=target,mode]=process.argv.slice(2);
  if(mode==='--write'){
    const records=await measure(),summary=summarize(records);
    writeFileSync(file,gzipSync(JSON.stringify({records,summary}),{level:8}),{flag:'wx'});
  }
  for(const [k,v]of Object.entries(verify(file)))
    console.log(k,v.won,v.actions,v.expansions,v.edges,v.unanimous,v.attainable,
      v.validated,v.changes.length,v.signals.length,v.unfulfilled.length,v.limits,Math.round(v.ms));
}
