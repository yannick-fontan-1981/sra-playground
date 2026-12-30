// Chronological diagnostic on the public trajectories of the initial 60.
// No failed test trace, game state or teacher action is available to the
// learner. The examiner knows the selected action only for evaluation.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {CreditedRelations,representatives} from '../../src/gsa/factors/credited-relations.mjs';
import {criteria,criterionLimits,matchCriteria} from '../../src/gsa/factors/effect-criteria.mjs';

const options={single:{literals:1},role:{axes:['role']},joint:{}};
const totals=()=>({warm:0,cut:0,indistinct:0,available:0,trials:0,rules:0,matched:0,
  early:0,quiet:0,complete:0,strict:0,wrong:0,readable:0,selected:0,unique:0,unopposed:0,
  first:0,firstWrong:0,firstOmitted:0,allied:0,possible:0,multiple:0,unavailable:0});
const add=(a,b)=>{for(const k in b)a[k]=(a[k]??0)+b[k]};
const pilot=()=>Object.fromEntries(Object.keys(options).map(k=>[k,totals()]));
const invoked=t=>t?.possible;
const distinct=hits=>new Set(hits.map(t=>t.command));

export function inspect(examples){
  const ledger=new CreditedRelations(),results=pilot(),events=[];
  let models,stage=0,start=0,ops=0,firsts=new Map(),alarm=new Set(),strong=new Set();
  const view=i=>examples[i]&&scan(examples[i].view);
  let s=view(0);
  for(const [i,event] of examples.entries()){
    if(!Number.isInteger(event.action)){
      ledger.restart();s=view(i+1);continue;
    }
    ops++;
    if(!models){
      models=Object.entries(options).map(([k,opts])=>[k,criteria(ledger.episodes,opts)]);
      for(const [name,model] of models){
        if(!stage)continue;
        const stats=results[name];
        stats.warm++;
        if(model.log.cut)stats.cut++;
        if(model.log.ambiguous)stats.indistinct++;
        if(model.rules.length&&!model.log.cut){
          stats.available++;stats.rules+=model.rules.length;
          stats.allied+=Number(model.rules.some(r=>new Set(r.map(f=>f.split('/')[0])).size>1));
        }
      }
    }
    const live=models.filter(([,model])=>model.rules.length&&!model.log.cut);
    const read=ledger.read(s);
    // Generate proposals before the examiner compares them with any act.
    const all=live.length?representatives(s,event.menu):[];
    const choices=new Map();
    if(all.length<=criterionLimits.representatives)
      for(const q of all)if(!choices.has(opKey(q)))choices.set(opKey(q),read(q));
    const forecasts=live.map(([name,model])=>{
      const hits=[];
      for(const [command,f] of choices)if(matchCriteria(model,f)?.unanimous)hits.push({command});
      return {name,model,hits:distinct(hits)};
    });
    const c={d:event.action,...event.point&&{p:[event.point.x,event.point.y]}};
    const key=opKey(c),desc=read(c);
    for(const {name,model,hits} of forecasts){
      const m=results[name],answer=matchCriteria(model,desc);
      m.trials++;
      if(!choices.size)m.unavailable++;
      if(hits.size)m.possible++;
      if(hits.size>1)m.multiple++;
      if(hits.size===1&&!firsts.has(name)){
        const same=hits.has(key);
        firsts.set(name,{at:i-start,issued:[...hits][0],same});
        if(!same)m.firstOmitted++;
        else if(event.credit)m.first++;
        else m.firstWrong++;
      }
      if(event.credit){
        if(invoked(answer))m.matched++;
        if(answer?.unanimous)m.strict++;
        if(!alarm.has(name)&&invoked(answer))m.quiet++;
        if(!strong.has(name)&&answer?.unanimous)m.complete++;
        if(choices.has(key))m.readable++;
        if(hits.has(key))m.selected++;
        if(hits.has(key)&&hits.size===1){m.unique++;if(!strong.has(name))m.unopposed++}
      }else{
        if(invoked(answer)){m.early++;alarm.add(name)}
        if(answer?.unanimous){m.wrong++;strong.add(name)}
      }
    }
    const next=view(i+1);
    ledger.advance(s,c,next,event.credit);
    if(event.credit){
      events.push({stage:++stage,actions:i+1-start,first:Object.fromEntries(firsts),
        criteria:models.map(([k,m])=>[k,m.log,m.rules])});
      models=undefined;start=i+1;alarm.clear();strong.clear();firsts.clear();
    }
    s=next;
  }
  return {results,ops,events};
}

export function diagnostic(root){
  const data=read('docs/unified/evidence/U573f-coverage.json.gz');
  const expected=read('docs/unified/distillation/active-hid.json').rows.filter(t=>t.cohort==='initial').map(t=>t.code);
  assert.equal(expected.length,60);
  assert.deepEqual(expected.sort(),data.members.map(t=>t.code).sort());
  const total=pilot(),members=[];
  let decisions=0,levels=0;
  for(const {code,hash,gestures,won} of data.members){
    const view=read(join(root,code+'.json.gz'));
    assert.equal(view.hash,hash);
    assert.equal(view.examples.length,gestures);
    assert.equal(view.digest,digest(view.examples));
    const {ops,events,results}=inspect(view.examples);
    assert.equal(events.length,won);
    for(const name in total)add(total[name],results[name]);
    decisions+=ops;levels+=won;
    members.push({code,source:view.digest,results,events});
  }
  return {scope:'Prequential description on admitted traces. Earlier actions are given. No autonomous score.',
    limits:criterionLimits,trajectory:data.trajectory,decisions,levels,total,members};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [root,file]=process.argv.slice(2),report=diagnostic(root);
  if(file)save(file,report);
  console.log(JSON.stringify(report.total));
}
