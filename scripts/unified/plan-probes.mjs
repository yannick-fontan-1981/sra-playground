// Pre-register challenges before any alternative intervention is run.
// Plans are local and chronological. Public action availability is an
// independent receipt. No choice can depend on a sibling response.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {checked} from './campaign.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {observedLaws} from './movement-audit.mjs';
import {snapshots} from './world-replay.mjs';
import {EffectInquiry} from '../../src/gsa/conditional-effect.mjs';
import {proposeExperiments,projectContexts} from '../../src/gsa/alternative-probes.mjs';

export const limits={contrast:8,agreement:2};
export function localMenu(available,reference){
  const map=reference?.directions??[1,2,3,4];
  assert.deepEqual(map.slice().sort(),[1,2,3,4]);
  return map.flatMap((action,i)=>available.includes(action)?[['ACTION'+(i+1),action]]:[]);
}

export function sample(options,shape,plans,seen,budget=limits){
  const fresh=options.filter(t=>!seen.has(shape+'/'+t.command));
  if(!fresh.length)return;
  const kind=fresh[0].interest.entropy>0?'contrast':'agreement';
  if(plans.filter(t=>t.kind===kind).length>=budget[kind])return;
  for(const t of fresh)seen.add(shape+'/'+t.command);
  return {kind,options:fresh};
}

export function register(row,r,frames,inputs,sheet){
  const questions=[0,1,2,3].map(()=>new EffectInquiry());
  const trials=new Map(sheet.map(t=>[t.basis.at,t]));
  const known=new Map(),planned=[],seen=new Set();
  let previous='opening';
  const ds=r.unified.decisions;
  assert.equal(inputs.length,ds.length);
  const delivered=[];
  for(const t of observedLaws(r,snapshots(frames,r))){
    const {at,actor,left,frame,command:chosen,before:source}=t;
    const shape=source.split(':frame:').at(-1);
    const d=ds[at-1],step=row.steps[at-1];
    const menu=new Map(localMenu(inputs[at-1],d.reference));
    if(/^ACTION[1-4]$/.test(chosen))assert.equal(menu.get(chosen),step.action);
    // The chosen command identifies the action to exclude, not a
    // recommendation. No outcomes or current program enter this query.
    if(questions.some(q=>q.sequence>0)&&known.size){
      const options=proposeExperiments(questions,{at,actor,left,frame,source,shape,previous,
        allowed:[...menu.keys()],chosen},[...known.values()]);
      const selected=sample(options,shape,planned,seen);
      if(selected){
        const {kind,options}=selected;
        planned.push({at,kind,source,chosen,level:step.level,
          prefix:at===1?row.opening:row.steps[at-2].after,
          options:options.map(t=>({...t,physical:menu.get(t.command)}))});
      }
    }
    seen.add(shape+'/'+chosen);
    const observation=trials.get(at);
    if(observation){
      const p=observation.basis;
      assert.equal(p.frame,shape);
      assert.equal(p.law[0],t.target.claim);
      const features=projectContexts(frame,left,t.target);
      assert.deepEqual(features,p.facts);
      const tests=questions.map((q,i)=>q.propose({at,frame:shape,claim:p.claim,coherence:p.coherence,
        schema:p.schema,track:p.track,law:p.law,facts:features[i]}));
      // The factual return is delivered only after all alternatives and
      // actual predictions for this step have been fixed.
      assert.equal(t.measurement?.match,observation.return?.match);
      const proof=questions.map(q=>q.record(observation.return));
      delivered.push({at,tests,proof});
    }
    for(const {claim,proof,match,law,source:s}of t.results.values()){
      if(!known.has(claim)){
        assert(match);
        known.set(claim,{claim,at,proof,scope:law.scope,track:law.subject,origin:s.before,
          vector:law.object,command:chosen,tally:[0,0]});
      }
      const m=known.get(claim);
      m.last=match;
      m.tally[Number(!match)]++;
    }
    if(t.credit){known.clear();previous='opening'}
    else previous=step.changed?'change':'still';
  }
  assert.equal(delivered.length,sheet.length);
  return {code:row.code,hash:row.hash,receipt:row.receipt,planned,learning:digest(delivered)};
}

export function schedule(id,root){
  const report=checked(id+'-native');
  const sheet=read(evidence+id+'-condition-trials.json.gz'),menus=read(evidence+id+'-inputs.json.gz');
  const packets=read(evidence+id+'-learning-receipts.json.gz');
  const interventions=read(evidence+id+'-interventions.json');
  assert.equal(interventions.receipts,digest(packets));
  assert.equal(menus.games.length,report.rows.length);
  assert.equal(sheet.games.length,report.rows.length);
  const games=report.rows.map((row,i)=>{
    const m=menus.games[i],p=packets[i],t=sheet.games[i];
    assert.deepEqual([row.code,row.code,row.hash,row.opening,row.receipt],[m.code,t.code,m.hash,m.opening,p.sha256]);
    assert.equal(digest(p.receipt),row.receipt);
    if(!t.observations.length)return {code:row.code,hash:row.hash,receipt:row.receipt,planned:[],learning:digest([])};
    const tape=read(root+'/'+row.code+'.json.gz');
    assert.equal(tape.expected,row.receipt);
    assert.equal(digest(tape.frames),interventions.details[i].frames);
    const proposal=register(row,p.receipt,tape.frames,m.inputs,t.observations);
    if(proposal.planned.length)console.log(row.code,proposal.planned.length);
    return proposal;
  });
  return {id,limits,inputs:digest(menus),trials:digest(sheet),games};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [id,root,op]=process.argv.slice(2);
  const data=schedule(id,root),target=evidence+id+'-probes.json.gz';
  if(op==='--write')save(target,data);
  assert.deepEqual(read(target),data);
  const all=data.games.flatMap(t=>t.planned);
  console.log('games',data.games.filter(t=>t.planned.length).length,
    'cases',all.length,'contrasts',all.filter(t=>t.kind==='contrast').length,
    'probes',all.flatMap(t=>t.options).length,digest(data));
}
