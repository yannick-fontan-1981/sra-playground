import {Investigation,licensed,numberOf} from './law-program.mjs';
import {board} from './terrain-panel.mjs';
import {flowField,sample} from './flow-field.mjs';
import {diffuse,move,press,schematic} from './flow-network.mjs';
import {design} from './flow-design.mjs';

const preparation={laws:['preparation'],coherences:['C05','C07','C21']};
const combined={laws:['joint'],coherences:['C05','C07','C22','C23']};
const remedy={laws:['alternative'],coherences:['C11','C13','C17','C28']};
const sort=a=>a.sort((x,y)=>x-y);
const key=s=>String.fromCharCode(...s.pos);
const same=(a,b)=>a.join()===b.join();
export function silhouette(m,s){
  const part=m.bodies[s.focus],q=s.pos[s.focus];
  const active=part.mask.filter(j=>j!==part.source).map(j=>q+j);
  const union=new Set();
  for(const [i,t]of m.bodies.entries())for(const d of t.mask)union.add(s.pos[i]+d);
  return {active:sort(active),union:sort([...union])};
}
export function refocus(m,s,after){
  const matches=[];
  for(let i=0;i<m.bodies.length;i++){
    const candidate=silhouette(m,{...s,focus:i});
    if(same(candidate.active,after.active)&&same(candidate.union,after.union))matches.push(i);
  }
  return matches;
}
function shape(m,g){
  const c=sample(m,board(m,g));
  return {active:c.flatMap((v,q)=>v===m.selected?[q]:[]),
    union:c.flatMap((v,q)=>v!==m.fixed[q]?[q]:[])};
}
function peer(m,c){
  const id=numberOf(c),d=m.axes.indexOf(id)+1;
  if(d)return {d};
  if(id===5)return {release:true};
  if(id!==6)return;
  const {x,y}=c.data,width=m.w*m.n+2*m.o;
  const [u,v]=m.basis.swap?[y,x]:[x,y];
  const column=Math.floor(((m.basis.reverseX?width-1-u:u)-m.o)/m.n);
  const row=Math.floor(((m.basis.reverseY?width-1-v:v)-m.o)/m.n);
  if(column>=0&&column<m.w&&row>=0&&row<m.w)return {q:row*m.w+column};
}
export function trace(m,movie,length){
  const growth=[],capture=[],marks=new Set();
  if(!movie||movie.length<length)return;
  for(let j=0;j<length;j++){
    const frame=sample(m,board(m,movie[j]));
    const fresh=[];
    for(let q=0;q<frame.length;q++){
      if(marks.has(q)&&frame[q]!==m.dye)return;
      if(frame[q]===m.dye&&!marks.has(q)){
        marks.add(q);fresh.push(q);
      }
    }
    growth.push(fresh);
    capture.push(m.cups.reduce((a,t,k)=>t.mask.every(q=>frame[q]!==t.ink&&frame[q]===frame[t.mask[0]])?a|1<<k:a,0));
  }
  return {growth,capture};
}
export class AccretingFlow extends Investigation{
  constructor(k){super(k,'accreting-flow')}
  recognize(b){
    if(![1,2,3,4,5,6].every(d=>licensed(b,d)))return;
    const m=flowField(b.rows,this.prior);
    if(!m)return;
    m.history=[];m.rejected=new Set();
    return schematic(m);
  }
  decide(m,b){
    if(m.stop)return;
    if(!m.plan){
      m.plan=design(m,b.left)??design(m,b.left,360);
      m.index=0;
    }
    if(!m.plan)return;
    // At the first recoverable opportunity discriminate a moving
    // token from an accretive process. A later scene can reuse this.
    let op=m.plan.path[m.index],cost=m.plan.path.length-m.index;
    if(!op)return;
    if(!m.index&&!this.experience.has('growth')&&!m.calibrated&&
        (b.canReset||b.canUndo)&&cost+2<=b.left&&!op.release){
      const first=diffuse(m,m.s);
      if(first.leaks&&!first.unsupported.length){op={release:true,sample:true};cost++}
    }
    const s=move(m,m.s,op),flow=op.release?diffuse(m,s):m.plan.prediction;
    const law=op.sample?'alternative':m.bodies.length>1?'joint':'preparation';
    m.chosen=op;
    return {command:press(m,m.s,op),law,strength:.99,cost,
      evidence:{origins:m.seeds,receivers:m.cups.map(t=>[t.hole,t.d]),moving:s.focus,
        arrangements:m.plan.count,chain:m.plan.chain,probe:!!op.sample},
      forecast:{pose:s.pos,captured:flow.caught,leaks:flow.leaks,splits:flow.splits,turns:flow.turns,
        credit:!!op.release&&flow.won}};
  }
  foresee(m,b,c,own){
    m.pending=undefined;
    const op=own?m.chosen:peer(m,c);
    if(!op)return;
    const s=move(m,m.s,op),projection=silhouette(m,s);
    const z=m.pending={s,op,projection};
    if(!op.release)return [
      {...preparation,relation:'addressed-mask',expect:projection.active,read:v=>v?.active,
        prior:this.experience.get('address'),
        rival:'a direction acts on the source or on the initial selection only'},
      {...combined,relation:'occupied-union',expect:projection.union,read:v=>v?.union,
        rival:'overlap is forbidden, merges both controls or detaches the source cap'},
      {...remedy,relation:'no-spontaneous-release',expect:false,onCredit:true,read:(_,n,w)=>w,
        rival:'the flow begins as soon as the openings are visually aligned'}
    ];
    const r=z.flow=diffuse(m,s,true);
    if(r.unsupported.length)return;
    const tests=[
      {...combined,relation:'accretive-fronts',expect:r.snapshots.map(t=>t.newCells),onCredit:true,
        read:v=>v?.film?.growth,prior:this.experience.get('growth'),
        rival:'the old trail disappears, or every deflection changes the heading permanently'},
      {...preparation,relation:'reception-times',expect:r.snapshots.map(t=>t.caught),onCredit:true,
        read:v=>v?.film?.capture,rival:'touching the outside of a receiver is sufficient'},
      {...combined,relation:'closed-distribution',expect:r.won,onCredit:true,read:(_,n,w)=>w,
        rival:'one capture or a complete set of captures with a leak suffices'}
    ];
    if(!r.won)tests.push(
      {...remedy,relation:'dissipation',expect:projection.union,onCredit:true,read:v=>v?.union,
        rival:'a failed release consumes the devices or resets the arrangement'},
      {...remedy,relation:'recoverable-focus',expect:true,onCredit:true,read:v=>v?.candidates?.length>0,
        rival:'returning to edit mode leaves no identifiable adjustable component'});
    return tests;
  }
  perceive(m,b,c,next,credit){
    if(!m.pending)return;
    const n=m.pending.flow?.snapshots.length;
    const film=n?trace(m,next.film,n):undefined;
    if(credit)return {film};
    const after=shape(m,next.rows);
    return {...after,film,candidates:refocus(m,m.pending.s,after)};
  }
  revise(m,b,c,next,credit,own,v,results){
    const z=m.pending;
    if(!z){m.stop=true;return}
    m.history.push(m.s);
    for(const t of results)if(t.matched){
      if(t.relation==='addressed-mask')this.experience.set('address',t.proof);
      if(t.relation==='accretive-fronts')this.experience.set('growth',t.proof);
    }
    if(z.flow&&next.film?.length){
      const c=sample(m,board(m,next.film[0]));
      for(const [i,t] of m.bodies.entries()){
        const k=t.corner?'elbow':'bar';
        if(m[k]==null)m[k]=c[z.s.pos[i]+t.mask[0]];
      }
    }
    this.prior={selected:m.selected,bar:m.bar,elbow:m.elbow};
    if(credit)return;
    if(z.op.release)m.calibrated=true;
    // Release can reassign the active mask without changing the
    // arrangement. Identify it before deciding on repair or undo.
    if(z.op.release&&v?.candidates?.length===1){
      if(v.candidates[0]!==z.s.focus)m.plan=undefined;
      z.s={...z.s,focus:v.candidates[0]};
    }else if(z.op.release||!v||!same(v.active,z.projection.active)||!same(v.union,z.projection.union)){
      m.stop=true;
      if(own)return {learned:true,blocked:true,back:1,reason:'unexpected configuration after adjustment or dissipation'};
      return;
    }
    m.s=z.s;
    if(z.op.release){
      m.rejected.add(key(z.s));
      if(!z.op.sample||results.some(t=>t.matched===false))m.plan=undefined;
      return;
    }
    if(own)m.index++;else m.plan=undefined;
  }
  restore(m,b,control){
    if(control?.host!=='undo'||!m.history.length)return false;
    const s=m.history.pop(),v=shape(m,b.rows),expected=silhouette(m,s);
    if(!same(v.active,expected.active)||!same(v.union,expected.union))return false;
    m.s=s;m.stop=false;m.plan=undefined;
    return true;
  }
}
