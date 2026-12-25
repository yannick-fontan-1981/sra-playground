// Before another intervention, derive candidate continuations from
// the last public transition. What changed, what could change again
// and what a demonstrated policy wanted are three distinct questions.
import {displacements,at,move,key,unit,taxicab} from './scene.mjs';
import {measurements} from './changes.mjs';
import {checkTree,encode} from './induction.mjs';

export const attributes=['point','direction','otherMode','again','motion','forward','primary',
  'carried','diverging','turn','againSame','inertia','atRim','pastEnd','clearance','opening',
  'barrier','difference','uniform','crossing','aligned','peer','aim','answered','elsewhere',
  'region','missing','replacement','novel','repeatRegion'];
export const subjects=['response','preserved','preferred'];
export function validate(packet){
  if(!packet||Object.keys(packet).length!==subjects.length||attributes.length>30)throw Error('Recurrence vocabulary');
  for(const k of subjects)checkTree(packet[k],attributes);
  return packet;
}
const same=(a,b)=>a.d===b.d&&String(a.p)===String(b.p);
const inside=(s,[x,y])=>x>=0&&x<s.w&&y>=0&&y<s.h;
const clean=(s,[x,y])=>inside(s,[x,y])&&Math.min(x,y,s.w-1-x,s.h-1-y)>0;
const sign=({now,d})=>now.signature+'/'+key(d);
const overlaps=(p,x)=>x.old.signature===p.now.signature&&key(p.d)===key(x.d);
const other=(d,t)=>move(d)?!move(t):t!==d;

// Project each observable displacement one step, without assuming that
// the command, distance, orientation or supports of two worlds coincide.
export function outlook(s,n,c,menu,last){
  const delta=displacements(s,n),facts=measurements(s,n,c,delta);
  const again=last&&same(last.c,c);
  const pairs=delta.pairs.filter(t=>clean(n,t.now.p)||clean(s,t.old.p));
  const line=move(c.d)&&unit[c.d];
  const heading=t=>line&&t.d[0]*line[0]+t.d[1]*line[1]>0&&(!t.d[0]||!t.d[1]);
  const directed=pairs.filter(heading);
  const relevant=directed.length?directed:pairs;
  const signs=new Set(last?.pairs.map(sign));
  const repeated=relevant.filter(t=>signs.has(t.old.signature+'/'+key(t.d)));
  const active=repeated.length?repeated:relevant;
  const group=active.filter(t=>t.old.copies===1&&t.now.copies===1);
  const subjects=group.length?group:active;
  const tracks=[];
  for(const t of subjects){
    const {old,now,d}=t;
    const next=at(now.p,d);
    const open=inside(n,next);
    const floor=n.label(old.p),ahead=n.label(next);
    const match=!!floor&&!!ahead&&floor.color===ahead.color;
    const surround=[[d[1],-d[0]],[-d[1],d[0]]].map(v=>n.label(at(now.p,v)));
    const branches=!!floor&&surround.some(v=>v?.color===floor.color);
    const sameField=!!floor&&surround.every(v=>v?.color===floor.color);
    const walls=ahead&&!ahead.bounded&&ahead!==floor&&ahead.color!==floor?.color;
    tracks.push({t,next,open,match,branches,sameField,walls,
      different:ahead?.bounded&&ahead!==now&&!match,aim:!!c.p&&taxicab(next,c.p)<taxicab(now.p,c.p)});
  }
  let crossing=false,aligned=false,peer=false;
  const altered=new Set(delta.gain.map(t=>t.i));
  const stationary=n.objects.filter(t=>!altered.has(t.i)&&t.margin>0);
  for(const {t:{old,now,d},next} of tracks){
    const axis=Math.abs(d[0])>=Math.abs(d[1])?0:1;
    for(const t of stationary){
      if(t.color!==now.color&&t.shape!==now.shape)continue;
      if(!(t.copies<=2||t.count<=2))continue;
      if(t.p[axis]===now.p[axis]&&t.p[axis]!==old.p[axis])aligned=true;
      if(t.p[axis]===next[axis]&&t.p[axis]!==now.p[axis])crossing=true;
      if(taxicab(t.p,next)<taxicab(t.p,now.p))peer=true;
    }
  }
  const any=name=>tracks.some(t=>t[name]);
  const test={point:c.d===6,direction:move(c.d),otherMode:menu.some(t=>other(c.d,t)),
    again,motion:!!pairs.length,forward:!!directed.length,primary:!!group.length,
    carried:facts.carried,diverging:facts.divergent,turn:last&&move(last.c.d)&&line&&!same(last.c,c),
    againSame:again&&!!repeated.length,inertia:!!repeated.length,
    atRim:tracks.some(({t})=>!t.now.margin),pastEnd:tracks.some(t=>!t.open),
    clearance:any('match'),opening:any('branches'),barrier:any('walls'),difference:any('different'),
    uniform:any('sameField'),crossing,aligned,peer,aim:any('aim'),
    answered:facts.pointEffect,elsewhere:facts.remote,region:facts.region,missing:facts.lossInField,
    replacement:facts.replacement,novel:facts.unseen,repeatRegion:again&&facts.region&&last.facts.region};
  return {c,pairs,facts,tracks,altered,mask:encode(test,attributes)};
}
export function inspectEffect(h,s,n){
  const delta=displacements(s,n);
  const facts=measurements(s,n,h.c,delta);
  const projected=h.tracks.map(t=>t.t);
  const propagated=projected.filter(p=>delta.pairs.some(t=>overlaps(p,t)));
  return {response:facts.region,preserved:projected.length?propagated.length>0:undefined};
}
