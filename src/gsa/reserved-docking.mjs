import {Investigation,act,licensed,numberOf} from './law-program.mjs';
import {readBasis,orientations} from './visual-axes.mjs';
import {fitPacking,initial,poseKey,route,command,explain,predictPacking} from './packing-system.mjs';
import {intrinsic,readPacking,packingQuestions,measurePacking} from './packing-observation.mjs';

const edge=(p,u,d)=>p.join()+'/'+u+'/'+d;
const search=(m,s,budget)=>route(m.g,s,budget,undefined,m.rejected.size?
  (p,u,d)=>m.rejected.has(edge(p,u,d)):undefined);
export class ReservedDocking extends Investigation{
  constructor(k){super(k,'reserved-docking')}
  recognize(b){
    if(![1,2,3,4,6].every(i=>licensed(b,i)))return;
    const basis=readBasis(b.rows);
    if(!basis?.ticks||basis.reverseX==null)return;
    const {local,point,axes}=orientations(b.rows,basis).next().value;
    const g=fitPacking(local);
    if(!g)return;
    const state=initial(g),observed=measurePacking(g,local);
    if(!observed||poseKey(state)!==poseKey(observed))return;
    return {basis,point,axes,g,state,height:local.length,history:[],cycle:new Map(),rejected:new Set()};
  }
  decide(m,b){
    if(m.stop)return;
    const {g,state:s}=m;
    if(!m.path?.length||m.path.length>Math.min(b.left,s.left))m.path=search(m,s,b.left);
    if(!m.path?.length){
      if(s.left===g.meter.length||!licensed(b,7))return;
      const fresh=search(m,initial(g),b.left-1);
      if(!fresh?.length)return;
      return {law:'budget',command:act(7),cost:fresh.length+1,strength:.998,
        evidence:{remaining:s.left,restored:g.meter.length,fresh:fresh.length,control:s.u}};
    }
    const t=m.path[0],order=explain(g,s,m.path);
    const law=t.select!=null?'budget':t.u===0?'footprint':
      order[0].after.length?'reservation':'preparation';
    const evidence={remaining:s.left,slack:s.left-m.path.length,selected:s.u,positions:s.p,
      goal:g.goal,dock:[...g.gate],mask:g.blocks[0].profile,order};
    return {law,strength:.998,command:command(m,t),cost:m.path.length,evidence,
      forecast:{selected:t.u,poses:t.p,remaining:s.left-1,complete:t.p[0]===g.goal}};
  }
  foresee(m,b,c){
    m.test=intrinsic(m,c);
    m.expected=predictPacking(m,m.test);
    return packingQuestions(m,m.expected).map(q=>({...q,prior:this.experience.get(q.relation)}));
  }
  perceive(m,b,c,n,w){return readPacking(m,m.test,n,w)}
  revise(m,b,c,n,w,own,o,checks){
    const s=m.state;
    m.history.push(s);
    if(m.test.action_ref==='ACTION5'&&o?.immediate?.u>=0){
      const u=o.immediate.u;
      if(!m.expected.selection.includes(u))m.cycle.clear();
      m.cycle.set(s.u,u);
    }
    for(const q of checks)if(q.matched)this.experience.set(q.relation,q.proof);
    if(w)return;
    const t=m.path?.[0];
    m.state=o?.final;
    if(!m.state){m.stop=true;return}
    if(t&&t.u===m.state.u&&t.p.join()===m.state.p.join()&&checks.every(q=>q.matched===true))m.path.shift();
    else m.path=undefined;
    const error=checks.some(q=>q.matched===false);
    if(error&&m.expected.move?.allowed&&m.state.p.join()!==m.expected.poses.join()&&
       o.raw!=='exhausted')m.rejected.add(edge(s.p,s.u,numberOf(m.test)));
    if(own&&error){
      m.stop=!m.rejected.has(edge(s.p,s.u,numberOf(m.test)));
      if(n.canUndo)return {blocked:true,learned:true,back:1,reason:'observed geometry or debit contradicted the plan'};
    }
    return {cycleEdges:m.cycle.size,remaining:m.state.left};
  }
  restore(m,b,op){
    const reset=op?.host==='reset',s=reset?initial(m.g):m.history.pop();
    const {local}=orientations(b.rows,m.basis).next().value,o=measurePacking(m.g,local);
    if(!o||!s||poseKey(s)!==poseKey(o)||s.left!==o.left)return false;
    if(reset)m.history=[];
    m.state=s;m.path=undefined;
    // Keep disconfirmed edges and observed cycle links across a restoration.
    return true;
  }
}
