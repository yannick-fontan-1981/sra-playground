import {Investigation,click,licensed,numberOf} from './law-program.mjs';
import {board} from './terrain-panel.mjs';
import {pigmentGraph,pigmentState,centre,applyInk,changed,solved,scopes} from './pigment-graph.mjs';
import {pigmentOrder} from './pigment-orders.mjs';

const shape={laws:['correspondence'],coherences:['C01','C02','C13','C20']};
const prep={laws:['preparation'],coherences:['C07','C10','C21','C28']};
const scope={laws:['transmission'],coherences:['C04','C13','C22','C27']};
const hidden={laws:['occlusion'],coherences:['C02','C13','C24']};
const relay={laws:['bridge'],coherences:['C07','C17','C21','C27','C28']};
const same=(a,b)=>a.join()===b.join();
const did=(m,c,q)=>{const [x,y]=m.point(q);return c.data.x===x&&c.data.y===y};
function locate(m,c){
  if(numberOf(c)!==6)return;
  const well=m.wells.find(t=>t.cells.some(q=>did(m,c,q)));
  if(well)return {select:well.value};
  const seed=m.regions.findIndex(t=>t.cells.some(q=>did(m,c,q)));
  if(seed>=0)return {seed};
}
export const stillDue=(m,s,ids)=>ids.filter(i=>m.need[i]!==s.values[i]);
const open=(m,s)=>stillDue(m,s,m.regions.flatMap((t,i)=>t.concealed?[i]:[]));
const bias=['filtered','restricted','connected'];
export class FilteredPainting extends Investigation{
  constructor(k,{borrow=true}={}){super(k,'filtered-painting');this.borrow=borrow;this.loss=new Map(scopes.map(t=>[t,0]))}
  recognize(b){
    if(!licensed(b,6))return;
    const m=pigmentGraph(b.rows,b.o.observation_ref);
    if(m){m.history=[];m.scars=[];m.disputes=new Map(this.loss)}
    return m;
  }
  selectRule(m){
    return bias.slice().sort((a,b)=>m.disputes.get(a)-m.disputes.get(b))[0];
  }
  decide(m,b){
    if(m.stop)return;
    const rule=this.selectRule(m);
    if(!m.plan){
      m.plan=pigmentOrder(m,m.s,rule,this.borrow);
      m.cursor=0;
    }
    const op=m.plan?.path[m.cursor];
    if(!op)return;
    const sel=op.select!=null;
    const t=sel?m.wells.find(w=>w.value===op.select):m.regions[op.seed];
    const z=applyInk(m,m.s,op,rule);
    const alternatives=scopes.map(r=>[r,changed(m.s,applyInk(m,m.s,op,r))]);
    m.choice=op;
    return {command:click(m.point(centre(t))),strength:.994,cost:m.plan.path.length-m.cursor,
      law:sel?'preparation':t.concealed?'occlusion':m.plan.loans.length?'bridge':'transmission',
      evidence:{legend:m.mapping,operation:op,role:t.kind??'well',pockets:t.holes??null,rule,
        alternatives,refutations:Object.fromEntries(m.disputes),loans:m.plan.loans,
        unresolved:open(m,m.s),direct:m.plan.plain,computed:m.plan.path.length},
      forecast:{changed:changed(m.s,z),ink:z.ink,won:solved(m,z)}};
  }
  foresee(m,b,c,own){
    const op=own?m.choice:locate(m,c);
    m.pending=undefined;
    if(!op)return;
    const rule=this.selectRule(m),z=applyInk(m,m.s,op,rule),ids=changed(m.s,z),won=solved(m,z);
    const loans=m.plan?.loans.map(t=>t.seed)??[];
    const spec=new Map(scopes.map(r=>[r,changed(m.s,applyInk(m,m.s,op,r))]));
    m.pending={op,spec,z,ids,arrival:new Map(scopes.map(r=>[r,solved(m,applyInk(m,m.s,op,r))]))};
    const facts=[{...prep,relation:'retained-pigment',expect:z.ink,read:v=>v?.ink,
      prior:this.experience.get('select'),rival:'applying a pigment clears the selection'},
      {...scope,relation:'joint-beneficiaries',expect:ids,read:v=>v&&changed(m.s,v),
        prior:this.experience.get(rule),rival:'the whole current component changes, or propagation stops at each other class'},
      {...shape,relation:'legend-completion',expect:won,onCredit:true,read:(_,n,w)=>w,
        rival:'each disconnected pocket must be treated as an independent shell'}];
    if(op.select!=null)facts.push({...prep,relation:'prepare-without-paint',expect:m.s.values,
      read:v=>v?.values,rival:'selection also recolors the previous focus'});
    else facts.push({...shape,relation:'surface-after-paint',expect:z.values,read:v=>v?.values,
      rival:'painting also fills the voids inside each contour'});
    if(m.regions.some(t=>t.concealed)){
      facts.push({...hidden,relation:'inferred-enclosure',expect:open(m,z),read:v=>v&&open(m,v),
        rival:'the isolated points specify separate solid components, with no surrounding shell'});
      if(!open(m,z).length&&won)facts.push({...hidden,relation:'completion-with-reconstructed-rim',
        expect:true,onCredit:true,read:(_,n,w)=>w,rival:'the inferred exterior needs a distinct visible pigment'});
    }
    if(loans.length)facts.push({...relay,relation:'outstanding-repairs',expect:stillDue(m,z,loans),
      read:v=>v&&stillDue(m,v,loans),rival:'a temporarily useful color also discharges the final obligation'});
    if(ids.length>1&&!same(spec.get('restricted'),ids))
      facts.push({...relay,relation:'across-unchanged-carrier',expect:ids,read:v=>v&&changed(m.s,v),
        rival:'an unchanged region interrupts transmission'});
    return facts;
  }
  perceive(m,b,c,next,credit){
    if(!credit)return pigmentState(m,board(m,next.rows));
  }
  revise(m,b,c,n,credit,own,v,results){
    const old=m.s,p=m.pending;
    if(credit){
      // Completion can distinguish the forecasts even though the old
      // surface has vanished. It does not reveal the winning pixel mask.
      if(p)for(const [rule,won] of p.arrival)if(!won)this.loss.set(rule,this.loss.get(rule)+1);
      return;
    }
    m.history.push(old);
    if(!v){
      m.stop=true;
      if(own)return {blocked:true,learned:true,back:1,reason:'unresolved region after painting'};
      return;
    }
    m.s=v;
    if(p){
      const ids=changed(old,v);
      const receipt=results.find(r=>r.relation==='joint-beneficiaries');
      if(p.op.select!=null&&p.z.ink===v.ink&&v.ink!==old.ink)
        this.experience.set('select',results.find(r=>r.relation==='retained-pigment').proof);
      if(p.op.seed!=null&&ids.length&&ids.every(i=>v.values[i]===old.ink)){
        const split=new Set([...p.spec.values()].map(a=>a.join())).size>1;
        for(const [rule,a] of p.spec){
          if(p.arrival.get(rule)||!same(a,ids)){
            m.disputes.set(rule,m.disputes.get(rule)+1);
            this.loss.set(rule,this.loss.get(rule)+1);
          }else if(split&&receipt.matched)this.experience.set(rule,receipt.proof);
        }
      }
    }
    const error=!p||results.some(t=>t.matched===false);
    if(!own||error)m.plan=undefined;else m.cursor++;
    if(error&&own&&!solved(m,v)&&!pigmentOrder(m,v,this.selectRule(m),this.borrow)){
      m.scars.push({from:old,after:v});
      return {blocked:true,learned:true,back:1,reason:'a protected residue cannot be repainted'};
    }
  }
  restore(m,b,op){
    if(op?.host!=='undo')return false;
    const v=pigmentState(m,board(m,b.rows)),prev=m.history.pop();
    if(!v||!prev||!same(prev.values,v.values)||prev.ink!==v.ink)return false;
    m.s=v;m.stop=false;m.plan=undefined;
    return true;
  }
}
