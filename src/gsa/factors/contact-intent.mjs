// The object on the last extrapolated step is only a candidate recipient.
// Each landmark is described relative to its actor and the other choices.
// The local pigment channel can be discarded independently at test time.
import {period,key,at,unit,move,contains,taxicab} from './scene.mjs';
import {form,orient} from './orbits.mjs';
const minBy=(items,f)=>items.reduce((a,b)=>!a||f(b)<f(a)?b:a,undefined);
const amount=n=>n<=2?n:'many';
const compare=(a,b)=>a===b?'equal':a<b?'below':'above';
const list=x=>x.slice().sort((a,b)=>a-b).join('/');
export function silhouette(t){
  const members=new Set(t.mask.map(key));
  const read=(x,y)=>Number(members.has(key([x,y])));
  const k=period(t.a,t.b,read);
  const a=t.a/k,b=t.b/k;
  const tokens=Array.from({length:a*b},(_,i)=>read(i%a*k,Math.floor(i/a)*k));
  let stamp;
  for(let d=0;d<8;d++){
    const code=form(orient({a,b,tokens},d));
    if(!stamp||code<stamp)stamp=code;
  }
  return stamp;
}
const hint=(t,r)=>[compare(t.scale,r.scale),compare(t.area,r.area),
  t.color===r.color,t.shape===r.shape].join('/');
export function describe(s,r,scale,items){
  const t=minBy(items,x=>-x.area);
  const p=t.p;
  const neighbours=[...t.neighbors].map(i=>s.all[i]).filter(Boolean);
  const colors=new Set(items.map(x=>x.color));
  const fill=t.rectangular?'flat':t.encloses.length?'rim':'other';
  const centre=s.label(p);
  const relational=hint(t,r);
  const shape=silhouette(t);
  const repeat=[amount(t.copies),amount(t.count),t.repeats>t.copies].join('/');
  const ratio=scale.map(v=>Math.round(t.scale*4/v));
  const peers=neighbours.filter(o=>o.bounded&&o.scale<=Math.max(...scale));
  const neighbourhood=[t.margin===0,!!t.container?.bounded,amount(peers.length),
    peers.some(q=>q.color===r.color)].join('/');
  const portrait=items.map(silhouette).sort().join('+');
  const carrier=[amount(items.length),amount(colors.size),colors.has(r.color),
    centre===t,centre?.color===r.color].join('/');
  const visual=[shape,list(ratio),fill].join(':');
  return {shape,portrait,relational,repeat,neighbourhood,carrier,fill,visual,ink:String(t.color),
    grouping:portrait+':'+carrier,participant:relational+':'+fill,role:repeat+':'+fill};
}
export function sitesOnChart(s,r,units,floors){
  const sizes=Math.max(...units,r.scale),sites=new Map();
  if(!units.every(n=>Number.isInteger(n)&&n>0))return sites;
  for(const t of s.objects){
    if(t.signature===r.signature||t.scale>sizes*2||t.copies>24||
       contains(r.bbox,t.p)||floors.has(t.color)&&t.area>r.area)continue;
    const pos=t.p.map((u,i)=>r.p[i]+Math.round((u-r.p[i])/units[i])*units[i]);
    if(pos.some((x,i)=>x<0||x>=(i?s.h:s.w)))continue;
    const name=key(pos);
    if(name===key(r.p))continue;
    if(!contains(t.bbox,pos)&&taxicab(pos,t.p)>Math.max(1,Math.min(...units)*.5))continue;
    let site=sites.get(name);
    if(!site)sites.set(name,site={pos,name,items:[]});
    site.items.push(t);
  }
  for(const t of sites.values())t.terms=describe(s,r,units,t.items);
  return sites;
}
export const aspects=['shape','portrait','visual','grouping','participant','role','repeat',
  'neighbourhood','carrier','fill','relational','ink'];
const keyOf=(name,value)=>name+'|'+value;
function frequencies(sites){
  const freq=new Map();
  for(const t of sites.values())for(const name of aspects){
    const k=keyOf(name,t.terms[name]);
    freq.set(k,(freq.get(k)??0)+1);
  }
  return freq;
}
export function precedent(sites,at,operation){
  const example=sites.get(at),total=sites.size;
  if(!example||!total)return;
  const sample=frequencies(sites);
  const signals=aspects.map(name=>{
    const value=keyOf(name,example.terms[name]),n=sample.get(value);
    return {value,name,weight:Math.log((total+1)/(n+.5))};
  });
  return {operation,signals};
}
export function scoreSites(sites,history){
  const freq=frequencies(sites);
  const scores=new Map([...sites].map(([k,t])=>[k,{t,shape:0,colour:0,context:0,whole:0,
    roles:0,shared:0,direct:0,strong:0,recent:0,coverage:0}]));
  for(const [i,h]of history.entries()){
    for(const r of scores.values()){
      let visual=0,affordance=0,pigment=0,coincide=0;
      for(const {value,name,weight}of h.signals){
        if(value!==keyOf(name,r.t.terms[name]))continue;
        const cv=Math.log((sites.size+1)/(freq.get(value)+.5));
        const q=Math.sqrt(weight*cv);
        coincide++;
        if(name==='ink')pigment=q;
        else if(['shape','portrait','visual','grouping'].includes(name))visual=Math.max(visual,q);
        else affordance+=q;
        if(name==='shape')r.shape+=q;
        if(name==='grouping')r.whole+=q;
      }
      // Several descriptions of the same form are dependent. Only
      // the best match in that family supplies evidence for a role.
      const structural=visual+affordance/7;
      r.colour+=pigment;r.context+=affordance/7;r.roles+=structural;
      r.shared+=coincide;r.direct+=structural+pigment;
      r.strong+=Number(visual>0&&affordance>0);
      r.recent+=(structural+pigment)/(history.length-i);
      if(structural>0)r.coverage++;
    }
  }
  return scores;
}
// Extrapolate a terminal contact from the last *pre-credit* observation.
// A new screen, the level number and the environment never enter the vote.
export function recordContact(track,s,c){
  if(!move(c.d)||!track.body||track.observations<2)return;
  const step=track.steps();
  const expected=key(at(track.body.p,unit[c.d],step[unit[c.d][0]?0:1]));
  const sites=sitesOnChart(s,track.body,step,track.floors);
  const sample=precedent(sites,expected,'arrival');
  return {expected,sites,sample,step};
}
