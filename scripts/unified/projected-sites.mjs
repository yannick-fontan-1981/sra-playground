// Keep navigation out of this comparison. Recognition has three gates:
// a chart, a simulator whose next observation can still be read, and
// a nominated set of destinations. All outcomes are scored afterwards.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {read,save,digest,evidence} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {collect,forGroup,recover,assessment} from './arrival-views.mjs';
import {goalStats} from '../../src/gsa/factors/moving-destinations.mjs';
const init=()=>({n:0,available:0,hit:0,unknown:0,other:0,choices:0,meanTime:0,single:0,recovered:0,broken:0});
export function diagnose(packet){
  const old=read(evidence+'U402a-views.json');
  assert.equal(packet.hash,digest(packet.rows));assert.equal(packet.hash,old.source);
  const rules={keep:{},fill:{movingGoals:true},challenge:{movingGoals:true,questionSites:true}};
  const results={},cases=[];
  for(const [name,flags]of Object.entries(rules)){
    const movingCounts=goalStats();
    const result=results[name]={prior:init(),gap:init(),movingCounts};
    for(const [i,{code,observation,reference}]of packet.rows.entries()){
      const roles=forGroup('U141-inferences',code).inferences.find(t=>t.op==='relative').roles;
      const movingPriors={receiving:forGroup('U396b-rules',code),destinations:forGroup('U397c-rules',code)};
      const {model,step}=recover(observation,roles,{...flags,movingCounts,movingPriors,inferVacancy:true});
      const status=assessment(model,reference,false);
      const before=old.rows[i];
      assert.equal(code,before.code);
      if(name==='keep')assert.equal(status,before.next);
      const section=before.initial==='target'?'prior':'gap';
      const stats=result[section];
      stats.n++;
      if(!model)stats.unknown++;
      else{
        stats.available++;stats.meanTime+=step;
        stats.choices+=model.sites.length;
        stats.single+=+(model.sites.length===1);
        stats[status==='target'?'hit':'other']++;
        if(model.frame.dock.origin==='movement'){
          assert.equal(model.frame.bodies.length,1);assert(model.sites.length<=3&&model.sites.length>0);
        }
      }
      stats.recovered+=+(before.next!=='target'&&status==='target');
      stats.broken+=+(before.next==='target'&&status!=='target');
      cases.push({name,code,section,step:step??null,status,locations:model?.sites.length??0});
    }
    for(const t of [result.gap,result.prior])t.meanTime/=Math.max(t.available,1);
  }
  return {scope:'Admitted controls only. The same historical prefix supplies motion. The regular initial reading is deliberately suppressed in all three arms. Target agreement after observing the first usable displacement is a location measure, not an executed plan or proof of credit.',
    source:packet.hash,results,cases};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const packet=process.argv[3]?read(process.argv[3]):collect(approved());
  const report=diagnose(packet);save(process.argv[2],report);
  for(const [name,{prior,gap}]of Object.entries(report.results))console.log(name,JSON.stringify({prior,gap}));
}
