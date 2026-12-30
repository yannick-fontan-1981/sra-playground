// A donor is a hypothesis over successive situations. Its two menus
// can be matched separately, but only its own forecast is checked.
import {possibleTests} from './possible-tests.mjs';
import {describeMenu,describeChange} from './consequence-questions.mjs';
import {sameCommand} from './scene.mjs';
import {repertoire,answer,capable} from './transfer-questions.mjs';
import {evaluateReadings} from './unexpected-reading.mjs';
import {separateAt} from './revise-purpose.mjs';

export function paidObservation(before,c,after,menu,now){
  const tests=possibleTests(before,menu),key=tests.findIndex(t=>sameCommand(t,c));
  if(key===-1)tests.push(c);
  return {survey:describeMenu(before,tests),index:key<0?tests.length-1:key,
    measured:describeChange(before,c,after,{before:menu,after:now})};
}
export function memories(worlds){
  const lookups=worlds.map(w=>repertoire([w]));
  return (prior,current,limit=24)=>{
    const joint=[];
    for(const find of lookups){
      const a=find(prior.survey)[0],b=find(current)[0];
      if(a&&b)joint.push({score:b.score,first:a.effects[prior.index].facts,others:b.effects});
    }
    return joint.sort((a,b)=>b.score-a.score).slice(0,limit);
  };
}
export function testimony(analogs,measured,shift=0){
  const forecasts=analogs.map((_,i)=>answer(analogs[(i+shift)%analogs.length].first));
  const seen=answer(measured),options=analogs.map(t=>t.others.map(r=>r.facts));
  const keys=[...new Set(options.flat(2))].sort();
  return keys.map(need=>{
    const masks=options.map(t=>capable(t,need));
    const separate=separateAt({need,masks},forecasts,seen);
    return {need,...separate};
  });
}
export function expectedChanges(analogs,measured,detailed=true){
  if(!analogs.length)return;
  const forecasts=analogs.map(t=>answer(t.first)),seen=answer(measured);
  const values=evaluateReadings(forecasts,seen,{left:'visible change',mode:'single'});
  const exact=values.filter(t=>t.fits),agreed=values.filter(t=>t.agrees);
  const permitted=exact.length?exact:agreed.length?agreed:values;
  const min=Math.min(...permitted.map(t=>t.distance));
  const nearest=permitted.filter(t=>t.distance===min);
  const sets={before:values,permission:permitted,similar:nearest};
  const n=analogs[0].others.length;
  const ranks=Array.from({length:n},(_,i)=>{
    const r={};
    for(const [k,rows]of Object.entries(sets)){
      for(const f of ['active','pixels','pigments','count']){
        let a=0;
        for(const t of rows)a+=analogs[t.i].others[i][f];
        r[k+'/'+f]=a/rows.length;
      }
    }
    if(detailed)r.revised=0;
    return r;
  });
  if(!detailed)return {unknown:!exact.length,ranks};
  const keys=[...new Set(analogs.flatMap(t=>t.others.flatMap(u=>u.facts)))];
  for(const need of keys){
    if(need==='credit'||need==='terminal')continue;
    const test=evaluateReadings(forecasts,seen,{left:need,mode:'single'});
    const same=test.filter(t=>t.agrees);
    const kept=exact.length?exact:same.length?same:test;
    for(const {i}of kept)for(const [j,z]of analogs[i].others.entries()){
      if(z.facts.includes(need))ranks[j].revised+=1/kept.length;
    }
  }
  return {unknown:!exact.length,ranks};
}
