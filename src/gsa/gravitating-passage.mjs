import {Investigation,act,click,licensed,numberOf} from './law-program.mjs';
import {aperture,scene,aim,touch,row,column} from './drift-panel.mjs';
import {start,drift,tile,registration,acquire,key,neighbors} from './drift-mechanics.mjs';
import {explore,landmarks} from './drift-search.mjs';
import {scaffold} from './drift-scaffold.mjs';

const link=(m,s)=>row(m,s.p)*m.w;
const command=(m,op)=>op.q!=null?click(aim(m,m.v,op.q-link(m,m.s))):act(m.axes[op.dx<0?2:3]);
const control=(m,c)=>{
  const id=numberOf(c);
  if(id===6)return {q:touch(m,m.v,c.data)+link(m,m.s)};
  if(id===7)return {retract:true};
  const dx=m.axes.indexOf(id);
  if(dx>=2)return {dx:dx===2?-1:1};
};
// Test a potential hazard only if the initial line offers a short,
// reversible intervention and sufficient reserve to abandon the branch.
export function discovery(m,left){
  if(m.history.length||left<3*m.w)return;
  const ops=[],step=m.s.g*m.w;
  for(let p=m.s.p+step; ;p+=step){
    const c=tile(m,m.s,p);
    if(c==='G')ops.push({q:p});
    else if(c==='!'&&ops.length&&ops.length*6<left)return {ops,why:'hazard-test'};
    else if(c!=='.'&&c!=='o')return;
  }
}
// Compare common landmarks at the predicted offset, before performing
// registration. The foreground can hide one open support.
export function projected(m,s){
  const expected=[];
  for(const p of m.map.keys()){
    const q=p-link(m,s),y=row(m,q);
    if(y<(s.g<0?-6:-5)||y>(s.g<0?4:5)||p===s.p)continue;
    expected.push([q,tile(m,s,p)]);
  }
  return expected.sort(([a],[b])=>a-b);
}
export function compareStencil(records,prediction){
  return records.length>=4&&records.every(([q,c])=>prediction.some(([u,t])=>u===q&&c===t));
}
export class GravitatingPassage extends Investigation{
  constructor(k){super(k,'gravitating-passage');this.roles=new Map()}
  recognize(b){
    if(!licensed(b,6)||licensed(b,5)||[1,2,3,4].filter(d=>licensed(b,d)).length!==2)return;
    const m=aperture(b.rows,this.roles);
    if(!m||!m.axes.slice(2).every(id=>licensed(b,id)))return;
    this.roles=new Map(m.roles);
    return start(m);
  }
  decide(m,b){
    if(m.unknown)return;
    const inquiry=!this.experience.has('danger')&&b.canReset&&discovery(m,b.left);
    const plan=m.continuation||inquiry||(landmarks(m).seeds.length?scaffold(m,b.left):explore(m,b.left));
    if(!plan?.ops.length)return;
    const op=plan.ops[0],z=drift(m,m.s,op);
    if(!z)return;
    m.plan=plan;
    const law=z.material==='P'?'recursion':z.material==='R'||z.material==='o'?'preparation':
      plan.why==='contact'?'bridge':'occlusion';
    return {command:command(m,op),strength:.994,cost:plan.ops.length,law,
      evidence:{why:plan.why,known:m.map.size,pose:m.s.p,gravity:m.s.g,subject:op,
        target:plan.target,seenDanger:this.experience.get('danger'),route:plan.ops,work:plan.work},
      forecast:{gravity:z.s.g,path:z.path,support:z.support,unseen:!!z.frontier,
        contact:!!z.credit,mortal:!!z.lost}};
  }
  foresee(m,b,c){
    const op=control(m,c),z=op&&drift(m,m.s,op);
    m.intent={op,z};
    if(!z)return;
    const rules={laws:['occlusion','preparation','bridge'],coherences:['C04','C05','C09','C10','C13','C21','C23','C28']};
    const facts=[];
    if(!z.frontier)facts.push({...rules,relation:'contact-consequence',onCredit:true,
      expect:z.credit?'credit':z.lost?'lost':'continue',prior:this.experience.get(z.lost?'danger':'contact'),
      read:(_,n,credit)=>credit?'credit':n.o.state==='GAME_OVER'?'lost':'continue',
      rival:'the crossed glyph is permeable, rewards an approach or blocks without consequence'});
    if(z.frontier)facts.push({...rules,relation:'unseen-continuation',onCredit:true,
      expect:true,read:(_,n)=>n.o.state!=='GAME_OVER',
      rival:'an unseen obstacle intercepts the continuation beyond the edge of the window'});
    if(!z.lost&&!z.credit){
      facts.push({...rules,relation:'retained-column-and-drift',expect:[column(m,z.s.p),z.s.g],
        read:v=>v&&[v.x,v.gravity],prior:this.experience.get(z.material??'drift'),
        rival:'the trigger is permanent or the camera follows a controlled vertical action'});
      if(!z.frontier){
        const stencil=projected(m,z.s);
        facts.push({...rules,relation:'landmarks-after-drift',expect:stencil,
          read:v=>v&&stencil.filter(([q])=>v.terrain.has(q)).map(([q])=>[q,v.terrain.get(q)]),
          compare:compareStencil,rival:'only the actor moves or the next window forgets edits'});
        if(op.q!=null){
          const points=(z.material==='P'?[op.q,...neighbors(m,op.q)]:[op.q])
            .map(p=>p-link(m,z.s)).filter(q=>stencil.some(([r])=>r===q));
          if(points.length)facts.push({laws:z.material==='P'?['recursion']:['preparation'],
            coherences:z.material==='P'?['C01','C11','C22','C27']:['C05','C09','C21','C23'],
            relation:'support-transformation',expect:points.map(q=>tile(m,z.s,q+link(m,z.s))),
            read:v=>v&&points.every(q=>v.terrain.has(q))?points.map(q=>v.terrain.get(q)):undefined,
            rival:'an intervention just erases the selected material, keeping all neighbours unchanged'});
        }
      }
    }
    return facts;
  }
  perceive(m,b,c,n,credit){
    if(credit||n.o.state==='GAME_OVER')return;
    const v=scene(m,n.rows);
    this.roles=new Map(m.roles);
    return v;
  }
  revise(m,b,c,next,credit,own,v,checks){
    const {op,z}=m.intent;
    m.history.push({hash:b.o.frame_hash,s:m.s,v:m.v,op,motion:m.motion});
    m.continuation=undefined;
    if(!z){m.unknown=true;return}
    const event=checks.find(c=>c.relation==='contact-consequence');
    if(event?.matched)this.experience.set(z.lost?'danger':'contact',event.proof);
    if(credit)return {objective:'credited'};
    if(!v){
      m.unknown=true;
      m.rejected.add(key(m.s)+'/'+JSON.stringify(op));
      return {learned:true,blocked:true,back:m.plan?.why==='hazard-test'?m.history.length:1,
        reason:z.lost?'tested contact is lethal':'lost visual registration'};
    }
    const pose=z.retract?{p:z.s.p,wrong:0}:registration(m,m.s,z,v);
    m.motion=z.retract?m.motion?.prior:{before:m.s,prior:m.motion};
    const fresh=acquire(m,z,v,pose);
    const trusted=checks.length&&checks.every(t=>t.matched!==false);
    if(trusted)this.experience.set(z.material??'drift',checks.find(t=>t.matched)?.proof);
    if(own&&trusted&&!z.frontier&&!pose.wrong&&pose.p===z.s.p&&m.plan.ops.length>1&&
      (!fresh||m.plan.why!=='survey'))m.continuation={...m.plan,ops:m.plan.ops.slice(1)};
    return {learned:true,fresh,pose:pose.p,unresolved:z.frontier,conflicts:pose.wrong};
  }
  restore(m,b,c){
    const i=c.host==='reset'?0:m.history.length-1,h=m.history[i];
    if(h?.hash!==b.o.frame_hash)return false;
    m.s=h.s;m.v=h.v;m.motion=h.motion;m.history.length=i;m.unknown=false;m.continuation=undefined;
    return true;
  }
}
