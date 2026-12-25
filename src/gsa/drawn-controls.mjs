import {Investigation,licensed,numberOf,act,click} from './law-program.mjs';
import {board,components} from './terrain-panel.mjs';
import {actor,register,countGauge,patternBoard,preview} from './pattern-board.mjs';
import {surface,arrived,transition,destination} from './pattern-actions.mjs';
import {route,site} from './pattern-route.mjs';

const pose=t=>t&&[t.x,t.y,t.n,t.d];
const same=(a,b)=>a&&b&&pose(a).join()===pose(b).join();
const released=(m,g)=>m.gates.reduce((a,z,i)=>a|
  (z.seal.every(([x,y])=>g[y][x]!==z.pin)?1<<i:0),0);
export function interpret(m,c){
  const k=numberOf(c),d=m.axes.indexOf(k)+1;
  if(d)return {d};
  if(k!==6)return;
  const i=m.pads.findIndex(p=>{
    const [x,y]=m.point(p);
    return Math.max(Math.abs(c.data.x-x),Math.abs(c.data.y-y))<m.quantum/2;
  });
  if(i>=0)return {i};
}
export function reading(m,g){
  const a=actor(m,g);
  return {a,mask:register(m,g),open:released(m,g),energy:countGauge(m,g),
    target:a&&preview(m,g,a.n,a)};
}
function newlyAvailable(m,g){
  for(const t of components(g))if(t.ink===m.charge&&t.rectangular&&t.w===t.h&&t.w===m.unit/2&&
    m.gates.some(z=>z.x<=t.x&&z.y<=t.y&&t.x+t.w<=z.x+z.w&&t.y+t.h<=z.y+z.h)&&
    !m.items.some(v=>v.x===t.x&&v.y===t.y))m.items.push(t);
}
export class DrawnControls extends Investigation{
  constructor(k){super(k,'drawn-controls')}
  recognize(b){
    if(![1,2,3,4,6].every(d=>licensed(b,d)))return;
    const m=patternBoard(b.rows,this.experience);
    if(!m)return;
    m.history=[];
    m.energy=countGauge(m,m.initial);
    return surface(m);
  }
  decide(m,b){
    if(m.stop)return;
    if(!m.plan){
      m.plan=route(m,b.left);
      m.index=0;
    }
    const op=m.plan?.path[m.index];
    if(!op)return;
    const z=transition(m,m.s,op),s=z.s;
    const command=op.d?act(m.axes[op.d-1]):click(m.point(m.pads[op.i]));
    const law=m.cards.length>1&&m.stops.length?'bridge':op.d||z.card?'match-pose':'correspondence';
    return {law,command,strength:.99,cost:m.plan.path.length-m.index,
      evidence:{pose:pose(m.s),recipe:z.card?.mask,pencil:m.s.mask,energy:m.energy,
        exposed:m.items.length,explored:m.plan.seen,
        preconditions:m.plan.chain.filter(t=>t.at>m.index).map(t=>[t.effect,pose(t.before),t.after.open]),
        preview:destination(m,m.s)},
      forecast:{pose:pose(s),pencil:s.mask,opened:s.open,meaning:z.card?.effect,
        uptake:s.taken!==m.s.taken,credit:arrived(m,s)}};
  }
  foresee(m,b,c){
    m.choice=undefined;
    const op=interpret(m,c);
    if(!op)return;
    const z=m.choice=transition(m,m.s,op),{s,card}=z;
    const mapping={laws:['correspondence'],coherences:['C01','C02','C11','C13']};
    const motion={laws:['match-pose'],coherences:['C05','C09','C21','C26']};
    const link={laws:['bridge'],coherences:['C05','C07','C21','C28']};
    const prior=this.experience.get(card?.mask)?.proof;
    const facts=[
      {...mapping,relation:'selected-cells',expect:s.mask,read:v=>v?.mask,
        rival:'each mark is immediately consumed or merely shows a recipe'},
      {...motion,relation:'body-and-heading',expect:pose(s),read:v=>pose(v?.a),
        prior:card?.effect!=='fire'?prior:undefined,
        rival:'the step is unchanged by scale or a blocked direction cannot reorient the emitter'},
      {...link,relation:'goal-enclosure',expect:arrived(m,s),onCredit:true,read:(_,n,w)=>w,
        rival:'producing the last pattern suffices or a smaller footprint cannot finish'}
    ];
    if(m.gates.length)facts.push({...motion,relation:'linked-seals',expect:s.open,
      read:v=>v?.open,prior:card?.effect==='fire'?prior:undefined,
      rival:'a symbol clears every seal regardless of the projectile footprint and intervening material'});
    if(m.stops.length)facts.push({...link,relation:'active-destination',expect:destination(m,s),
      read:v=>v?.target,rival:'the same destination persists independently of size and previous use'});
    if(m.energy<m.initial.length)facts.push({...link,relation:'replenishment',expect:s.taken!==m.s.taken,
      read:v=>v&&v.energy>m.energy,rival:'opening a seal automatically restores energy before collection'});
    return facts;
  }
  perceive(m,b,c,next,credit){
    if(credit||!m.choice)return;
    const g=board(m,next.rows),v=reading(m,g);
    if(same(m.s,v.a)&&m.s.mask===v.mask&&m.s.open===v.open&&m.energy===v.energy&&
      next.film?.length>1){
      const visible=new Set(next.film.map(f=>register(m,board(m,f))));
      v.lesson=m.cards.find(t=>visible.has(t.mask));
    }
    return {...v,g};
  }
  revise(m,b,c,next,credit,own,v,results){
    const z=m.choice;
    if(!z){m.stop=true;return}
    m.history.push({s:m.s,energy:m.energy,count:m.items.length});
    if(credit)return;
    if(!v?.a){m.stop=true;return}
    if(v.lesson){
      // A transient complete form followed by a return to the old
      // register is a demonstration. The intended command is still due.
      m.demonstrated=v.lesson.mask;
      return;
    }
    const valid=results.every(t=>t.matched!==false);
    const proof=results.find(r=>r.matched&&r.relation===(z.card?.effect==='fire'?'linked-seals':'body-and-heading'))?.proof;
    if(valid&&z.card&&proof&&(!same(m.s,z.s)||m.s.open!==z.s.open))
      this.experience.set(z.card.mask,{effect:z.card.effect,proof});
    if(m.s.open!==v.open)newlyAvailable(m,v.g);
    m.energy=v.energy;
    m.s={...z.s,...v.a,open:v.open,mask:v.mask,
      target:v.a.n===m.unit&&v.target>=0?v.target:z.s.target};
    if(!own||!valid)m.plan=undefined;
    else m.index++;
    if(!valid&&z.card){
      const prior=this.experience.get(z.card.mask);
      if(prior)this.experience.delete(z.card.mask);
      // Exclude the failed physical execution at this pose only.
      (m.failed??=new Set()).add(site(m.history.at(-1).s,z.card));
    }
  }
  restore(m,b,op){
    if(op?.host!=='undo'||!m.history.length)return false;
    const z=m.history.pop(),v=reading(m,board(m,b.rows));
    if(!same(v.a,z.s)||v.mask!==z.s.mask||v.open!==z.s.open||v.energy!==z.energy)return false;
    m.items.length=z.count;
    m.s=z.s;m.energy=z.energy;m.stop=false;m.plan=undefined;
    return true;
  }
}
