// Test the lifetime of a prediction. A key contains only distinctions
// available from the earlier command and the next public scene.
// Consume the first matching measurement and retain no target outcome.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest,save,matchSet} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {ContextLenses,lensPrior} from '../../src/gsa/factors/context-lenses.mjs';
import {askContext,questionCounts} from '../../src/gsa/factors/context-question.mjs';
import {reviseAlternatives} from '../../src/gsa/factors/context-revision.mjs';
import {ConditionedForecasts,conditioned} from '../../src/gsa/factors/conditioned-forecasts.mjs';
import {matchFields} from '../../src/gsa/factors/context-registration.mjs';
const scopes={
  any:[],episode:['episode'],gesture:['gesture'],visible:['visible'],inside:['inside'],
  sameGesture:['gesture','episode'],sameLocation:['object','episode'],
  recipient:['form','relative'],contact:['relative','movement'],mechanism:['relative','effectors'],
  vicinity:['shape','texture','relative'],relativeForm:['shape','relative'],
  environment:['shape','relative','structure'],relation:['shape','linked'],
  commandAndImage:['gesture','inside'],fullReturn:['gesture','visible'],
  ...Object.fromEntries(matchFields.map(k=>[k,[k]]))
};
export function labels(frame,at,index){
  const {visible,inside,episode}=frame;
  const {gesture,tests}=frame.menu[at];
  return {visible,inside,episode,gesture,...Object.fromEntries(matchFields.map((k,i)=>[k,tests[index][i]]))};
}
const options=['before','after','old','live','pooled','blend','partial'];
export const scores=()=>({measures:0,closer:0,worse:0,changed:0,distance:0,
  ...Object.fromEntries(options.map(k=>[k,0]))});
export function count(c,pred,live,truth,interval){
  assert.equal(typeof truth,'boolean');
  c.measures++;c.distance+=interval;
  const {before,after,old}=pred;
  const blend=(live+after)/2,partial=(3*live+after)/4;
  const values={before,after,old,live,pooled:pred.limited,blend,partial};
  for(const k of options){
    const v=values[k];
    assert(v>=0&&v<=1);c[k]+=(+truth-v)**2;
  }
  const d=Math.abs(+truth-after)-Math.abs(+truth-live);
  if(d>1e-8)c.worse++;
  if(d< -1e-8)c.closer++;
  if((live>.5)!==(after>.5))c.changed++;
}
export function audit(events,registration,bank,additional=false){
  assert.equal(events.proof,digest(events.data));
  matchSet(events.data,successes);matchSet(registration.data,successes);
  assert.equal(registration.source,events.proof);assert.equal(registration.hash,digest(registration.data));
  assert.deepEqual(registration.fields,matchFields);
  const models=bank.folds.map(f=>{
    assert.equal(f.hash,digest(f.models));assert(f.test.every(c=>!f.donors.includes(c)));
    return lensPrior(f.models);
  });
  const counters=questionCounts(),views={},games=[];
  let saved=0;
  for(const record of events.data){
    const {code}=record;
    const parts=bank.folds.flatMap((t,i)=>t.test.includes(code)?[i]:[]);
    assert.equal(parts.length,1);
    const ledger=new ContextLenses(models[parts[0]]),local={};
    const tape=registration.data.find(t=>t.code===code);
    assert.equal(tape.rows.length,record.rows.length);
    const memory=new ConditionedForecasts(scopes);
    const details=(k,z,now,truth,stamp,index)=>{
      const names=[k];
      if(k==='any'||k==='sameGesture'||k==='commandAndImage'||k==='episode'){
        if(stamp.undo!==z.undo||stamp.reset!==z.reset)names.push(k+'/afterReturn');
        if(index===z.at+1)names.push(k+'/next');
        if(z.episode!==stamp.episode)names.push(k+'/later');
      }
      for(const name of names){
        count(views[name]??=scores(),z,now,truth,index-z.at);
        count(local[name]??=scores(),z,now,truth,index-z.at);
      }
    };
    for(const [i,row]of record.rows.entries()){
      const stamp=tape.rows[i];
      const menu=row.menu.map(t=>({claims:t.map(([path,linked])=>({path,other:linked?[true]:[]}))}));
      const question=askContext(ledger,menu,counters,Infinity,1,true);
      const {episode,undo,reset}=stamp;
      for(const [j,{path}]of menu[0].claims.entries())for(const [channel,y]of Object.entries(row.after[j])){
        if(typeof y!=='boolean'||!memory.waiting.size)continue;
        const signals=labels(stamp,0,j);
        const matching=memory.matches(path,channel,signals,true);
        if(!matching.size)continue;
        const now=ledger.expect(path,channel)?.probability??.5;
        const connected=!!menu[0].claims[j].other.length;
        for(const [k,old]of matching){
          details(k,old,now,y,stamp,i);
          if(!additional)continue;
          if(['effectors','texture','object','relation'].includes(k)){
            details(k+(connected?'/linked':'/alone'),old,now,y,stamp,i);
            details(k+'/'+channel,old,now,y,stamp,i);
            details(k+(old.absent?'/uncertain':'/covered'),old,now,y,stamp,i);
            details(k+(old.episode===episode?'/sameEpisode':'/differentEpisode'),old,now,y,stamp,i);
          }
        }
        if(additional){
          const forecast=conditioned(now,matching,connected);
          if(forecast){
            const note={old:now,before:now,after:forecast.expected,limited:forecast.combined,
              at:forecast.at};
            details('agreement',note,now,y,stamp,i);
            details('agreement/'+channel,note,now,y,stamp,i);
          }
        }
      }
      const a=question?.group.find(t=>t.at===0);
      const reply=a&&reviseAlternatives(question,0,row.after[a.index]?.[question.channel]);
      for(const z of reply?.predictions??[]){
        if(z.before===z.after)continue;
        saved++;
        const {path,channel}=z;
        const old=ledger.expect(path,channel)?.probability??.5;
        const prediction={...z,old,episode,undo,reset,at:i};
        memory.remember(path,channel,labels(stamp,z.at,z.index),prediction);
      }
      ledger.observe(menu[0].claims.map(({path},j)=>({path,values:row.after[j]})));
    }
    games.push({code,local});
  }
  for(const [k,t]of Object.entries(views)){
    const rows=games.map(g=>g.local[k]).filter(Boolean);
    t.sources=rows.length;
    t.favorable=rows.filter(r=>r.after<r.live-1e-8).length;
    t.adverse=rows.filter(r=>r.after>r.live+1e-8).length;
  }
  return {scope:'Chronological predictions. After the chosen action, store a conditional forecast about its alternatives. Measure that forecast against the next selected gesture that identifies the outcome in a matching context. The live reader has seen all intervening gestures. Scope conditions overlap. No future alternatives are used.',
    source:events.proof,registration:registration.hash,saved,counters,scopes,views,games};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const results=audit(read(process.argv[2]),read(process.argv[3]),read(process.argv[4]),process.argv.includes('--split'));
  save(process.argv[5],results);console.log('saved',results.saved);
  for(const [k,t]of Object.entries(results.views))
    console.log(k,t.measures,t.sources,t.favorable,t.adverse,...options.map(x=>+(t[x]/t.measures).toFixed(4)));
}
