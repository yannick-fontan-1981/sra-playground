// Bind a visual census to a proposed occupancy *before* the experiment.
// The future frame can disprove the binding but cannot select the sensor.
// Do not interpret a vacancy token itself as a transported resource.
import {encoded,only,distinct} from './collections.mjs';
import {by,contains,key} from './scene.mjs';
import {parcels} from './populations.mjs';
import {conservation,structure,layers} from './observed-flow.mjs';
import {multiset,covers} from './material-flow.mjs';

function centred(scene,sites){
  // A group enclosure and an individual mark may have the same centre.
  // Exclude a component whose extent contains another declared address.
  const local=t=>!sites.some(p=>key(p)!==key(t.p)&&contains(t.bbox,p));
  return layers(scene,sites,undefined,local)?.map(t=>encoded(t.sort()));
}
function aligned(scene,sites,d){
  const set=layers(scene,sites,t=>t);
  if(!set||!set.every(t=>t.length===1))return;
  return by(parcels(scene,set.flat(),d),t=>encoded([t.thickness,t.gap]));
}
function positions(parts,sites){
  return sites.map((_,i)=>parts.filter(t=>t.at===i).map(t=>encoded([t.tone,t.mass])).sort());
}
function* candidates(scene,sites,places){
  if(!scene||sites.length!==places.length||sites.length<2)return;
  if(places.every(t=>t.length<=1)){
    const readings=centred(scene,sites);
    if(readings){
      const blank=only(distinct(readings.filter((_,i)=>!places[i].length)));
      if(blank!=null&&readings.every((k,i)=>(k===blank)===!places[i].length))
        yield {mode:'centred',sites,blank};
    }
  }
  for(const d of [0,1]){
    if(new Set(sites.map(p=>p[d])).size!==sites.length||
       !sites.every(p=>p[1-d]===sites[0][1-d]))continue;
    const groups=aligned(scene,sites,d);
    if(!groups)continue;
    for(const [family,parts]of groups){
      const row=positions(parts,sites);
      if(row.every((t,i)=>t.length===places[i].length))
        yield {mode:'aligned',sites,d,family};
    }
  }
}

export function readStock(sensor,scene){
  if(!sensor||!scene)return;
  const {mode,sites}=sensor;
  if(mode==='centred')return centred(scene,sites)?.map(x=>x===sensor.blank?[]:[x]);
  const group=aligned(scene,sites,sensor.d)?.get(sensor.family);
  if(group)return positions(group,sites);
}
export function bindStock(scene,sites,places){
  const sensor=only([...candidates(scene,sites,places)]);
  if(!sensor)return;
  const before=readStock(sensor,scene);
  if(before)return {sensor:{...sensor,population:multiset(before.flat())},before};
}
// The record concerns the population identified at the opening.
// Foreign marks remain unexplained. They may not stand in for a
// missing unit or license a claim about the rest of the scene.
export function trackStock(sensor,scene){
  const raw=readStock(sensor,scene);
  if(!raw)return;
  const {population}=sensor;
  const rows=raw.map(row=>row.filter(k=>population.has(k)));
  const measured=multiset(rows.flat());
  if(!covers(measured,population)||!covers(population,measured))return;
  return {rows,other:raw.flat().filter(k=>!population.has(k))};
}
export function recognize(known,next,from,to){
  if(!known||!next)return;
  const {sensor,before}=known,reading=trackStock(sensor,next);
  if(!reading)return {kind:'unobserved',forward:false,back:false,mode:sensor.mode};
  const {rows:after,other}=reading;
  const flow=conservation(before,after),kind=structure(flow);
  const connects=(i,j)=>flow?.legs.some(t=>t.from===i&&t.to===j&&
      t.parts.length===1&&t.parts[0].units===1);
  const forward=(kind==='move'||kind==='exchange')&&connects(from,to);
  const back=kind==='exchange'&&connects(to,from);
  return {kind,forward,back,after,other:other.length,mode:sensor.mode};
}

export function evidence(binding,next,from,to,expectReturn,item){
  const change=recognize(binding,next,from,to);
  if(!change)return;
  const {kind,mode,forward,back,other,after}=change;
  const known=kind==='move'||kind==='exchange';
  let confirms;
  if(known){
    confirms=forward&&back===expectReturn;
    if(confirms&&item&&mode==='aligned'){
      const name=encoded([item.tone,item.mass]);
      const count=(row,i)=>row[i].filter(k=>k===name).length;
      confirms=count(binding.before,from)-count(after,from)===1&&
        count(after,to)-count(binding.before,to)===1;
    }
  }
  const receipt={kind,mode,forward,back,other,confirms};
  return {receipt,advance:confirms?{sensor:binding.sensor,before:after}:undefined};
}
