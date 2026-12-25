// Before another intervention, derive candidate continuations from
// the last public transition. What changed, what could change again
// and what a demonstrated policy wanted are three distinct questions.
import {displacements,at,move,key,unit,taxicab,locus} from './scene.mjs';
import {measurements} from './changes.mjs';
import {checkTree,encode,predict} from './induction.mjs';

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
export function outlook(s,n,c,menu,last,delta=displacements(s,n),facts=measurements(s,n,c,delta)){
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
  return {c,pairs,facts,tracks,altered,steady:new Set(repeated.map(t=>t.now.signature)),mask:encode(test,attributes)};
}
export function inspectEffect(h,s,n,delta=displacements(s,n),facts=measurements(s,n,h.c,delta)){
  const projected=h.tracks.map(t=>t.t);
  const propagated=projected.filter(p=>delta.pairs.some(t=>overlaps(p,t)));
  return {response:facts.region,preserved:projected.length?propagated.length>0:undefined};
}
// A transferred belief gets the weight of one observation. The address
// is a temporary within-scene index. No coordinates survive a boundary.
// Retraction also depends on what was done immediately beforehand.
export class LocalEvidence{
  counts=new Map();
  forecast(relation,prior,s,c,h){
    if(typeof prior!=='number'||!(prior>=0&&prior<=1))throw Error('Invalid prior');
    const stimulus=c.p?locus(s,c.p)?.kind:undefined;
    const context=relation==='retraction'&&h?[h.c.d,same(h.c,c)]:null;
    const key=JSON.stringify([relation,c.d,c.p,stimulus,context]);
    const {yes,no,ref}=this.counts.get(key)??{yes:0,no:0};
    return {key,prior,yes,no,ref,value:(prior+yes)/(1+yes+no)};
  }
  resolve(forecast,truth,ref){
    if(typeof truth!=='boolean'||!forecast)return;
    const {key,yes,no}=forecast;
    const previous=this.counts.get(key);
    if((previous?.yes??0)!==yes||(previous?.no??0)!==no)throw Error('Previous result already consumed');
    this.counts.set(key,{yes:yes+Number(truth),no:no+Number(!truth),ref});
  }
}
const physical=['response','preserved'];
const zero=()=>({checked:0,loss:0,matched:0});
export class Recurrence{
  constructor(trees,options={}){
    this.trees=trees&&validate(trees);this.options=options;
    if(!options.fixedExpectations)this.local=new LocalEvidence();
    this.totals={projections:0,considered:0,selected:0,credited:0,
      response:zero(),preserved:zero()};
  }
  boundary(){
    this.current=undefined;this.forecast=undefined;this.scene=undefined;
    this.local?.counts.clear();
  }
  observe(s,c,n,menu,delta,facts){
    if(this.forecast&&same(this.current.c,c)){
      const measured=inspectEffect(this.current,s,n,delta,facts);
      for(const k of physical){
        const t=this.totals[k],prob=this.forecast.votes[k]?.value;
        if(prob==null||measured[k]==null)continue;
        t.checked++;
        t.loss+=(prob-Number(measured[k]))**2;
        t.matched+=+((prob>.5)===measured[k]);
      }
    }
    const h=outlook(s,n,c,menu,this.current,delta,facts);
    this.current=h;this.forecast=undefined;this.scene=n;
    if(!this.trees||!menu.includes(c.d))return;
    const votes={};
    for(const k of subjects){
      if(k==='preserved'&&!h.tracks.length)continue;
      if(this.options.exclude?.includes(k))continue;
      const proof=[];
      const prior=predict(this.trees[k],h.mask,proof,attributes);
      if(prior===.5)continue;
      const estimate=physical.includes(k)?this.local?.forecast(k,prior,n,c,h):undefined;
      const value=estimate?.value??prior;
      const t=this.totals[k];
      const weight=t?Math.max(0,1-3*t.loss/(t.checked+2)):1;
      votes[k]={value,weight,proof,estimate};
    }
    const evidence=Object.values(votes);
    if(!evidence.length)return;
    const sum=evidence.reduce((s,t)=>s+t.weight*(t.value-.5),0);
    this.forecast={votes,score:.6*sum/subjects.length};
    this.totals.projections++;
  }
  contribution(c){
    if(this.forecast&&same(this.current.c,c))return this.forecast.score;
    return 0;
  }
  advanced(c){
    if(this.forecast&&same(this.current.c,c))this.totals.credited++;
  }
  bind(c,ask,contribution=0){
    if(!this.forecast)return;
    const last=this.current,{votes}=this.forecast;
    const repeated=same(last.c,c);
    this.totals.considered++;
    if(repeated){
      this.totals.selected++;
      let result;
      // The teacher's preference is not an outcome. Only the two
      // empirical propositions can be settled by the public response.
      for(const k of physical)if(votes[k]){
        ask(k==='response'?'repeatResponse':'repeatTranslation',null,votes[k].value>.5,
          'the prior effect changes or disappears in this context',n=>{
            const next=n.raw??n;
            result??=inspectEffect(last,this.scene,next);
            return result[k];
          },votes[k].estimate);
      }
    }
    return {...this.forecast,repeated,contribution};
  }
}
