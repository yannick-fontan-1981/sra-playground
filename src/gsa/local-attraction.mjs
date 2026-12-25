import {Investigation,click,licensed,numberOf} from './law-program.mjs';
import {board} from './terrain-panel.mjs';
import {attractionField,population} from './attraction-field.mjs';
import {calibrate,equivalent,reached,receiving,simulate} from './attraction-dynamics.mjs';
import {attractionSearch,outcome,stamp} from './attraction-search.mjs';

const local={laws:['preparation'],coherences:['C01','C09','C11','C21']};
const stock={laws:['reservation'],coherences:['C04','C06','C07','C27']};
const lower={laws:['substitution'],coherences:['C09','C12','C19','C21']};
const joint={laws:['joint'],coherences:['C06','C07','C12','C23']};
const form=s=>[s.blocks.map(t=>t.k),s.mobiles.map(t=>t.k)];
const receivers=(m,s)=>[s.blocks,s.mobiles].map(a=>a.map(t=>receiving(m,t)));
const signature=s=>[equivalent(s.blocks),equivalent(s.mobiles)];
function inverse(m,{x,y}){
  const [u,v]=m.basis.swap?[y,x]:[x,y];
  return {x:m.basis.reverseX?m.w-1-u:u,y:m.basis.reverseY?m.h-v:v};
}
export function lastPopulation(m,next,credit,ticks){
  // A win can interrupt the movement. Inspect the announced instant
  // in the old scene, never the next population after the transition.
  const g=credit?next.film?.[ticks]:next.rows;
  const seen=g&&population(m,board(m,g));
  // Loss of every pixel is not evidence of destruction. A later
  // separation or a rollback is needed to recover the hidden state.
  if(seen&&m.s.mobiles.length&&!seen.mobiles.length)seen.occluded=true;
  return seen;
}
export class LocalAttraction extends Investigation{
  constructor(k){super(k,'local-attraction');this.memory=[]}
  recognize(b){
    if(!licensed(b,6)||b.o.available_action_refs.some(t=>t!=='ACTION6'&&t!=='ACTION7'))return;
    const m=attractionField(b.rows,this.memory);
    if(!m)return;
    m.templates.forEach((shape,i)=>{if(shape)this.memory[i]=shape});
    m.history=[];m.banned=new Set();
    return calibrate(m);
  }
  decide(m,b){
    if(m.stop)return;
    if(!m.plan){
      m.plan=attractionSearch(m,b.left)??attractionSearch(m,b.left,128,true);
      m.index=0;
    }
    const p=m.plan?.path[m.index];
    if(!p)return;
    const z=simulate(m,m.s,p);
    m.choice={p,z};
    const candidates=[m.s.blocks,m.s.mobiles].map((v,i)=>v.flatMap((t,j)=>reached(m,t,p,!!i)?[j]:[]));
    const law=m.s.blocks.some(t=>t.k>Math.max(...m.orders[0]))?'substitution':
      m.orders[1].length?'joint':m.s.blocks.length>1?'reservation':'preparation';
    return {law,command:click(m.point([p.x,p.y])),cost:m.plan.path.length-m.index,strength:.99,
      evidence:{demand:m.orders,stock:form(m.s),affected:candidates,
        event:z.events,examined:m.plan.tests,centres:m.zones},
      forecast:{types:form(z.s),at:receivers(m,z.s),cut:z.ticks,credit:z.won}};
  }
  foresee(m,b,c,own){
    m.awaited=undefined;
    if(numberOf(c)!==6)return;
    const p=own?m.choice.p:inverse(m,c.data);
    if(p.y<m.top||p.y>=m.h)return;
    const z=own?m.choice.z:simulate(m,m.s,p);
    m.awaited={p,z};
    const facts=[
      {...local,relation:'attracted-squares',expect:z.s.blocks,onCredit:true,read:v=>v?.blocks,
        prior:this.experience.get('reach'),
        rival:'the click moves a single nearest square, independently of its footprint'},
      {...stock,relation:'product-families',expect:form(z.s),onCredit:true,read:v=>v&&!v.occluded?form(v):undefined,
        prior:this.experience.get('pair'),
        rival:'any number of co-located neighbours can be combined into one product'},
      {...lower,relation:'remaining-equivalents',expect:signature(z.s),onCredit:true,read:v=>v&&!v.occluded?signature(v):undefined,
        prior:this.experience.get('impact'),
        rival:'an encounter always preserves the value of the stock as in a pairwise merger'},
      {...joint,relation:'simultaneous-arrivals',expect:receivers(m,z.s),onCredit:true,read:v=>v&&!v.occluded?receivers(m,v):undefined,
        rival:'a previously reached region retains its beneficiary when another body moves'},
      {...local,relation:'joint-goal',expect:z.won,onCredit:true,read:(_,n,w)=>w,
        rival:'all regions have to be filled, each exclusively, with no spare resources'}
    ];
    if(m.s.mobiles.length)facts.push({...joint,relation:'drift-and-impulse',expect:z.s.mobiles,
      prior:this.experience.get('pursuit'),onCredit:true,read:v=>v?.occluded?undefined:v?.mobiles,
      rival:'an unselected mobile stays put and a selected mobile stops exactly at the click'});
    return facts;
  }
  perceive(m,b,c,next,credit){
    return lastPopulation(m,next,credit,m.awaited?.z.ticks);
  }
  revise(m,b,c,next,credit,own,v,results){
    if(v?.occluded)v=undefined;
    const pending=m.awaited;
    const before=m.s;
    if(!credit){
      if(numberOf(c)===7&&v&&m.history.length&&stamp(v)===stamp(m.history.at(-1)))m.history.pop();
      else m.history.push(before);
    }
    if(!pending){
      m.s=v??m.s;m.stop=!v;m.plan=undefined;
      return;
    }
    const {p,z}=pending;
    const hit=z.events.some(t=>t.kind==='demotion');
    for(const r of results)if(r.matched){
      if(r.relation==='attracted-squares'&&stamp(before)!==stamp(z.s))this.experience.set('reach',r.proof);
      if(r.relation==='product-families'&&z.events.some(t=>t.kind.endsWith('pair')))
        this.experience.set('pair',r.proof);
      if(r.relation==='remaining-equivalents'&&hit)this.experience.set('impact',r.proof);
      if(r.relation==='drift-and-impulse')this.experience.set('pursuit',r.proof);
    }
    if(credit)return;
    const mismatch=!v||results.some(t=>t.matched===false);
    if(!own||mismatch)m.plan=undefined;
    if(mismatch)m.banned.add(outcome(before,p));
    if(!v){
      m.stop=true;
      if(own)return {learned:true,blocked:true,back:1,reason:'ambiguous debris after contact'};
      return;
    }
    m.s=v;
    if(own&&!mismatch)m.index++;
    if(mismatch&&own&&stamp(v)!==stamp(before)){
      const repair=attractionSearch(m,next.left);
      if(!repair)return {learned:true,blocked:true,back:1,reason:'the returned stock has no forecast continuation'};
      m.plan=repair;m.index=0;
    }
  }
  restore(m,b,op){
    if(op?.host!=='undo'||!m.history.length)return false;
    const s=m.history.pop(),v=population(m,board(m,b.rows));
    if(!v||stamp(v)!==stamp(s))return false;
    m.s=s;m.stop=false;m.plan=undefined;
    return true;
  }
}
