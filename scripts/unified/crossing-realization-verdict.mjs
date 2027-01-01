import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {identify} from '../../src/gsa/factors/processes.mjs';
import {digest,read,save} from './harness.mjs';
import {outcomes} from './surface-attribution.mjs';
import {frozenBatch} from './open-batches.mjs';
import {history} from './capability-projects-verdict.mjs';
import {compositions} from './regional-projects-verdict.mjs';
import {crossings} from './crossing-projects-verdict.mjs';
import {asset as previous,evidence} from './material-projects-verdict.mjs';
import {names,policies} from './crossing-realization-projects.mjs';

export const source='13a3d586ebee7a8ac1f7cd96b1ae3b73220bd24f';
export const asset='docs/unified/evidence/U784b-native.json.gz';
export function results(batch){
  const r=outcomes(batch,{source,names,policies,previous,control:'prior'},
    {factors:['initial','compact','present','model']});
  r.transport={};
  for(const {arm,result}of batch.items){
    const options=policies[arm].surface;
    history(result,options);
    compositions(result,options);
    crossings(result,options);
    evidence(result,options);
    const rows=realizations(result,options);
    if(rows.length)(r.transport[arm]??={})[result.code]=rows;
  }
  return r;
}
const includes=(s,p)=>['agents','mirrors','crates','threats'].find(k=>s[k].includes(p));
function measure(result,i,plan){
  const rows={selected:0,observed:0,partial:0,restored:0,credit:false,unresolved:[]};
  const pending=new Set();
  for(const [k,leg]of plan.legs.entries()){
    const e=result.events[i+k];
    if(e?.proof.scope!==result.events[i].proof.scope||
      digest(e.proof.command??null)!==digest(plan.steps[k]))break;
    rows.selected++;
    if(e.review?.credit){rows.credit=true;break}
    const t=e.review?.reads.find(t=>t.relation==='mobility');
    if(!t?.actual||identify(t.actual)!==leg.after)break;
    let provisional=false;
    for(const q of t.obscured??[]){
      if(q.used){provisional=true;pending.add(q.site)}
      if(q.observation==='confirmed'&&pending.delete(q.site))rows.restored++;
    }
    if(provisional)rows.partial++;
    else rows.observed++;
  }
  rows.unresolved=[...pending];
  return rows;
}

export function realizations(result,options){
  const rows=[];
  let scope;
  const pending=new Map();
  for(const [i,e]of result.events.entries()){
    const p=e.proof,at=i+1,domain=p.scope;
    if(domain!==scope){pending.clear();scope=domain}
    const t=e.review?.reads.find(v=>v.relation==='mobility');
    if(t?.obscured){
      const f=e.applied.forecasts.find(v=>v.change==='pooled-contact');
      assert(options.covers&&f&&t.actual);
      const missing=t.obscured.filter(q=>q.used).map(q=>q.site);
      for(const q of t.obscured){
        const site=q.site;
        if(q.observation==='hidden'){
          assert(f.from.bridges.includes(site));
          assert.equal(q.holder,includes(t.actual,site));
          assert.equal(q.used,q.unanimous&&!options.noCarry);
          if(q.used){
            const sites=t.obscured.filter(t=>t.observation==='hidden').map(t=>t.site);
            const publicKey=z=>identify({...z,bridges:z.bridges.filter(t=>!sites.includes(t))});
            const live=f.ways.filter(w=>publicKey(w.state)===publicKey(t.actual));
            assert(live.length&&live.every(w=>w.state.bridges.includes(site)));
            assert(t.actual.bridges.includes(site)&&missing.length&&!t.discovery&&!t.supports);
            pending.set(site,at);
          }
        }else{
          assert(pending.has(site)&&pending.get(site)<at&&!includes(t.actual,site));
          assert.equal(q.observation,t.actual.bridges.includes(site)?'confirmed':'refuted');
          pending.delete(site);
        }
        rows.push({at,domain,...q});
      }
    }
    for(const a of p.attempts)if(a.transport){
      const {relation,jobs,phases,length}=a.transport;
      assert(options.transport&&a.demand.otherMechanism);
      assert(!options.fixedOptics||relation.steps===0);
      assert(relation.radius>0&&relation.to!==relation.from);
      assert(phases.length<=p.cost.spent.walks);
      const row={at,domain,relation,jobs,steps:0,expanded:0,transitions:0,paid:!!length,delivered:false};
      for(const [j,h]of phases.entries()){
        row.expanded+=h.expanded;row.transitions+=h.transitions;
        assert(['secure','position','realize'].includes(h.kind));
        if(!h.state){assert(!length&&j===phases.length-1);continue}
        assert(h.length>0);
        row.steps+=h.length;
        if(length&&!options.observeTransport&&p.project)
          assert.equal(p.project.legs[row.steps-1].after,identify(h.state));
      }
      assert(row.expanded<=a.expanded&&row.transitions<=a.transitions);
      if(length){
        assert.equal(length,row.steps);
        assert(a.demand.ends.every(t=>phases.at(-1).state.agents.includes(t)));
        if(!options.observeTransport&&p.project){
          assert.equal(length,p.project.legs.length);
          assert.equal(p.project.legs.at(-1).after,identify(p.project.ending));
          row.delivered=true;
          row.result=measure(result,i,p.project);
        }
      }
      rows.push(row);
    }
  }
  return rows;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(data);
  if(root)save(out,{...data,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [a,{all:t}]of Object.entries(report.data))
    console.log(a,t.complete,t.won,t.steps,t.maxBranches,t.spent.edges,Object.keys(report.differences[a]));
  console.log(report.joint,report.total,report.audit.filter(x=>!x.direct||!x.stable).map(x=>x.code));
}
