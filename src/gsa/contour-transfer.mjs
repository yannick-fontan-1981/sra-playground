import {Investigation,act,licensed,numberOf} from './law-program.mjs';
import {traceField,marker,refresh} from './trace-field.mjs';
import {board} from './terrain-panel.mjs';
import {solution} from './trace-cover.mjs';
import {clearView,observed,display,predictions,identify} from './trace-observe.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function choose(m,limit){
  if(m.marks.some(t=>t.ink==null)){
    const d=clearView(m);
    if(d)return {d,why:'reveal',cost:1};
    return;
  }
  if(!m.plan){
    m.plan=solution(m,limit);
    if(!m.plan&&m.reverse==null){
      const mirrored={...m,reverse:true};
      m.plan=solution(mirrored,limit);
      m.assumed=true;
    }
  }
  if(!m.plan)return;
  const {legs}=m.plan,leg=legs[m.s.focus];
  const count=legs.reduce((sum,t)=>sum+t.actions.length,0);
  if(!count)return;
  if(!leg.actions.length)return {d:5,why:'handoff',cost:count+1};
  return {d:leg.actions[0],why:'fit',cost:count};
}
export class ContourTransfer extends Investigation{
  constructor(k){super(k,'contour-transfer');this.prior={}}
  recognize(b){
    if(![1,2,3,4,5].every(id=>licensed(b,id))||licensed(b,6))return;
    const m=traceField(b.rows,this.prior);
    if(!m||m.marks.length>20)return;
    m.history=[];
    return m;
  }
  decide(m,b){
    if(m.stopped)return;
    const a=choose(m,b.left);
    if(!a)return;
    const s=m.s,i=s.focus;
    const options=predictions(m,a.d);
    if(options&&!options.length)return;
    m.bid={...a,options};
    const law=m.blocks.length?'footprint':m.sources.length?'substitution':'correspondence';
    return {law,strength:.99,command:act(a.d===5?5:m.axes[a.d-1]),cost:a.cost,
      evidence:{why:a.why,selected:i,body:s.parts[i],examined:m.plan?.examined,
        assignments:m.plan?.legs.map(t=>({mask:t.mask,pose:t.goal,remaining:t.actions.length})),
        holes:m.marks.filter(t=>t.ink==null).length},
      forecast:options?options.map(t=>({body:t.s.parts[i],badge:t.point,credit:t.credit})):
        {other:true,stationary:true}};
  }
  foresee(m,b,c,own){
    m.pendingOp=undefined;
    const d=numberOf(c)===5?5:m.axes.indexOf(numberOf(c))+1;
    if(!d)return;
    const focus=m.s.focus;
    const geometry={laws:['correspondence'],coherences:['C01','C02','C13','C15']};
    const pigment={laws:['substitution'],coherences:['C01','C06','C19','C27']};
    const deform={laws:['footprint'],coherences:['C05','C11','C18','C21']};
    if(d===5){
      m.pendingOp={d};
      return [
        {...geometry,relation:'another-handle',expect:true,read:v=>v?.focus==null?undefined:v.focus!==focus,
          rival:'the operation rotates the selected body or changes its pigment'},
        {...geometry,relation:'former-strokes-survive',expect:[m.s.parts[focus].ink],read:v=>v?.strokes?.colours,
          rival:'the old body is erased or substituted on a change of focus'}
      ];
    }
    const choices=own?m.bid.options:predictions(m,d);
    if(!choices?.length)return;
    m.pendingOp={d,choices};
    const badge=choices.map(t=>t.point);
    const tests=[
      {...geometry,relation:'complete-coverage',expect:choices[0].credit,onCredit:true,
        read:(_,n,w)=>w,rival:'one fitted contour suffices or all control badges must be centred'},
      {...deform,relation:'envelope-badge',expect:badge,read:v=>v?.p,prior:this.experience.get('move'),
        compare:(actual,expected)=>expected.some(t=>same(t,actual)),
        rival:'the selection dot follows the crossing of the strokes even under restraint'},
      {...pigment,relation:'visible-stroke-pigments',expect:[...new Set(choices.map(t=>t.ink))],
        read:v=>v?.strokes?.colours,prior:this.experience.get('colour'),
        compare:(a,b)=>a.length===1&&b.includes(a[0]),
        rival:'a pigment is picked up only by the badge or touching actors share a pigment'}
    ];
    if(m.blocks.length)tests.push({...deform,relation:'exposed-contour',expect:true,
      read:v=>v?.strokes?v.strokes.agreement===1:undefined,prior:this.experience.get('shape'),
      when:{ref:b.o.observation_ref,poses:choices.map(t=>t.s.parts[focus])},
      rival:'both branches always move or the rectangle loses perimeter at a stop'});
    return tests;
  }
  perceive(m,b,c,next,credit){
    if(credit||!m.pendingOp)return;
    const g=board(m,next.rows);
    const {d,choices}=m.pendingOp;
    if(d===5)return {g,focus:observed(m,m.s,g),strokes:display(m,m.s,g)};
    const best=identify(m,g,choices);
    return {g,p:marker(m,g),best,strokes:best&&display(m,best.s,g)};
  }
  revise(m,b,c,next,credit,own,v,results){
    if(credit)return;
    const op=m.pendingOp;
    if(!v||!op||results.some(t=>t.matched===false)){m.stopped=true;return}
    const s=m.s;
    m.history.push(s);
    if(op.d===5){
      if(v.focus==null){m.stopped=true;return}
      m.s={...s,focus:v.focus};
    }else{
      if(!v.best){m.stopped=true;return}
      m.s=v.best.s;
      if(op.choices.length>1){
        m.reverse=v.best.reverse;
        if(!!m.assumed!==m.reverse)m.plan=undefined;
      }
      if(own&&m.plan)m.plan.legs[s.focus].actions.shift();
      const a=m.s.parts[s.focus],old=s.parts[s.focus];
      for(const r of results)if(r.matched){
        if(r.relation==='envelope-badge')this.experience.set('move',r.proof);
        if(r.relation==='visible-stroke-pigments'&&old.ink!==a.ink)this.experience.set('colour',r.proof);
        if(r.relation==='exposed-contour'&&(a.w!==old.w||a.kind==='cross'&&(a.col!==a.x||a.row!==a.y)))
          this.experience.set('shape',r.proof);
      }
    }
    if(refresh(m,v.g)||!own)m.plan=undefined;
    this.prior={basis:m.basis,floor:m.floor,reverse:m.reverse};
  }
  restore(m,b,control){
    if(control?.host!=='undo'||!m.history.length)return false;
    const s=m.history.pop(),g=board(m,b.rows);
    if(observed(m,s,g)!==s.focus||display(m,s,g)?.agreement!==1)return false;
    m.s=s;m.stopped=false;m.plan=undefined;return true;
  }
}
