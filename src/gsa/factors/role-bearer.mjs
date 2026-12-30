// A role can keep its shape when another object takes it over.
// The earlier support fixes the vocabulary of shapes. Bind the
// current bearer before projection, then require the actual pigments
// of that bearer to travel. A second binding on the reply would make
// the test circular.
import {repeatedParts,unique,emblems} from './marks.mjs';
import {tiles} from './tiling.mjs';
import {key,move,at,unit,vector} from './scene.mjs';

const form=tag=>tag.slice(tag.indexOf('/')+1);
const withTags=(t,allow)=>t.fragments.filter(f=>allow(f)).map(f=>f.tag);
const exactlyOne=group=>group.length===1?group[0]:undefined;
export function landmarks(view,detector){
  const {d,phase,tracked:{tag}}=view;
  const tags=new Set([tag,...repeatedParts(detector.fragments)]);
  const forms=new Set([...tags].map(form));
  return {d,phase:phase.slice(),tag,tags,forms};
}
export function roleMap(s,marks){
  const m=tiles(s,marks.d,marks.phase);
  return m&&emblems(m);
}
function fix(m,actor,pieces,method){
  if(!actor)return;
  const labels=withTags(actor,pieces).filter(k=>unique(m,k)===actor);
  if(!labels.length)return;
  return {p:actor.p.slice(),labels,method};
}
export function bearer(m,marks,mode='shape'){
  if(!m)return;
  if(mode==='primary')return fix(m,unique(m,marks.tag),f=>f.tag===marks.tag,'exact');
  const interlocked=m.cells.filter(t=>t.fragments.some(f=>marks.tags.has(f.tag)&&unique(m,f.tag)===t));
  if(interlocked.length>1)return;
  if(interlocked.length)return fix(m,interlocked[0],f=>marks.tags.has(f.tag),'parts');
  if(mode==='parts')return;
  if(mode!=='shape')throw Error('Unknown bearer mode');
  // A single shape can also belong to an unrelated stationary mark.
  // Require a unique best overlap of the witnessed family and refuse
  // ties even when a tied contender is on the anticipated path.
  let best=[],score=0;
  for(const t of m.cells){
    const agreement=t.fragments.filter(f=>marks.forms.has(f.form));
    const n=new Set(agreement.map(f=>f.form)).size;
    if(n>score){best=[t];score=n}
    else if(n===score&&n)best.push(t);
  }
  return fix(m,exactlyOne(best),f=>marks.forms.has(f.form),'shape');
}
export function displacementTrial(m,marks,d,mode='shape',previous){
  if(!move(d))return;
  const w=mode==='coherent'||mode==='continuous'?coherentBearer(m,marks,mode==='continuous'?previous:undefined):
    bearer(m,marks,mode);
  if(!w)return;
  return {...w,d,to:at(w.p,unit[d])};
}
export function readDisplacement(trial,after){
  if(!trial||!after)return;
  const sightings=new Set(trial.labels.map(k=>unique(after,k)).filter(Boolean));
  if(sightings.size!==1)return;
  const [t]=sightings;
  return {p:t.p.slice(),delta:vector(trial.p,t.p),
    step:key(t.p)===key(trial.to),still:key(t.p)===key(trial.p)};
}

// Match the role as a set of parts. A larger set at one position
// prevails over a conflicting isolated pigment only if it covers all
// the shapes found at the other positions. Incomparable assignments
// stay open. A compound shape is checked before any response is read.
export function coherentBearer(m,marks,previous){
  if(!m)return;
  let frontier=[];
  const includes=(a,b)=>[...b].every(k=>a.has(k));
  for(const t of m.cells){
    const labels=t.fragments.filter(f=>marks.forms.has(f.form));
    if(!labels.length)continue;
    const forms=new Set(labels.map(f=>f.form));
    if(frontier.some(x=>x.forms.size>forms.size&&includes(x.forms,forms)))continue;
    frontier=frontier.filter(x=>!(forms.size>x.forms.size&&includes(forms,x.forms)));
    frontier.push({t,forms});
  }
  let position=exactlyOne(frontier);
  if(position?.forms.size>=2)
    return fix(m,position.t,f=>marks.forms.has(f.form),'compound');
  if(previous){
    const here=frontier.find(x=>key(x.t.p)===key(previous));
    if(here){
      const known=fix(m,here.t,f=>marks.forms.has(f.form),'continued');
      if(known)return known;
    }
  }
  return bearer(m,marks,'parts');
}
