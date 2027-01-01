// A public contrast is weaker than a recognized world. Keep a small domain
// of locations, without directions, preferred commands, goals or role labels.
import {generation} from './generation.mjs';

const size=8;
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
export const contains=(box,p)=>box[0]<=p[0]&&box[1]<=p[1]&&box[2]>=p[0]&&box[3]>=p[1];
function inside(t,s){
  return t.margin>0&&t.scale<=4*Math.min(t.a,t.b)&&t.area>1&&
    t.x+t.a>=s.w/8&&t.y+t.b>=s.h/8&&t.x<=7*s.w/8&&t.y<=7*s.h/8;
}
function compare(a,b){
  return b.value-a.value||a.p[1]-b.p[1]||a.p[0]-b.p[0]||a.id-b.id;
}
function score(t,s,probe){
  // Preference for a change which could distinguish two later uses,
  // e.g. an exception among equivalents, or a unique trackable mark.
  const reference=t.comparable>1,exception=t.copies===1;
  return Number(inside(t,s))*8+
    (probe?Number(reference)*4+Number(t.copies>1)*2:Number(exception)*4+Number(t.count<=2)*2)+
    Number(t.a===t.b)+Number(t.area>=4);
}
function anchors(s,history,cost,options){
  const g=generation(cost,'observed-contrasts'),available=[];
  const last=history?.point;
  const selected=history?.mode==='compare-peer';
  const track=history?.mode==='check-axis';
  const peer=history?.extent;
  const inspected=s.objects;
  const insert=t=>{
    let j=0;
    while(j<available.length){
      if(!g.spend('comparisons'))return false;
      if(compare(t,available[j])<0)break;
      j++;
    }
    if(available.length===size){
      g.cut(available.at(-1).value===t.value?'tied-sites':'site-frontier');
      if(j===size)return true;
      available.pop();
    }
    available.splice(j,0,t);
    g.held(available.length);
    return true;
  };
  if(g.spend('inspected',inspected.length)){
    for(const t of inspected){
      if(last&&contains(t.bbox,last)&&history.click){g.stats.rejected++;continue}
      const match=peer&&t.a===peer[0]&&t.b===peer[1];
      const seen=track&&history.at&&same(t.p,history.at);
      const value=score(t,s,options.touch)+
        (selected?Number(match)*32:track?Number(seen)*32:history?.click?Number(!match)*32:0);
      if(!insert({value,p:t.point,id:t.i}))break;
    }
  }
  const sites=[];
  for(const a of available){
    if(!g.spend('constraints',1))break;
    const t=s.all[a.id];
    sites.push({at:t.point,center:t.p,box:t.bbox,area:t.area,extent:[t.a,t.b],
      unique:t.copies===1,equals:t.comparable,peers:t.copies,prominence:a.value});
  }
  g.held(sites.length+available.length);
  g.stats.frontier=sites.length;
  return {sites,generated:g.stats};
}

export function readSites(x,s,menu,cost){
  const history=x.history??null;
  const touch=menu.includes(6)&&(!menu.some(d=>d>=1&&d<=4)||history?.mode==='other-effect');
  const {sites,generated}=anchors(s,history,cost,{touch});
  x.generated=generated;
  x.report={relation:'response',width:s.w,height:s.h,sites,
    observed:history?.outcome??null,previous:history?.point??null,
    vector:history?.axis??null,location:history?.at??null,extent:history?.extent??null,
    question:history?.mode??'find-response',partial:generated.cuts.length>0};
}

export function admit(state,input,cost,options){
  if(state.queried)return;
  state.queried=true;
  if(state.available.size)return;
  if(!input.menu.some(t=>t>=1&&t<=6)||!cost.budget.probes||!cost.budget.investigations)return;
  const x={options};
  readSites(x,state.scene,input.menu,cost);
  state.contrasts=x.generated;
  if(x.report.sites.length)state.available.set('response',x);
  else state.missing.response=x.generated.cuts.length?'bounded-contrast':'no-local-contrast';
}
