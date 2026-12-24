import {act,Investigation,licensed,numberOf} from './law-program.mjs';
import {outline,readCells,signature,depict} from './insertion-lattice.mjs';
import {compose,coast,approach,stateKey,seating,satisfied} from './terminal-slides.mjs';

export const image=(m,s)=>signature(m,depict(m,s));
export function collect(m,film,n){
  if(!film||film.length<2)return;
  return film.slice(1,n+1).map(r=>signature(m,readCells(m,r)));
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export class CollectiveSlide extends Investigation{
  constructor(k){super(k,'collective-slide')}
  recognize(b){
    if(![1,2,3,4].every(d=>licensed(b,d))||licensed(b,5)||licensed(b,6))return;
    const m=outline(b.rows);
    if(!m)return;
    m.history=[];m.exceptions=new Set();m.ingress=approach(m);
    return m;
  }
  decide(m,b){
    if(m.unknown)return;
    const z=compose(m,m.s,b.left);
    if(!z)return;
    const d=z.actions[0],e=coast(m,m.s,d,true);
    return {command:act(m.axes[d-1]),strength:.99,cost:z.actions.length,
      law:e.paint.length?'conditional':m.s.actors.length>1?'joint':e.path.length===1?'phase':'passage',
      evidence:{state:m.s,approaches:m.ingress,seated:seating(m,m.s),...z},
      forecast:{actors:e.s.actors,rebounds:e.flips,edges:e.wraps,changes:e.paint,
        occupied:seating(m,e.s),credit:satisfied(m,e.s)}};
  }
  foresee(m,b,c){
    const d=numberOf(c)===7?7:m.axes.indexOf(numberOf(c))+1;
    if(!d)return;
    const e=coast(m,m.s,d,true);
    m.intent={d,e};
    const laws=['joint','passage','phase','conditional'];
    const coherences=['C01','C05','C07','C08','C11','C12','C21','C23','C25','C27'];
    const prior=this.experience.get(e.paint.length?'wash':e.wraps.length?'wrap':'slide');
    const a=[
      {relation:'settled-pattern',expect:image(m,e.s),read:v=>v?.pattern,laws,coherences,
        prior:this.experience.get('settled'),
        rival:'a former occupation freezes its occupant, a peer blocks forever or a collision was mistaken for a stop'},
      {relation:'simultaneous-insertion',expect:!e.lost&&satisfied(m,e.s),
        read:(_,n,credit)=>credit,onCredit:true,laws,coherences,
        rival:'each socket latches separately, the first contact wins or the type was not required'}
    ];
    if(e.path.length){
      const trajectory=e.path.map(t=>image(m,t));
      a.push({relation:'round-by-round',onCredit:true,expect:trajectory,read:v=>v?.trajectory,
        laws,coherences,prior,rival:'a direction stops at an edge, crosses a peer, or paints only at the final pose'});
      if(m.s.hazards.length)a.push({relation:'prior-pulse',onCredit:true,expect:trajectory[0],
        read:v=>v?.trajectory?.[0],laws:['phase','joint'],coherences:['C07','C08','C11','C12','C23','C25','C27'],
        prior:this.experience.get('pulse'),
        rival:'a blocked direction consumes no time or each travelled cell advances the other bodies'});
    }
    return a;
  }
  perceive(m,b,c,next,credit){
    const n=m.intent.e.path.length;
    return {pattern:credit?undefined:signature(m,readCells(m,next.rows)),trajectory:collect(m,next.film,n)};
  }
  revise(m,b,c,next,credit,own,v,checks){
    const {d,e}=m.intent;
    m.history.push({hash:b.o.frame_hash,s:m.s});
    if(checks[2]?.matched)this.experience.set(e.paint.length?'wash':e.wraps.length?'wrap':'slide',checks[2].proof);
    if(checks[3]?.matched)this.experience.set('pulse',checks[3].proof);
    if(credit)return {objective:'credited',occupied:seating(m,e.s)};
    if(checks[0].matched&&checks[1].matched&&checks[2]?.matched!==false){
      this.experience.set('settled',checks[0].proof);
      m.s=e.s;
      return {learned:true,stationary:e.path.length===1,reset:!!(e.lost||e.reset),occupied:seating(m,e.s)};
    }
    // The ordering of visually distinct actors is a hypothesis. Test
    // the alternate order against the whole movie before retaining it.
    if(m.s.actors.length>1){
      const alt=coast(m,{...m.s,actors:m.s.actors.slice().reverse()},d,true);
      if(same(image(m,alt.s),v.pattern)&&same(alt.path.map(t=>image(m,t)),collect(m,next.film,alt.path.length))){
        const reverse=s=>({...s,actors:s.actors.slice().reverse()});
        m.initial=reverse(m.initial);
        for(const item of m.history)item.s=reverse(item.s);
        m.s=alt.lost?m.initial:alt.s;
        return {learned:true,adjusted:'order'};
      }
    }
    m.exceptions.add(stateKey(m.s)+'/'+d);
    if(same(image(m,m.initial),v.pattern)){
      m.s=m.initial;
      return {learned:true,adjusted:'reset'};
    }
    m.unknown=true;
    if(own)return {learned:true,blocked:true,back:1,reason:'contradicted motion or seat'};
  }
  restore(m,b,c){
    const i=c.host==='reset'?0:m.history.length-1,h=m.history[i];
    if(h?.hash!==b.o.frame_hash)return false;
    m.s=h.s;m.history.length=i;m.unknown=false;
    return true;
  }
}
