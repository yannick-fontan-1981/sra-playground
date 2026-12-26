// Rebind a foreign arrangement. A copy present before any legal move
// on a fresh board contradicts the literal completion threshold. Try
// prolonging its observed differences while keeping the same orbit.
import {unit,by} from './scene.mjs';
import {trellises} from './trellis.mjs';
import {ground,opportunities,contest,defend} from './contests.mjs';

const common=values=>[...by(values,v=>v)].sort(([,a],[,b])=>b.length-a.length)[0];
function letter(word,base){
  const rest=[...word].filter(x=>x!==base);
  if(rest.length*4<=word.length)return;
  return common(rest)[0];
}
function letters(g,s,background){
  const words=g.sample(s);
  const base=background??common(words)[0][0];
  const items=words.map(word=>letter(word,base));
  return {base,items};
}
function aligned(g,board,v){
  for(let i=0;i<board.length;i++){
    if(!board[i])continue;
    const [x,y]=g.p(i),u=g.index([x+v[0],y+v[1]]);
    if(u!=null&&!board[u])return false;
  }
  return true;
}
const complete=(board,paths)=>paths.some(path=>board[path[0]]&&path.every(i=>board[i]===board[path[0]]));
const field=g=>[g.n,g.m,g.through].join('/');

export class Occupation{
  constructor(options={}){this.options=options;this.boundary()}
  boundary(){this.satisfied=new Set();this.failed=false}
  offer(s,menu,rule,local){
    if(!rule||!menu.includes(6)||this.failed)return;
    const all=trellises(s).filter(g=>g.items.length<=100);
    const terms=[...by(all,field).values()].sort((a,b)=>b.length-a.length)[0];
    if(!terms)return;
    const [g]=terms,known=this.known?.field===field(g)?this.known:null;
    const last=terms.some(t=>t.id===local?.id)&&local.responses.at(-1)?.remote===rule.reply?local:null;
    const baseInk=known?.base??last?.empty[0];
    const sets=terms.map(t=>letters(t,s,baseInk));
    if(sets.some(t=>t.base!==sets[0].base))return;
    const colors=sets.map(({items})=>[...new Set(items.filter(Boolean))]);
    if(colors.some(t=>t.length>1+rule.reply))return;
    // A material common to all the initial examples, with enemies
    // absent in at least one, nominates a role before the first trial.
    const possible=colors[0].filter(c=>colors.every(p=>p.includes(c)));
    const role=last&&letter(last.mine,baseInk);
    const self=known?.self??role??(possible.length===1?possible[0]:undefined);
    if(!self||!known&&!role&&terms.length<2)return;
    const boards=sets.map(({items})=>items.map(x=>!x?0:x===self?1:-1));
    const admissible=unit.slice(1).filter(v=>boards.every(a=>aligned(g,a,v)));
    const gravity=known?.gravity??(g.through!=null&&admissible.length===1?admissible[0]:undefined);
    if(gravity&&!admissible.includes(gravity))return;
    let stretch=known?.stretch??0,paths=ground(g,rule.forms,stretch);
    if(!known){
      while(paths.length&&boards.some(a=>complete(a,paths))){
        paths=ground(g,rule.forms,++stretch);
      }
    }
    if(!paths.length)return;
    const stacks=opportunities(g,gravity);
    const alternatives=[];
    for(const [j,t] of terms.entries()){
      if(this.satisfied.has(t.id)||complete(boards[j],paths))continue;
      const trial=contest(boards[j],paths,stacks,rule.reply,this.options);
      if(!trial)continue;
      const q=defend(trial,boards[j],paths,stacks,rule.reply);
      alternatives.push({q,g:t,board:boards[j],base:sets[j].base,self});
      if(q.ready)break;
    }
    const choice=alternatives.sort((a,b)=>Number(b.q.ready)-Number(a.q.ready)||b.q.score-a.q.score)[0];
    if(!choice)return;
    const {q,g:t,board,base}=choice,cell=t.items[q.site];
    const open=terms.filter(u=>!this.satisfied.has(u.id)).length;
    const proposal={field:field(g),self,gravity,stretch,base};
    return {command:{d:6,p:cell.p},g:t,board,proposal,open,cell,rule,
      proof:{law:rule.op,shapes:rule.forms,examples:rule.n,stretch,gravity,
        instances:paths.length,open,reply:rule.reply,...q},terminal:q.ready&&open===1};
  }
  effect(p,n){
    if(!n)return;
    const {self,base}=p.proposal;
    const {items}=letters(p.g,n,base);
    const board=items.map(v=>!v?0:v===self?1:-1);
    const changes=board.flatMap((v,i)=>i!==p.cell.i&&v!==p.board[i]?[i]:[]);
    const response=changes.every(i=>!p.board[i]&&board[i]===-1);
    const reply=response&&changes.length===1?changes[0]:undefined;
    const witness=p.proof.follow?.replies.find(t=>t.i===reply);
    return {placed:board[p.cell.i]===1,response,others:changes.length,reply,
      enabled:witness?.enabled,continuation:witness?.next};
  }
  observe(p,n,credit){
    const observed=this.effect(p,n);
    const {ready}=p.proof;
    const local=observed?.placed&&observed.response&&observed.others===(ready?0:p.rule.reply);
    const matches=!p.proof.follow||ready||!!observed?.continuation;
    const ok=p.terminal?credit:!credit&&local&&matches;
    if(ok)this.known=p.proposal;
    if(ready&&ok)this.satisfied.add(p.g.id);
    if(!ok)this.failed=true;
    return {ok,observed};
  }
}
