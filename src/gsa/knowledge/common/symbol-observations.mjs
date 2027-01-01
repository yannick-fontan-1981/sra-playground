// Geometry only. Return all aligned carriers of a plausible reading.
// Never call the historical generator of a question, answer or command.
import {by,key,midpoint} from '../../factors/scene.mjs';
import {proposedUnits} from './compound-unit.mjs';
import {layouts} from '../../factors/lattice.mjs';
import {framed} from '../../factors/ribbons.mjs';
import {ink,bordered,divide,contacts,attention} from '../../factors/notation.mjs';

function assemble(bands,axes,lines,links,focus){
  const forms=[],tokens=new Map();
  function encode(t){
    if(!t)return null;
    const {patch,colors}=t,id=JSON.stringify([patch.a,patch.b,patch.tokens,colors]);
    if(!tokens.has(id)){tokens.set(id,forms.length);forms.push({patch,colors})}
    return tokens.get(id);
  }
  const words=bands.map(t=>({kind:t.kind,box:t.bbox,symbols:t.members.map(encode)}));
  return {relation:'expression',words,places:bands.map(t=>midpoint(t.bbox)),forms,
    axes,lines,links,focus:focus?{word:focus.word,affected:focus.affected}:null};
}
function windows(s,meter){
  const found=[];
  for(const {space,cells}of layouts(s)){
    if(cells.length<4||cells.length>128)continue;
    const peers=s.cells.get(space.size.join());
    if(peers.length>160||peers.length-cells.length<2)continue;
    if(!meter.assess(0,peers.length))return;
    const carriers=cells.map(c=>framed(s,c.t));
    if(carriers.some(t=>!t))continue;
    const blanks=new Set(carriers.flatMap(t=>t.blank==null?[]:[t.blank]));
    if(blanks.size!==1||carriers.every(t=>t.blank!=null))continue;
    const more=peers.filter(t=>!space.members.includes(t)).map(t=>framed(s,t)).filter(Boolean);
    if(more.length<2)continue;
    const [background]=blanks;
    function group(c){
      const t=ink(s.rows,c.box,background);
      return {bbox:c.t.bbox,kind:c.t.color,members:[t.mass?t:null]};
    }
    const others=more.map(group).filter(t=>t.members[0]);
    if(others.length<2)continue;
    const axes=[],lines=[];
    const entries=cells.map(({p},i)=>({p,i}));
    for(const axis of [0,1])for(const cluster of by(entries,t=>t.p[1-axis]).values()){
      if(cluster.length<4)continue;
      const a=cluster.toSorted((x,y)=>x.p[axis]-y.p[axis]);
      if(a.some((x,i)=>i&&x.p[axis]!==a[i-1].p[axis]+1))continue;
      lines.push(a.map(x=>x.i));axes.push(axis);
    }
    if(!lines.length)continue;
    const data=assemble(carriers.map(group).concat(others),axes,lines,[],null);
    if(new Set(data.words.slice(cells.length).map(t=>t.symbols[0])).size<2)continue;
    found.push(data);
    if(found.length>1)break;
  }
  return found;
}

function paired(s,meter,options){
  const found=[];
  const frames=s.all.filter(t=>t.a>2&&t.b>2&&!t.rectangular&&bordered(s.rows,t.bbox,t.color));
  if(frames.length>128)return [];
  function inspect(size,axis,proposal,peers=frames){
    const bands=peers.map(t=>divide(s,t,size,axis)).filter(Boolean);
    if(bands.length<4||bands.length>64)return;
    const pairs=contacts(s,bands,axis);
    for(const group of by(pairs,t=>t.t.kind).values()){
      if(group.length<2)continue;
      const used=new Set(group.flatMap(t=>[t.a,t.b]));
      if(used.size!==group.length*2)continue;
      const tones=new Set([...used].map(t=>t.kind));
      const all=bands.filter(t=>tones.has(t.kind)).sort((a,b)=>
        a.bbox[1-axis]-b.bbox[1-axis]||a.bbox[axis]-b.bbox[axis]);
      if(all.length<=used.size)continue;
      const focus=attention(s,{words:all,axis});
      if(!focus)continue;
      const links=group.map(t=>[all.indexOf(t.a),all.indexOf(t.b)]);
      const reading=assemble(all,[axis],[],links,focus);
      if(proposal)reading.partition=proposal;
      found.push(reading);
      if(found.length>1)return;
    }
  }
  for(const cluster of by(frames,t=>key([t.a,t.b])).values()){
    if(cluster.length<2)continue;
    const size=[cluster[0].a,cluster[0].b];
    for(const axis of [0,1]){
      if(!meter.assess(0,frames.length))return;
      inspect(size,axis);
      if(found.length>1)return found;
    }
  }
  if(found.length||!options?.inferUnit)return found;
  const proposed=proposedUnits(frames,meter,options);
  if(!proposed)return;
  for(const proof of proposed){
    // Bill only compatible carriers. An alternative geometry that
    // cannot fit four supports never needs to read their interiors.
    if(!meter.assess(0,frames.length))return;
    const [w,h]=proof.size;
    const peers=frames.filter(t=>proof.axis?t.a===w&&t.b%h===0:t.b===h&&t.a%w===0);
    if(peers.length<4)continue;
    if(!meter.assess(1,s.objects.length+peers.reduce((n,t)=>n+t.a*t.b,0)))return;
    inspect(proof.size,proof.axis,proof,peers);
    if(found.length>1)break;
  }
  return found;
}

export function observeMarks(s,menu,meter,options){
  if(!meter.assess(0,s.w*s.h))return {lack:'sensor-budget'};
  const a=menu.includes(6)?windows(s,meter):[];
  const b=[1,2,3,4].every(d=>menu.includes(d))?paired(s,meter,options):[];
  if(!a||!b)return {lack:'sensor-budget'};
  const readings=[...a,...b];
  if(readings.length!==1)return {lack:readings.length?'multiple-arrangements':'no-arrangement'};
  const [report]=readings;
  if(!meter.assess(1,report.words.length))return {lack:'sensor-budget'};
  if(report.partition){
    const {partition,...expression}=report;
    return {report:expression,partition};
  }
  return {report};
}