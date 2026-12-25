import {Investigation,licensed,numberOf} from './law-program.mjs';
import {board} from './terrain-panel.mjs';
import {rackField,observe,grip,center} from './rack-field.mjs';
import {command,apply,sequences,marks,fitsGoal,bound} from './rack-motion.mjs';
import {attempt,prepare,rackPlan,stateKey} from './rack-planning.mjs';

const points={laws:['preparation'],coherences:['C02','C04','C21']};
const constraint={laws:['attachment'],coherences:['C06','C07','C08','C25']};
const allocation={laws:['reservation'],coherences:['C02','C06','C19','C27']};
const transfer={laws:['alternative'],coherences:['C03','C11','C13']};
const identity=(m,s)=>s.loc.map(q=>m.tools.flatMap((t,k)=>bound(m,s,k,q)?[k]:[]));
function operation(m,c){
  const d=m.axes.indexOf(numberOf(c))+1;
  if(d)return {d};
  if(numberOf(c)!==6)return;
  for(const [k,t] of m.tools.entries())if(t.free){
    const [x,y]=m.point(center(m,grip(m,t,m.s.a[2*k])));
    if(Math.max(Math.abs(c.data.x-x),Math.abs(c.data.y-y))<m.n/2)return {take:k};
  }
}
function relation(m,s,op,z){
  if(!op.d)return 'choose-grip';
  const axial=(op.d<3)===m.tools[s.focus].v;
  const moved=s.loc.some((q,i)=>z.loc[i]!==q);
  if(stateKey(s)===stateKey(z))return 'blocked';
  if(!axial)return moved?'carry-sideways':'slide';
  const gained=sequences(m,z).flat().length-sequences(m,s).flat().length;
  return gained>0?'pierce':gained<0?'release':moved?'drag':'telescope';
}
function read(m,rows){
  const v=observe(m,board(m,rows));
  if(!v)return;
  return {...v,links:identity(m,v.s)};
}
export class RackAssembly extends Investigation{
  constructor(k){super(k,'rack-assembly')}
  recognize(b){
    if(![1,2,3,4,6].every(d=>licensed(b,d)))return;
    const m=rackField(b.rows);
    if(!m)return;
    m.history=[];
    return prepare(m);
  }
  decide(m,b){
    if(m.stop)return;
    if(!m.plan){
      // Widen only when the surviving partial arrangements cannot finish.
      m.plan=rackPlan(m,b.left)??rackPlan(m,b.left,4096);
      m.index=0;
    }
    const op=m.plan?.path[m.index];
    if(!op)return;
    const s=apply(m,m.s,op),loads=sequences(m,s);
    const law=m.tools.filter(t=>t.free).length>1?'alternative':m.goals.some(t=>!m.tools[t.k].free)?
      'attachment':m.tones.length>m.goals.flatMap(g=>g.want).length?'reservation':'preparation';
    return {command:command(m,m.s,op),law,strength:.99,cost:m.plan.path.length-m.index,
      evidence:{operation:relation(m,m.s,op,s),root:m.s.focus,links:identity(m,m.s),
        allocated:m.goals.map(t=>[t.k,t.want]),doublyRequired:[...m.shared],searched:m.plan.count},
      forecast:{carriers:s.a,loads,focus:s.focus,marks:marks(m,loads),credit:fitsGoal(m,loads)}};
  }
  foresee(m,b,c){
    m.choice=undefined;
    const op=operation(m,c);
    if(!op)return;
    const s=apply(m,m.s,op),loads=sequences(m,s),role=relation(m,m.s,op,s);
    m.choice={op,s,role};
    return [
      {...transfer,relation:'grip-focus',expect:s.focus,read:v=>v?.s.focus,
        prior:this.experience.get('choose-grip'),
        rival:'the first moving grip stays active, even when the other is selected'},
      {...transfer,relation:'carrier-axes',expect:s.a,read:v=>v?.s.a,
        prior:this.experience.get('axes'),
        rival:'the same key always changes the length, even after changing orientation'},
      {...points,relation:'pushed-stock',expect:s.loc,read:v=>v?.s.loc,
        prior:this.experience.get(role),
        rival:'a point of contact always entails a lasting capture or the entire mechanism stops'},
      {...constraint,relation:'simultaneous-supports',expect:identity(m,s),read:v=>v?.links,
        rival:'each piece has one permanent owner and cannot slide off a withdrawing carrier'},
      {...allocation,relation:'ordered-indicators',expect:marks(m,loads),read:v=>v?.highlighted,
        prior:this.experience.get('rank'),
        rival:'each indicator represents an available colour independently of position and support'},
      {...points,relation:'loaded-goal',expect:fitsGoal(m,loads),onCredit:true,read:(_,n,w)=>w,
        rival:'a completed first support suffices or a terminal intersection beyond its last rank forbids credit'}
    ];
  }
  perceive(m,b,c,next,credit){if(!credit)return read(m,next.rows)}
  revise(m,b,c,next,credit,own,v,results){
    const z=m.choice;
    if(credit)return;
    if(!v){m.stop=true;return}
    if(numberOf(c)===7&&m.history.length&&stateKey(m.history.at(-1))===stateKey(v.s))m.history.pop();
    else m.history.push(m.s);
    m.s=v.s;
    const wrong=results.some(t=>t.matched===false);
    if(!own||!z||wrong)m.plan=undefined;
    else m.index++;
    if(!z)return;
    if(wrong){
      (m.refused??=new Set()).add(attempt(m.history.at(-1),z.op));
      return;
    }
    for(const r of results)if(r.matched){
      if(r.relation==='carrier-axes'&&z.op.d&&z.role!=='blocked')this.experience.set('axes',r.proof);
      if(r.relation==='pushed-stock'&&z.role!=='choose-grip')this.experience.set(z.role,r.proof);
      if(r.relation==='grip-focus'&&z.role==='choose-grip')this.experience.set(z.role,r.proof);
      if(r.relation==='ordered-indicators'&&v.highlighted.flat().some(Boolean))this.experience.set('rank',r.proof);
    }
  }
  restore(m,b,control){
    if(control?.host!=='undo'||!m.history.length)return false;
    const s=m.history.pop(),v=read(m,b.rows);
    if(!v||stateKey(v.s)!==stateKey(s))return false;
    m.plan=undefined;m.stop=false;m.s=s;
    return true;
  }
}
