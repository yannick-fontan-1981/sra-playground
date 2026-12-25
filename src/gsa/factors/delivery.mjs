// Establish a possible source and compare recipients of an operation.
// At decision time the observation stops after A. A trial on B and its
// omission control are used for labelling and revision only.
import {Commitments} from './commitments.mjs';
import {encode,predict,checkTree} from './induction.mjs';
import {move,locus,contains,unit,key} from './scene.mjs';
import {contours,near,released,traceFlow,jointlySupplied} from './carriage.mjs';
import {editWitness} from './changes.mjs';

export const variables=[
  'marked','changedNearby','stationary','targetable','address','shift','act','same',
  'aligned','nearby','equalHue','equalExtent','equalShape','likeSource',
  'self','inner','recipient','series','paired','solid','edge','dot',
  'small','larger','similar','scarce','nested','central','counterpart','clear'
];
export const skills=['delivery','receiver','release','transport'];
export function validateDelivery(packet){
  if(!packet||Object.keys(packet).length!==skills.length)throw Error('Invalid transfer packet');
  for(const k of skills)checkTree(packet[k],variables);
  return packet;
}
export function frame(old,p,mid,witness){
  if(!p||old.h!==mid.h||old.w!==mid.w)return;
  const source=locus(old,p);
  const mark=contours(old.rows,mid.rows,p)[0];
  if(!source&&!mark)return;
  const region=mark??{bbox:source.bbox,p:source.p,w:source.a,h:source.b,area:source.area};
  const tones=new Set(mark?.center??[source.color]);
  // An exact interior overlap is stricter than proximity to a click.
  const edits=witness??editWitness(old,mid);
  const nearby=edits.indices.filter(q=>near(region,q)).length;
  const unchanged=source&&mid.kinds.get(source.kind)?.some(u=>u.signature===source.signature);
  return {old,p,mid,region,source,mark,tones,nearby,unchanged};
}
function open(q,d){
  const {mid,region}=q;
  const [x,y,u,v]=region.bbox;
  const [a,b]=unit[d],values=[];
  for(let i=a?y:x;i<=(a?v:u);i++){
    const t=mid.label(a?[a>0?u+1:x-1,i]:[i,b>0?v+1:y-1]);
    if(!t)return false;
    values.push(t);
  }
  return new Set(values.map(t=>t.i)).size===1&&values[0].area>=region.area;
}
export function destination(q,c){
  const {source,region,mid,tones,mark,nearby,unchanged}=q;
  const p=c.p,t=p&&locus(mid,p);
  const a=region.w,b=region.h;
  const aligned=t&&(region.p[0]===t.p[0]||region.p[1]===t.p[1]);
  const common=source&&t;
  return encode({
    marked:!!mark,changedNearby:nearby>0,stationary:unchanged,targetable:!!t,
    address:!!p,shift:move(c.d),act:c.d===5,same:p&&key(p)===key(q.p),
    aligned,nearby:near(region,p),equalHue:common&&source.color===t.color,
    equalExtent:t&&(a===t.a&&b===t.b||a===t.b&&b===t.a),
    equalShape:common&&source.shape===t.shape,likeSource:common&&source.kind===t.kind,
    self:p&&contains(region.bbox,p),inner:t&&t.container,recipient:t&&t.encloses.length>0,
    series:t&&t.repeats>2,paired:t&&t.repeats===2,solid:t?.rectangular,
    edge:t&&t.margin<t.scale,dot:t?.area===1,small:t&&t.a*t.b<a*b,larger:t&&t.a*t.b>a*b,
    similar:t&&Math.max(a,b)<=t.scale*2&&t.scale<=2*Math.max(a,b),
    scarce:t&&t.count<=2,nested:t&&t.outer,central:t&&t.margin>=t.scale*2,
    counterpart:t&&tones.has(t.color),clear:move(c.d)&&open(q,c.d)
  },variables);
}
function newMaterial(q,c,n,control){
  if(!c.p||near(q.region,c.p))return [];
  const t=locus(q.mid,c.p);
  if(!t)return [];
  const counts=new Map(),{mid,tones,old}=q;
  const edits=editWitness(mid,n);
  for(const [x,y] of edits.indices){
    if(!contains(t.bbox,[x,y]))continue;
    const v=n.rows[y][x];
    if(!tones.has(v)||old.rows[y][x]===v||control?.[y][x]===v)continue;
    counts.set(v,1+(counts.get(v)??0));
  }
  return [...counts].filter(([,n])=>n>=2);
}
// Exact mass conservation is one explanation. A pigment can instead be
// reproduced while the source remains in use. A closure alone is not
// evidence of either phenomenon.
export function account(q,c,next,without){
  const {old,region,mid,mark}=q;
  if(!next||next.h!==old.h||next.w!==old.w||
    without&&(without.length!==old.h||without[0]?.length!==old.w))return;
  const packets=[];
  for(const t of traceFlow(old.rows,mid.rows,next.rows,without)){
    if(!t.after||!near(region,t.source.p)||!q.tones.has(t.tone))continue;
    if(without&&!jointlySupplied(t,mid.rows,without))continue;
    if(c.p&&!near(t.target,c.p))continue;
    if(move(c.d)){
      const [a,b]=unit[c.d],[x,y]=t.vector;
      if(a*x+b*y<=0||a*y!==b*x)continue;
    }
    const stayed=t.lost.filter(([x,y])=>mid.rows[y][x]===t.tone).length;
    if(!stayed)continue;
    packets.push({tone:t.tone,count:t.source.area,from:t.source.p,to:t.target.p,stayed});
  }
  const copies=newMaterial(q,c,next,without).filter(([tone])=>!packets.some(t=>t.tone===tone));
  const release=mark&&released(mark,next.rows);
  const delivery=packets.length>0||copies.length>0;
  return {delivery,packets,copies,release,residence:!!mark&&!release,controlled:!!without};
}
// A recipient is a role in the current scene. No locations, pictures or
// actions from another episode are part of the transmitted hypothesis.
export class Delivery{
  constructor(prior,options={}){
    this.models=validateDelivery(prior);this.options=options;
    this.counts={read:0,votes:0,compared:0,delivered:0,transported:0,copied:0,marked:0,erased:0,correct:0,wrong:0};
    this.inquiry=new Commitments(options,this.counts);
    this.lessons=new Map();
    this.cache=new Map();
  }
  boundary(){this.context=undefined;this.inquiry.boundary()}
  offer(last,plans,scene,menu,left,experiment){
    this.context=undefined;
    const q=last?.command.p&&last.edits?.indices.length?frame(last.old,last.command.p,last.next,last.edits):undefined;
    if(q)q.ref=last.ref;
    if(!experiment)this.inquiry.offer(q,scene,menu,left,plans);
    if(!q||!q.nearby)return;
    this.context=q;
    for(const p of plans){
      const c=p.command;
      if(c.p&&key(c.p)===key(q.p))continue;
      const mask=destination(q,c);
      if(!this.cache.has(mask)){
        const trees={};
        for(const k of skills){
          const proof=[];
          const value=predict(this.models[k],mask,proof,variables);
          trees[k]={proof,value};
        }
        this.cache.set(mask,trees);
      }
      const trees=this.cache.get(mask);
      const seen=this.lessons.get(mask)??{occurred:0,refused:0};
      const predicted=k=>(2*trees[k].value+seen.occurred)/(2+seen.occurred+seen.refused);
      const available=predicted('delivery');
      const rating=trees.receiver.value;
      let vote=0;
      if(p.allocation?.phase==='apply'&&!this.options.noRecipient){
        vote=available-.5;
      }else if(q.mark&&available>.5&&rating>.5&&!this.options.noRecipient&&this.options.unbound){
        vote=(2*available-1)*(2*rating-1);
      }
      p.delivery={mask,trees,prior:q.ref,marked:!!q.mark,available,vote,witness:{...seen}};
      p.utility+=vote;
    }
  }
  bind(graph,plan,ask,projection=ask){
    this.inquiry.bind(graph,plan,projection);
    const q=this.context,d=plan.delivery;
    if(!q||!d)return;
    this.counts.read++;
    this.counts.votes+=+(d.vote!==0);
    const x=graph.node('donor','site',{bounds:q.region.bbox,ref:q.ref});
    const y=graph.node('recipient','site',{address:plan.command.p,operation:plan.command.d});
    const h=graph.echo(graph.link(x,'materialTransfer',y,'hypothesis'),
      [{selection:q.ref,marked:!!q.mark,mask:d.mask}]);
    if(d.available!==.5)ask('receivesMaterial',null,d.available>.5,h.alternative,
      n=>this.result?.delivery);
    if(q.mark&&d.trees.release.value!==.5)ask('releasesMark',null,d.trees.release.value>.5,
      'the instrument remains available after the action',n=>this.result?.release);
    if(d.trees.transport.value!==.5&&d.available>.5)
      ask('conservesMaterial',null,d.trees.transport.value>.5,
        'the recipient changes but the donor keeps the material',n=>this.result?.packets?.length>0);
  }
  observe(p,next,credit,film){
    const effect=this.read(p,next);
    const allocation=this.inquiry.observe(p,next,credit,effect,film);
    return allocation?{...effect,allocation}:effect;
  }
  read(p,next){
    this.result=undefined;
    const d=p.plan.delivery,q=this.context;
    if(!d||!q||!next)return;
    const effect=account(q,p.c,next);
    if(!effect)return;
    this.result=effect;
    const evidence=this.lessons.get(d.mask)??{occurred:0,refused:0};
    evidence[effect.delivery?'occurred':'refused']++;
    this.lessons.set(d.mask,evidence);
    this.counts.compared++;
    this.counts.delivered+=+effect.delivery;
    this.counts.transported+=+(effect.packets.length>0);
    this.counts.copied+=+(effect.copies.length>0);
    this.counts.marked+=+!!q.mark;
    this.counts.erased+=+!!effect.release;
    if(d.available!==.5)this.counts[(d.available>.5)===effect.delivery?'correct':'wrong']++;
    return effect;
  }
}
