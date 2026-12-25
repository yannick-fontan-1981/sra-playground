import {Investigation,act,click,licensed,numberOf} from './law-program.mjs';
import {board} from './terrain-panel.mjs';
import {layeredPosts,postState} from './layered-posts.mjs';
import {compileTransfers,transaction,supportingRole,stamp,tops} from './ordered-transactions.mjs';

const acquire={laws:['preparation'],coherences:['C04','C07','C21']};
const access={laws:['reservation'],coherences:['C06','C21','C28']};
const nest={laws:['recursion'],coherences:['C07','C19','C21']};
const keep={laws:['credit'],coherences:['C10','C13','C24']};
const point=(m,i)=>m.point([m.posts[i].x,m.bottom]);
const legalSource=(m,c)=>m.posts.findIndex(t=>{
  const [x,y]=m.point([t.l,m.top]),[u,v]=m.point([t.r,m.bottom]);
  return c.data.x>=Math.min(x,u)&&c.data.x<=Math.max(x,u)&&
    c.data.y>=Math.min(y,v)&&c.data.y<=Math.max(y,v);
});
export class TransferHierarchy extends Investigation{
  constructor(k){super(k,'transfer-hierarchy');this.patterns=new Map()}
  recognize(b){
    if(!licensed(b,6))return;
    const m=layeredPosts(b.rows);
    if(!m)return;
    m.history=[];
    return m;
  }
  decide(m,b){
    if(m.stop)return;
    if(!m.plan){
      m.plan=compileTransfers(m,m.s,this.patterns,b.left);
      m.cursor=0;
    }
    if(!m.plan){
      if(!licensed(b,7)||stamp(m.s)===stamp(m.initial))return;
      const after=compileTransfers(m,m.initial,this.patterns,b.left-1);
      if(!after)return;
      return {command:act(7),law:'credit',strength:.995,cost:1+after.actions.length,
        evidence:{reason:'insufficient placements to recover the foundation',consumed:m.s.spent,
          remaining:m.meter.w-m.s.spent,rebuild:after.transfers}};
    }
    const {actions,proof,finite}=m.plan;
    const i=actions[m.cursor],z=transaction(m,m.s,i);
    return {command:click(point(m,i)),law:z.kind==='select'?'preparation':'reservation',
      strength:.995,cost:actions.length-m.cursor,
      evidence:{order:m.sizes,required:m.target,arrangement:supportingRole(m,m.s),
        decomposition:proof??null,minimumTransfers:finite,remaining:m.meter.w-m.s.spent},
      forecast:{event:z.kind,held:z.s.held,exposed:tops(z.s),spent:z.s.spent,accepted:z.won}};
  }
  foresee(m,b,c){
    const reset=numberOf(c)===7,i=reset?-1:numberOf(c)===6?legalSource(m,c):-1;
    m.pending=undefined;
    if(i<0&&!reset)return;
    const z=transaction(m,m.s,i);
    m.pending=z;
    const proof=m.plan?.proof;
    const prior=proof?.uses.map(k=>this.experience.get('pattern/'+k)).find(Boolean);
    return [
      {...acquire,relation:'persistent-source',expect:z.s.held,onCredit:true,read:v=>v?.held,
        prior:this.experience.get('select'),rival:'first contact moves the material or an invalid destination drops it'},
      {...access,relation:'accessible-surfaces',expect:tops(z.s),onCredit:true,read:v=>v&&tops(v),
        prior:this.experience.get('tops'),rival:'every visible member is independently movable'},
      {...nest,relation:'ordered-subassemblies',expect:z.s.stacks,onCredit:true,read:v=>v?.stacks,prior,
        rival:'a whole prefix travels together or a renamed subproblem changes the ordering rule'},
      {...access,relation:'foundation-requirements',expect:supportingRole(m,z.s),onCredit:true,
        read:v=>v&&supportingRole(m,v),rival:'every arrival at the final support advances its permanent foundation'},
      {...keep,relation:'committed-transfers',expect:z.s.spent,onCredit:true,read:v=>v?.spent,
        prior:this.experience.get('count'),rival:'all commands consume transfers and a reset keeps earlier deposits'},
      {...keep,relation:'ordered-completion',expect:z.won,onCredit:true,read:(_,n,w)=>w,
        rival:'the largest member or the last free transfer is sufficient without the smaller members'}
    ];
  }
  perceive(m,b,c,n,credit){
    const image=credit?n.film?.[0]:n.rows;
    if(image)return postState(m,board(m,image));
  }
  revise(m,b,c,n,credit,own,v,checks){
    const z=m.pending,prior=m.plan?.proof;
    if(z&&v&&stamp(z.s)===stamp(v))for(const t of checks)if(t.matched){
      if(t.relation==='persistent-source'&&z.kind==='select')this.experience.set('select',t.proof);
      if(t.relation==='accessible-surfaces'&&z.kind==='place')this.experience.set('tops',t.proof);
      if(t.relation==='committed-transfers'&&z.kind==='place')this.experience.set('count',t.proof);
      if(t.relation==='ordered-subassemblies'&&credit&&prior)this.experience.set('pattern/'+prior.key,t.proof);
    }
    if(credit)return;
    m.history.push(m.s);
    if(!v){
      m.stop=true;
      if(own)return {blocked:true,learned:true,back:1,reason:'ambiguous layer after contact'};
      return;
    }
    m.s=v;
    if(!own||!z||stamp(z.s)!==stamp(v)||z.kind==='restart'||z.kind==='overflow')m.plan=undefined;
    else m.cursor++;
  }
  restore(m,b,op){
    if(op?.host!=='undo')return false;
    const q=postState(m,board(m,b.rows)),last=m.history.pop();
    if(!last||!q||stamp(last)!==stamp(q))return false;
    m.s=q;m.plan=undefined;m.stop=false;
    return true;
  }
}
