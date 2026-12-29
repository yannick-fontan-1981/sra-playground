// Generalize responses across positions and compare complete candidate
// futures. Retain an interface only while its local state is observable.
import {frames} from './lattice.mjs';
import {key,contains,midpoint} from './scene.mjs';
import {mechanisms,solveResponse} from './response-masks.mjs';
export const maskCounts=()=>Object.fromEntries(
  'offers fields addressed fits updates rivals eligible plans computed selected commands matched contradicted exhausted wrongGoals credit remote taught'.split(' ').map(k=>[k,0]));
const same=(a,b)=>a?.length===b.length&&b.every((v,i)=>v===a[i]);
const code=values=>values.join(',');
const neg=t=>t.map(v=>1-v);
function patch(s,[x,y,u,v]){
  const values=[];
  for(let j=y;j<=v;j++)for(let i=x;i<=u;i++){
    const t=s.rows[j]?.[i];
    if(t==null)return;
    values.push(t);
  }
  return code(values);
}
function observe(s,boxes){
  const values=boxes.map(b=>patch(s,b));
  if(values.every(x=>x!=null))return values;
}
function decode(s,m){
  const state=observe(s,m.boxes)?.map(t=>m.alphabet.indexOf(t));
  if(state&&!state.includes(-1))return state;
}
function fields(s){
  const boards=[];
  for(const field of frames(s)){
    if(field.members.length<4||field.members.length>48)continue;
    const coords=field.members.map(t=>({p:field.place(t),box:t.bbox}));
    coords.sort((a,b)=>a.p[1]-b.p[1]||a.p[0]-b.p[0]);
    const points=coords.map(t=>t.p),boxes=coords.map(t=>t.box);
    const before=observe(s,boxes),alphabet=[...new Set(before)];
    if(alphabet.length>2)continue;
    boards.push({points,boxes,alphabet,before,shape:points.map(key).join(';')});
  }
  return boards;
}
function objectives(field,boards){
  const goals=new Map(),{points}=field;
  const add=(values,form,evidence)=>{
    const k=code(values);
    if(!goals.has(k)||goals.get(k).evidence<evidence)goals.set(k,{form,values,evidence});
  };
  for(const peer of boards){
    if(peer===field||peer.shape!==field.shape||peer.alphabet.length!==2)continue;
    const matched=peer.before.map(t=>field.alphabet.indexOf(t)),known=!matched.includes(-1);
    const v=known?matched:peer.before.map(t=>peer.alphabet.indexOf(t));
    add(v,'parallel',known?3:1.6);add(neg(v),'complement',known?1:1.6);
  }
  for(const v of [0,1])add(points.map(()=>v),'uniform',1.2);
  // A periodic continuation needs independent support in both axes.
  if(points.length>=8){
    for(const [form,mask]of [['alternation',([x,y])=>(x+y)%2],
      ['columns',([x])=>x%2],['rows',([,y])=>y%2]]){
      const v=points.map(mask);
      const matches=v.filter((x,i)=>x===field.initial[i]).length;
      if(matches*4>=3*points.length)add(v,form,.9);
      if(matches*4<=points.length)add(neg(v),form,.9);
    }
  }
  return [...goals.values()].sort((a,b)=>b.evidence-a.evidence);
}
const changedAt=(a,b)=>a.flatMap((x,i)=>x===b[i]?[]:[i]);
export function startField(s,n,c,boards=fields(s)){
  if(!c.p||!n||s.w!==n.w||s.h!==n.h)return;
  for(const b of boards){
    const variable=b.boxes.findIndex(box=>contains(box,c.p));
    if(variable<0)continue;
    const after=observe(n,b.boxes),alphabet=[...new Set([...b.before,...after])];
    if(alphabet.length!==2)continue;
    const initial=b.before.map(t=>alphabet.indexOf(t)),values=after.map(t=>alphabet.indexOf(t));
    const changed=changedAt(initial,values);
    if(!changed.length||changed.length===values.length)continue;
    // Uniform swaps preserve a token count and may just be displacement.
    if(changed.length===2&&initial[changed[0]]!==initial[changed[1]])continue;
    Object.assign(b,{initial,alphabet});
    const goals=objectives(b,boards);
    return {field:b,goals,values,history:[{variable,changed,before:initial,after:values}],
      rejected:new Set([code(initial),code(values)]),commands:new Map(),failures:0};
  }
}
export class MaskStudy{
  constructor(counts=maskCounts()){this.counts=counts;this.boundary()}
  boundary(){this.live=undefined;this.breaks=0}
  effect(n,t){return !!n&&same(decode(n,t.field),t.next)}
  propose(s,menu,left){
    const b=this.live,r=this.counts;
    if(!menu.includes(6)||!b||!left||b.failures>=2||!same(decode(s,b.field),b.values))return;
    const {points,boxes}=b.field;
    const contrast=b.history.some(t=>t.changed.length>=3);
    if(!contrast&&new Set(b.history.map(t=>t.variable)).size<2)return;
    r.eligible++;
    if(!b.models){
      b.models=mechanisms(points,b.history);
      r.rivals+=b.models.length;
    }
    if(!b.models.length)return;
    const options=b.goals.filter(t=>!b.rejected.has(code(t.values)));
    const avoid=b.commands.get(code(b.values));
    const {best,plans,computed}=solveResponse(b.models,b.values,options,left,avoid);
    r.plans+=plans;r.computed+=computed;
    if(!best||best.support<.12){r.exhausted++;return}
    const {goal,path,model,agree,next}=best;
    const command={d:6,p:midpoint(boxes[path[0]])};
    const utility=1.3+.2*Math.min(4,b.history.length)+.48*agree+.3*goal.evidence;
    r.offers++;
    return {command,proof:{law:'conditionalSupport',phase:'projection',basis:model.basis,
      operation:model.op,objective:goal.form,alternatives:b.models.length,agree,plans,
      examples:b.history.length,price:path.length},terminal:path.length===1,
      field:b.field,next,utility,suffix:path.length,goal:goal.values};
  }
  observe(s,n,c,credit,t){
    const r=this.counts;
    if(t)r.selected++;
    if(credit||!n){
      if(t&&credit)r.credit++;
      this.boundary();return {ok:!!credit};
    }
    if(!c.p){this.live=undefined;return}
    r.addressed++;
    if(!this.live){
      if(this.breaks>=4)return;
      const boards=fields(s);
      if(!boards.length)return;
      r.fields+=boards.length;
      this.live=startField(s,n,c,boards);
      if(this.live)r.fits++;
      return;
    }
    const b=this.live,variable=b.field.boxes.findIndex(box=>contains(box,c.p));
    const before=decode(s,b.field),after=decode(n,b.field);
    if(!before||!after||!same(before,b.values)||(variable<0&&!same(before,after))){
      if(t)r.contradicted++;
      this.live=undefined;this.breaks++;return {ok:false};
    }
    if(variable<0){r.remote++;return}
    if(!b.commands.has(code(before)))b.commands.set(code(before),new Set());
    b.commands.get(code(before)).add(variable);
    const changed=changedAt(before,after);
    b.history.push({variable,changed,before,after});b.values=after;r.updates++;
    b.models=undefined;
    if(!t)r.taught++;
    const ok=!!t&&same(after,t.next);
    if(t){
      r.commands++;
      r[ok?'matched':'contradicted']++;
      if(!ok)b.failures++;
    }
    for(const goal of b.goals)if(same(after,goal.values)&&!b.rejected.has(code(after))){
      b.rejected.add(code(after));r.wrongGoals++;
    }
    if(!changed.length&&t)b.failures++;
    return {ok};
  }
}
