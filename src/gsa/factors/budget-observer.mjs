// Transfer a conjunction, not a pigment: independent solid within a
// future footprint, same material as the strip, positive change on contact.
// The release may reveal a new candidate. It does not itself pay the bill.
import {strips,readStrip} from './allowance.mjs';
import {overlaps} from './supplies.mjs';
import {contains} from './scene.mjs';
const covers=(p,[l,t,r,b])=>p.x<=l&&p.y<=t&&p.x+p.a>r&&p.y+p.b>b;
const inside=(rect,box)=>contains(box,rect.slice(0,2))&&contains(box,rect.slice(2));
function candidates(g,strip){
  const hidden={first:strip.first,d:strip.d,capacity:strip.length};
  return g.s.objects.filter(t=>t.color===strip.fill&&t.rectangular&&
    !overlaps(t,hidden)&&!g.regions.some(box=>contains(box,t.p))&&
    !covers(g.actor,t.bbox)).map(t=>t.bbox);
}
const key=v=>[v[2]-v[0]+1,v[3]-v[1]+1].sort((a,b)=>a-b).join();
const read=(g,strip)=>{
  const v=readStrip(strip,g.s);
  if(v!=null)return strip.length-v;
};
export class BudgetObserver{
  methods=new Map();
  boundary(){
    this.opening=undefined;
    this.strip=undefined;this.paid=0;this.actions=0;this.revealed=new Map();
  }
  constructor(){this.boundary()}
  observe(g,next,effect){
    if(!next)return;
    if(!this.strip){
      this.opening??=g.s;
      const visible=strips(this.opening,next.s,g.regions).filter(t=>readStrip(t,g.s)!=null);
      if(visible.length===1){
        this.strip=visible[0];this.opening=undefined;
      }
    }
    const h=this.strip;
    if(!h)return;
    const before=read(g,h),after=read(next,h);
    if(before==null||after==null){this.strip=undefined;return}
    const old=candidates(g,h),now=candidates(next,h);
    const seen=old.filter(t=>covers(next.actor,t));
    const fresh=effect?.effect==='release'?now.filter(t=>inside(t,effect.at)&&
      !old.some(v=>v.join()===t.join())):[];
    for(const t of fresh)this.revealed.set(t.join(),effect.at);
    const gained=after-before;
    if(seen.length===1){
      const shape=key(seen[0]),prior=this.methods.get(shape)??{support:0,fail:0};
      if(gained>0){
        prior.support++;
        // A clipped increase only supplies a lower bound.
        const clipped=after===h.length;
        if(!clipped||!prior.exact)prior.value=clipped?Math.max(prior.value??0,gained):
          prior.exact?Math.min(gained,prior.value):gained;
        prior.exact||=!clipped;
      }else if(before<h.length&&after<before)prior.fail++;
      this.methods.set(shape,prior);
    }else if(!seen.length&&gained<=0){this.paid-=gained;this.actions++}
    return {before,after,seen,fresh,gained};
  }
  propose(g){
    const h=this.strip;
    if(!h||!this.paid||this.actions<2)return;
    const available=read(g,h);
    if(available==null)return;
    const offers=candidates(g,h).flatMap(box=>{
      const learned=this.methods.get(key(box));
      if(!learned?.support||learned.fail)return [];
      return [{box,value:learned.value,support:learned.support,lowerBound:!learned.exact,
        released:this.revealed.get(box.join())}];
    });
    return {capacity:h.length,available,rate:this.paid/this.actions,offers,
      observations:this.actions,touch:(t,p)=>covers(p,t.box)};
  }
}
