// Observe X-A-Y. Try A again from Y even when the demonstration
// turns elsewhere. The student may use X, A, Y and earlier observations.
// The next command and both responses supply labels only.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {subjects,attributes,outlook,inspectEffect,validate} from '../../src/gsa/factors/recurrence.mjs';
import {experiment} from './relation-experiment.mjs';
import {decode} from './distill-records.mjs';

const control=['point','direction','otherMode','again','turn'];
const restricted=['response','preserved'];
const clock=control.reduce((x,name)=>x|(1<<attributes.indexOf(name)),0);
export function observe(source,rows){
  const {events}=source,proof=[],counts={};
  const cases=Object.fromEntries(subjects.concat('chronology').map(k=>[k,{yes:[],no:[]}]));
  const passive=Object.fromEntries(restricted.map(k=>[k,{yes:[],no:[]}]));
  const count=k=>counts[k]=(counts[k]??0)+1;
  const mark=(label,mask,truth)=>{
    if(typeof truth==='boolean')cases[label][truth?'yes':'no'].push(mask);
  };
  const read=e=>scan(decode(e.frame,e.w));
  let last,index,scene;
  for(const r of rows){
    const i=r.index,a=events[i-1],b=events[i];
    assert(a&&!a.credit&&b.menu.includes(a.d));
    const linked=index===i-1;
    const before=linked?scene:read(a);
    scene=read(b);
    const h=outlook(before,scene,{d:a.d,p:a.xy},b.menu,linked?last:undefined);
    const {mask}=h;
    const preferred=r.same;
    // A different command with the same public outcome or another win
    // is not evidence against continuation. Keep its measured physics.
    const equivalent=!preferred&&r.after===b.ref;
    const comparable=preferred||(!equivalent&&!r.credit);
    if(comparable){
      mark('preferred',mask,preferred);
      mark('chronology',mask&clock,preferred);
    }else count(equivalent?'equivalent':'alternativeWin');
    const trial={index:i,mask,preferred,comparable,equivalent};
    const arm=preferred?'observed':'alternative';
    count(arm);
    if(r.credit)count(arm+'Credit');
    else{
      const {response,preserved}=inspectEffect(h,scene,scan(decode(r.frame,b.w)));
      Object.assign(trial,{response,preserved});
      if(preferred)for(const k of restricted)if(trial[k]!=null)passive[k][trial[k]?'yes':'no'].push(mask);
      mark('response',mask,response);
      mark('preserved',mask,preserved);
      count(arm+(response?'Changed':'Idle'));
      if(preserved!=null)count(arm+(preserved?'SameLaw':'NewLaw'));
      if(r.status==='stopped')count(arm+'Stopped');
    }
    proof.push(trial);
    last=h;index=i;
  }
  const pack=sets=>Object.fromEntries(Object.entries(sets).map(([k,v])=>[k,
    v.yes.length||v.no.length?[v]:[]]));
  return {counts,examples:proof,results:pack(cases),passive:pack(passive)};
}
export const {run,fit,select:recurrenceFor}=experiment({topic:'recurrence',file:'U81-recurrence',
  skills:subjects,vocabulary:attributes,observe,validate,target:'preferred',mode:'repeat',restricted});
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)run(...process.argv.slice(2));
