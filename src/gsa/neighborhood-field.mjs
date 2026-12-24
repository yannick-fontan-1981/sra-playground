import {Investigation,act,numberOf,licensed,click} from './law-program.mjs';
import {neighborhoodBoard,center,neighbors,signature,observeZone} from './neighborhood-view.mjs';
import {layoutRoute,accepts} from './neighborhood-route.mjs';

const ordered=s=>[...s].sort((p,q)=>p-q);
export function stepField(m,action){
  const filled=new Set(m.filled),id=numberOf(action);
  let selected=m.selected;
  if(id===6){
    const {x,y}=action.data;
    const p=ordered(filled).find(p=>center(m,p).every((v,i)=>Math.abs(v-[x,y][i])<=m.n/2));
    if(p==null)return;
    selected=p;
  }else if(selected!=null){
    const q=neighbors(m,selected)[m.axes.indexOf(id)];
    if(q!=null&&!filled.has(q)){
      filled.delete(selected);filled.add(q);selected=q;
    }
  }else return;
  return {selected,filled};
}

const influence=(m,active,q)=>neighbors(m,q).filter(p=>active.includes(p));
export class NeighborhoodField extends Investigation {
  constructor(k){super(k,'neighborhood-field');this.knowledge=new Map()}
  learn(m,ref){
    let changed=false;
    for(const [p,ink] of m.items){
      const k=signature(m,m.filled,p),prior=this.knowledge.get(k);
      if(prior?.ink===ink)continue;
      const witness={kind:'visible-neighbors',ref,p,ink,adjacent:neighbors(m,p).filter(q=>m.filled.has(q))};
      if(prior){
        this.k.justify(prior.claim,false,witness);
        changed=true;
      }
      const claim=this.k.expect({subject:k,relation:'renders',object:ink,scope:this.name,
        alternative:'intrinsic appearance persists regardless of adjacency'});
      this.knowledge.set(k,{ink,claim,proof:this.k.justify(claim,true,witness)});
      if(m.plan?.palette.has(k)&&m.plan.palette.get(k)!==ink)changed=true;
      m.plan?.palette.set(k,ink);
    }
    return changed;
  }
  recognize(b){
    if(![1,2,3,4,6].every(id=>licensed(b,id)))return;
    const m=neighborhoodBoard(b.rows);
    if(!m)return;
    m.knowledge=this.knowledge;
    this.learn(m,b.o.observation_ref);
    return m;
  }
  decide(m,b){
    if(m.lost)return;
    m.plan??=layoutRoute(m,b.left);
    if(!m.plan?.moves.length)return;
    const {offset,suppliers,active,fixed,options,moves,palette,demands}=m.plan;
    const t=moves[0],command=t.select!=null?click(center(m,t.select)):act(m.axes[t.d-1]);
    const projection=stepField(m,command);
    if(!projection)return;
    const edges=suppliers.map(q=>[q,influence(m,active,q)]);
    const law=edges.some(([,p])=>p.length>1)?'bridge':edges.length?'transmission':
      active.length>2?'joint':'correspondence';
    return {command,cost:moves.length,strength:0.989,law,
      forecast:{selected:projection.selected,complete:accepts(m,projection.filled,palette)},
      evidence:{purpose:'realize-joint-neighborhood',offset,fixed,edges,demands,options,
        possible:[...palette].filter(([k])=>!m.knowledge.has(k)),remaining:moves.length}};
  }
  foresee(m,b,action){
    const t=stepField(m,action);
    if(!t)return;
    const palette=m.plan?.palette??new Map([...m.knowledge].map(([k,v])=>[k,v.ink]));
    const cells=ordered(t.filled),codes=cells.map(p=>signature(m,t.filled,p));
    const defined=cells.filter((p,i)=>palette.has(codes[i]));
    const bridge=m.plan?.suppliers.some(p=>influence(m,m.plan.active,p).length>1);
    const prior=codes.map(k=>m.knowledge.get(k)?.proof).find(Boolean);
    const tests=[{relation:'position-and-focus',expect:[cells,t.selected],onCredit:true,
      read:v=>v&&[ordered(v.filled),v.selected??null],laws:['correspondence','joint'],
      coherences:['C01','C04','C14'],rival:'displace an entire connected cluster'}];
    if(defined.length)tests.push({relation:'adjacency-appearance',
      expect:defined.map(p=>[p,palette.get(signature(m,t.filled,p))]),
      read:v=>v&&defined.map(p=>[p,v.items.get(p)??null]),onCredit:true,prior,
      laws:['correspondence','joint'],coherences:['C01','C04','C13','C16','C07','C14','C27'],
      rival:'only displaced pieces change their color, or count alone determines it'});
    if(m.plan||codes.every(k=>palette.has(k)))tests.push({relation:'influence-before-projection',
      expect:accepts(m,t.filled,palette),onCredit:true,read:(_,n,credit)=>credit,
      laws:['joint',...(m.plan?.suppliers.length?['transmission']:[]),...(bridge?['bridge']:[])],
      coherences:['C07','C14','C27','C05','C09','C24','C28','C06','C19','C21'],
      rival:'count only visible contributors inside a single fixed rectangle'});
    return tests;
  }
  perceive(m,b,action,next,credit){
    if(!credit)return observeZone(m,next.rows);
    for(let i=(next.film?.length??0)-2;i>=0;i--){
      const v=observeZone(m,next.film[i]);
      if(v.items.size===m.items.size&&v.selected!=null&&[...v.filled].some(p=>!m.filled.has(p)))return v;
    }
  }
  revise(m,b,a,next,credit,own,v,checks){
    if(v&&v.items.size===m.items.size){
      Object.assign(m,v);
      const contradicted=this.learn(m,next.o.observation_ref);
      if(!own||contradicted||checks.some(t=>t.matched===false))m.plan=undefined;
      else m.plan.moves.shift();
    }else if(!credit)m.lost=true;
    if(credit)return {objective:'credited'};
    return {learned:!!v};
  }
  restore(m,b){
    const state=observeZone(m,b.rows);
    if(state.items.size!==m.items.size)return false;
    Object.assign(m,state,{lost:false,plan:undefined});
    return true;
  }
}
