import {Investigation,click,licensed,numberOf} from './law-program.mjs';
import {board} from './terrain-panel.mjs';
import {insetConstraints,carrierState,unmet} from './inset-constraints.mjs';
import {scope,forecast,reconcile,repairs} from './coupled-repair.mjs';

const inset={laws:['correspondence'],coherences:['C01','C02','C04','C07']};
const set={laws:['alternative'],coherences:['C13','C20','C27']};
const joint={laws:['joint'],coherences:['C04','C07','C11','C27']};
const relay={laws:['transmission'],coherences:['C05','C13','C22','C24']};
const theory=m=>m.domain.length>2?set:m.tiles.some(t=>t.marks.length>1)?joint:
  m.tiles.some(t=>t.marks.length)?relay:inset;
const diff=(a,b)=>a.flatMap((v,i)=>v===b[i]?[]:[i]);
const locate=(m,c)=>m.tiles.findIndex(t=>{
  const [x,y]=m.point([t.x,t.y]),[u,v]=m.point([t.x+m.rule.w-1,t.y+m.rule.w-1]);
  return c.data.x>=Math.min(x,u)&&c.data.x<=Math.max(x,u)&&c.data.y>=Math.min(y,v)&&c.data.y<=Math.max(y,v);
});
export class InsetRepair extends Investigation{
  constructor(k){super(k,'inset-repair')}
  recognize(b){
    if(!licensed(b,6))return;
    const m=insetConstraints(b.rows,this.rule);
    if(m)m.history=[];
    return m;
  }
  decide(m){
    if(m.stop)return;
    const z=repairs(m,m.values);
    const i=z?.path[0];
    if(i==null)return;
    const t=m.tiles[i],v=forecast(m,m.values,i);
    const {path,...solution}=z;
    return {command:click(m.point(t.point)),law:theory(m).laws[0],cost:path.length,strength:.996,
      evidence:{source:t.clauses,allowed:t.allowed,domain:m.domain,solution,carriers:m.tiles.length,
        anchors:m.examples.length,absence:m.empty.length,constrained:m.tiles.filter(t=>t.clauses.length).length,
        sign:t.marks,eligible:scope(m,i),old:unmet(m,m.values),models:m.forms.get(t.sign)??[]},
      forecast:{edits:diff(m.values,v),remaining:unmet(m,v)}};
  }
  foresee(m,b,c){
    const i=numberOf(c)===6?locate(m,c):-1;
    m.pending=undefined;
    if(i<0)return;
    const t=m.tiles[i],after=forecast(m,m.values,i),left=unmet(m,after),principle=theory(m);
    m.pending={i,after};
    return [
      {...inset,onCredit:true,relation:'protected-windows',expect:true,read:v=>v&&v.intact&&v.retained&&v.absent,
        prior:this.experience.get('anchor'),rival:'marked neighbours include the protected instructions or erase the marks'},
      {...principle,onCredit:true,relation:'eligible-edits',expect:diff(m.values,after),read:v=>v&&diff(m.values,v.values),
        prior:this.experience.get('scope/'+t.sign),rival:'the button affects only the glyph offsets or only its own value'},
      {...principle,onCredit:true,relation:'successor-values',expect:after,read:v=>v?.values,
        prior:this.experience.get('transition/'+m.domain.join()+'/'+m.values[i]),
        rival:'one click sets the desired value immediately on every affected carrier'},
      {...principle,onCredit:true,relation:'composed-exceptions',expect:left,read:v=>v&&unmet(m,v.values),
        rival:'each sign prescribes a unique value and each window has a separate repair'},
      {...principle,onCredit:true,relation:'simultaneous-repair',expect:!left.length,read:(_,n,w)=>w,
        prior:this.experience.get('complete'),rival:'one complete window or a change at every mismatching position suffices'}
    ];
  }
  perceive(m,b,c,n,credit){
    const g=credit&&n.o?.state!=='WIN'?n.film?.[0]:n.rows;
    if(g)return carrierState(m,board(m,g));
  }
  revise(m,b,c,n,credit,own,v,checks){
    const p=m.pending;
    if(credit){
      const observed=checks.find(q=>q.relation==='simultaneous-repair');
      if(observed?.matched){this.rule=m.rule;this.experience.set('complete',observed.proof)}
      return;
    }
    m.history.push(m.values);
    if(!v||!v.intact||!v.retained||!v.absent){
      m.stop=true;
      if(own)return {blocked:true,learned:true,back:1,reason:'a mark or instruction was changed'};
      return;
    }
    if(p){
      const t=m.tiles[p.i];
      for(const q of checks)if(q.matched){
        if(q.relation==='protected-windows')this.experience.set('anchor',q.proof);
        if(q.relation==='eligible-edits'&&(!t.marks.length||t.within.length===t.marks.length+1))
          this.experience.set('scope/'+t.sign,q.proof);
        if(q.relation==='successor-values'&&m.values[p.i]!==v.values[p.i])
          this.experience.set('transition/'+m.domain.join()+'/'+m.values[p.i],q.proof);
      }
      reconcile(m,m.values,p.i,v.values);
    }
    m.values=v.values;
    if(own&&checks.some(q=>q.matched===false)&&!repairs(m,m.values)?.path.length)
      return {blocked:true,learned:true,back:1,reason:'observed effect invalidated the composed repair'};
  }
  restore(m,b,op){
    if(op?.host!=='undo')return false;
    const v=carrierState(m,board(m,b.rows)),prev=m.history.pop();
    if(!v?.intact||!v.retained||!v.absent||prev?.join()!==v.values.join())return false;
    m.values=v.values;m.stop=false;
    return true;
  }
}
