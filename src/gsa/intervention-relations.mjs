// Describe the *relation* between a possible intervention and the object
// it might act on. A predicted overlap is a question about access, never
// an assertion that a given colour or a specific mark is impassable.
import { properties } from './experience.mjs';

const integer=Number.isSafeInteger;
const bit=b=>Number(!!b);
function projected(rows,box,[dx,dy]){
  if(![dx,dy,...box].every(integer)||(!dx&&!dy))return;
  const [l,t,r,b]=box;
  const w=rows[0].length,h=rows.length;
  const scene=new Map(),entering=new Map(),leaving=new Map();
  const add=(map,key)=>map.set(key,(map.get(key)??0)+1);
  const inside=(x,y)=>x>=l&&y>=t&&x<=r&&y<=b;
  let outside=0;
  for(let y=t-1;y<=b+1;y++)for(let x=l-1;x<=r+1;x++){
    if(x<0||x>=w||y<0||y>=h)continue;
    if(!inside(x,y)){
      if(!inside(x-dx,y-dy))add(scene,rows[y][x]);
      continue;
    }
    if(!inside(x-dx,y-dy))add(leaving,rows[y][x]);
    const i=x+dx,j=y+dy;
    if(inside(i,j))continue;
    if(i<0||i>=w||j<0||j>=h)outside++;
    else add(entering,rows[j][i]);
  }
  const ranks=[...scene].sort((a,b)=>b[1]-a[1]);
  const ground=ranks.length&&ranks[0][1]!==ranks[1]?.[1]?ranks[0][0]:undefined;
  const detail={outside:bit(outside)};
  // A boundary is not a sample of a different terrain.
  if(!outside&&entering.size){
    detail.mixed=bit(entering.size>1);
    detail.repeated=bit([...entering.keys()].some(i=>leaving.has(i)));
    if(ground!==undefined){
      detail.distinct=bit([...entering.keys()].some(i=>i!==ground));
      detail.foreign=bit(!entering.has(ground));
    }
  }
  return detail;
}

export function intervention(view,{frame,left,command,laws}){
  const signature=view.analogy?.signature;
  const features={},links=[];
  if(command.startsWith('ACTION6:')){
    // Measurements of a pointed object, excluding the global setting.
    if(signature?.kind==='point')
      for(const [i,v]of signature.vector.entries())if(i>=6&&properties[i]){
        if(!integer(v))throw Error('Invalid contact measurement');
        features['contact/'+properties[i]]=v;
      }
    return {features,links};
  }
  if(!/^ACTION[1-4]$/.test(command))return {features,links};
  const candidates=laws.filter(t=>t.command===command&&left.has(t.track));
  const actor=candidates.filter(t=>t.track===view.actor);
  // Even the chosen actor may have more than one live displacement.
  const focus=actor.length?actor:candidates;
  const hypotheses=[];
  for(const t of focus){
    const a=projected(frame,left.get(t.track),t.vector);
    if(!a)continue;
    hypotheses.push(a);
    links.push({claim:t.claim,proof:t.proof});
  }
  if(!hypotheses.length)return {features,links};
  // A missing estimate and an ambiguous actor are not negative evidence.
  for(const name of Object.keys(hypotheses[0])){
    if(hypotheses.every(t=>t[name]===hypotheses[0][name]))
      features['ahead/'+name]=hypotheses[0][name];
  }
  return {features,links};
}

// Include contested displacements as conditional possibilities. Never take
// a movement from the response that the current trial will have to predict.
export function priorLaws(k,scope,command){
  const laws=[];
  if(!/^ACTION[1-4]$/.test(command))return laws;
  for(const claim of k.find('moves-by',scope)){
    const {subject,object,when}=k.beliefs.claims.get(claim);
    if('ACTION'+when.input!==command)continue;
    const p=k.beliefs.byClaim.get(claim)?.find(t=>!k.beliefs.suspended.has(t.id)&&
      t.source.kind==='displacement'&&!t.premises.length);
    if(p)laws.push({track:subject,command,claim,proof:p.id,vector:object});
  }
  return laws;
}
