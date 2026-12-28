// Bind a regular support from a previously measured stride, current
// object footprints and a substrate exposed on earlier departures.
// Role assignments are hypotheses. Retain calibrated displacement
// separately for each carrier and axis.
import {move,unit,key,at} from './scene.mjs';
import {distinct,indices,modulo} from './collections.mjs';
import {buildMotion} from './participant-motion.mjs';

function patches(cells,near){
  const unseen=new Set(cells.filter(c=>c.solid&&!c.pass).map(c=>c.id)),groups=new Map();
  for(const i of unseen){
    const {colour}=cells[i],members=new Set([i]);
    for(const k of members){
      unseen.delete(k);
      for(const j of near[k])if(unseen.has(j)&&cells[j].colour===colour)members.add(j);
    }
    if(!groups.has(colour))groups.set(colour,[]);
    groups.get(colour).push([...members]);
  }
  return groups;
}
// A connection between a distinct footprint and a larger obstruction
// of the same appearance is proposed only at an actual potential crossing.
// The point and extent of the influence need not coincide.
export function controls(cells,near){
  const result=[];
  for(const [colour,parts] of patches(cells,near)){
    if(parts.length<2)continue;
    const smallest=Math.min(...parts.map(t=>t.length));
    if(parts.some(part=>part.length>smallest&&part.some(i=>near[i].includes(-1))))continue;
    const inputs=parts.filter(t=>t.length===smallest).flat();
    const gates=parts.filter(t=>t.length>smallest&&t.some(i=>{
      const [a,b,c,d]=near[i];
      const pass=x=>cells[x]?.pass;
      return pass(a)&&pass(b)||pass(c)&&pass(d);
    })).flat();
    if(!gates.length)continue;
    result.push({colour,inputs,gates});
  }
  return result;
}
const atCell=(origin,k,stride)=>origin+k*stride;
export function regularField(scene,subjects,stride,substrate,menu,targets=[]){
  if(!Number.isSafeInteger(stride)||stride<1||!subjects.length||substrate==null)return;
  const pad=Math.floor((stride-1)/2),origin=subjects[0].p.map(v=>modulo(v-pad,stride));
  const cells=[],positions=new Map(),centres=subjects.map(t=>key(t.p));
  if(distinct(centres).length!==centres.length||subjects.some(t=>t.a>stride||t.b>stride))return;
  for(let row=0;atCell(origin[1],row+1,stride)<=scene.h;row++){
    for(let col=0;atCell(origin[0],col+1,stride)<=scene.w;col++){
      const x=atCell(origin[0],col,stride),y=atCell(origin[1],row,stride);
      const center=[x+pad,y+pad],id=cells.length,component=scene.label(center);
      if(!component)return;
      const subject=centres.indexOf(key(center));
      const colour=component.color;
      let solid=true,background=true,support=false;
      for(let b=y;b<y+stride;b++)for(let a=x;a<x+stride;a++){
        const pixel=scene.rows[b][a];if(pixel!==colour)solid=false;
        if(pixel===substrate)support=true;
        if(pixel!==substrate&&scene.label([a,b])?.i!==component.i)background=false;
      }
      const terminal=targets.some(t=>key(t.p)===key(center));
      const secondary=!terminal&&subject<0&&!solid&&background&&colour!==substrate&&
        component.bounded&&component.x>=x&&component.y>=y&&component.r<x+stride&&component.s<y+stride&&
        key(component.p)===key(center);
      const pass=terminal||subject>=0||secondary||solid&&colour===substrate;
      // Treat an unfamiliar composite on exposed support as a
      // possible consequence of entry, never as a reliable backstop.
      const risk=!pass&&!solid&&support;
      cells.push({center,id,colour,solid,subject,secondary,pass,risk});
      positions.set(key(center),id);
    }
  }
  if(cells.length>512||centres.some(k=>!positions.has(k)))return;
  const near=cells.map(t=>unit.slice(1).map(d=>positions.get(key(at(t.center,d,stride)))??-1));
  const links=controls(cells,near);
  for(const link of links)for(const i of [...link.inputs,...link.gates])cells[i].pass=true;
  const open=cells.filter(t=>t.pass),compact=new Map(open.map(({id},i)=>[id,i]));
  const hazards=open.map(({id})=>near[id].map(j=>!!cells[j]?.risk));
  const linksTo=open.map(({id})=>near[id].map(j=>compact.get(j)??-1));
  const site=p=>compact.get(positions.get(key(p)));
  const points=open.map(t=>t.center);
  const linked=links.map(({colour,inputs,gates})=>({colour,sources:inputs.map(x=>compact.get(x)),
    targets:gates.map(x=>({site:compact.get(x)}))}));
  const helpers=open.filter(t=>t.secondary);
  const places=subjects.map(t=>site(t.p)).concat(helpers.map(t=>site(t.center)));
  const groups=[indices(subjects.length),...helpers.map((_,i)=>[subjects.length+i])];
  const actions=menu.filter(move);
  if(!actions.length||places.some(x=>x==null)||distinct(places).length!==places.length)return;
  const colours=places.map(i=>open[i].colour);
  return {points,stride,linksTo,hazards,linked,site,places,subjects:subjects.length,groups,actions,
    selectable:menu.includes(6)?indices(groups.length):[],colours,substrate};
}
export function compileField(field,signs,goals,{laws=[],forbidden=new Set(),merge=[]}={}){
  const {points,groups,linksTo,linked,actions,selectable}=field;
  const risks=signs.map(()=>[]);
  const steps=signs.map((sign,i)=>{
    const result=[];
    for(const d of actions){
      const axis=Number(unit[d][1]!==0),delta=unit[d].map(v=>v*sign[axis]);
      const code=unit.findIndex(u=>u[0]===delta[0]&&u[1]===delta[1]);
      risks[i][d]=linksTo.map((_,k)=>!!field.hazards?.[k]?.[code-1]);
      result[d]=linksTo.map((t,k)=>forbidden.has(i+'/'+k+'/'+d)?-1:t[code-1]??-1);
    }
    return result;
  });
  const rules=linked.map((r,i)=>({...r,op:'some',...laws[i]}));
  return buildMotion({count:points.length,groups,actions,steps,goals,rules,selectable,merge,risks});
}
