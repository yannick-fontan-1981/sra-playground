import {act,licensed,Investigation,numberOf} from './law-program.mjs';
import {mirrors,identify,focus,vec,index} from './reflection-grid.mjs';
import {composeCover,layers,residual,slide} from './reflection-cover.mjs';

const count=a=>Math.abs(a[0])+Math.abs(a[1]);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function pointControl(m,s,c){
  let {x,y}=c.data;
  if(m.basis.swap)[x,y]=[y,x];
  if(m.basis.reverseX)x=m.w*m.pitch-x;
  if(m.basis.reverseY)y=m.h*m.pitch-y;
  const q=index(m,Math.floor(x/m.pitch),Math.floor(y/m.pitch));
  if(q<0)return s.selected;
  const id=s.parts.findIndex(t=>t.includes(q));
  return id>=0?id+2:m.movable.find(i=>vec(m,q)[i]===s.axes[i])??s.selected;
}
export class ReflectedAssembly extends Investigation{
  constructor(k){super(k,'reflected-assembly')}
  recognize(b){
    if(![1,2,3,4,5].every(d=>licensed(b,d)))return;
    const m=mirrors(b.rows);
    if(!m)return;
    m.plan=composeCover(m,m.s,b.left);
    if(!m.plan)return;
    m.history=[];m.cycle=new Map();m.skipped=0;
    return m;
  }
  decide(m,b){
    if(m.lost||m.skipped>m.controls.length)return;
    const {s,plan}=m;
    const remaining=m.controls.map(id=>({id,delta:residual(m,s,plan,id)})).filter(t=>count(t.delta));
    if(!remaining.length)return;
    const current=remaining.find(r=>r.id===s.selected);
    const [dx,dy]=current?.delta??[0,0];
    const d=dx<0?3:dx>0?4:dy<0?1:dy>0?2:5;
    const t=layers(m,slide(m,s,d));
    const cost=remaining.reduce((n,t)=>n+count(t.delta)+Number(t.id!==s.selected),0);
    return {command:act(d===5?5:m.directions[d-1]),strength:.986,cost,
      law:s.selected<2?'correspondence':remaining.length>1?'occlusion':'residual',
      evidence:{selected:s.selected,axes:s.axes,plan,remaining,open:layers(m,s).uncovered,
        layers:s.parts,obligations:m.goal.size},
      forecast:{remaining:t.uncovered,credit:!t.uncovered.length,selectionOnly:d===5}};
  }
  foresee(m,b,c){
    const n=numberOf(c),d=n>4?n:m.directions.indexOf(n)+1;
    const s=m.s,t=d===6?{...s,selected:pointControl(m,s,c)}:slide(m,s,d);
    const projected=layers(m,t),transfer=d===5||d===6;
    m.expected={d,t,projected,transfer};
    const laws=['correspondence','occlusion','residual'],coherences=['C02','C03','C04','C06','C07','C11','C13','C15','C21','C27'];
    const tests=[
      {relation:'direct-and-axes',expect:[projected.source,projected.axes],read:v=>v&&[v.source,v.axes],laws,coherences,
        prior:this.experience.get('direct'),
        rival:'the active control rotates or changes another independent component instead of translating a source or axis'},
      {relation:'closure-minus-foreground',expect:projected.echo,read:v=>v?.echo,laws,coherences,
        prior:this.experience.get('closure'),
        rival:'the two reflections are independent with no double reflection or an occluded echo disappears permanently'},
      {relation:'uncovered-support',expect:projected.uncovered,read:v=>v?.uncovered,laws,coherences,
        rival:'a target remains unsatisfied until its last colored pixel disappears'},
      {relation:'cover-credit',expect:!projected.uncovered.length,read:(_,n,credit)=>credit,onCredit:true,laws,coherences,
        rival:'excess material is inadmissible, a duplicate contribution can cover another cell or another terminal is required'}
    ];
    if(transfer){
      const known=d===6?t.selected:m.cycle.get(s.selected);
      const question=known==null;
      tests.push({relation:'control-transfer',expect:question?m.controls.length>1:known,
        read:v=>{
          const id=v&&focus(m,t,v.marks);
          if(id!=null)return question?id!==s.selected:id;
        },laws,coherences,prior:this.experience.get('control'),
        rival:'a stationary transfer leaves the same object under control or follows another selection order'});
    }
    return tests;
  }
  perceive(m,b,c,next,credit){
    if(!credit)return identify(m,next.rows);
  }
  revise(m,b,c,next,credit,own,v,checks){
    if(credit)return {objective:'credited'};
    const {t,d,transfer}=m.expected;
    m.history.push({s:m.s,motion:m.motion,hash:b.o.frame_hash});
    if(!v){m.lost=true;return {learned:false,reason:'cannot separate reflected layers'}}
    if(checks[0].matched&&checks[1].matched&&checks[2].matched&&checks[3].matched){
      this.experience.set('direct',checks[0].proof);
      this.experience.set('closure',checks[1].proof);
      let selected=t.selected;
      if(transfer){
        selected=focus(m,t,v.marks)??m.cycle.get(m.s.selected)??t.selected;
        if(d===5&&selected!==m.s.selected)m.cycle.set(m.s.selected,selected);
        if(checks.at(-1).matched)this.experience.set('control',checks.at(-1).proof);
      }
      m.skipped=transfer?m.skipped+1:0;
      if(d===7)m.motion=m.motion?.prior;
      else if(d<=4&&(!same(m.s.axes,t.axes)||!same(m.s.parts,t.parts)))
        m.motion={before:m.s,prior:m.motion};
      m.s={...t,selected};
      if(d===7)m.skipped=0;
      return {learned:true,open:v.uncovered.length,selected};
    }
    if(same(layers(m,m.s).source,v.source)&&same(layers(m,m.s).echo,v.echo)){
      const id=focus(m,m.s,v.marks);
      if(id!=null&&id!==m.s.selected){
        m.s={...m.s,selected:id};
        return {learned:true,adjusted:'control'};
      }
    }
    m.lost=true;
    if(own)return {learned:true,blocked:true,back:1,reason:'contradicted optical projection'};
  }
  restore(m,b,c){
    const i=c.host==='reset'?0:m.history.length-1,h=m.history[i];
    if(h?.hash!==b.o.frame_hash)return false;
    m.s=h.s;m.motion=h.motion;m.history.length=i;m.lost=false;m.skipped=0;
    return true;
  }
}
