// Complete a partial analogy B -> A using one past episode. A is
// represented as it looked *before* B, so that an inert or missing A can
// itself be the clue. No future command is passed when asking a question.
import {operand,succession} from './argument-memory.mjs';
import {context} from './response-context.mjs';
import {opKey} from './effects.mjs';
import {displacements,sameCommand} from './scene.mjs';

export {situation as circumstance,likeness as similarity};
function situation(previous,s){
  if(!previous)return {opening:true};
  const {scene,c,changed}=previous;
  const {gain,lost,pairs}=displacements(scene,s);
  return {opening:false,changed,before:operand(scene,c).kind,after:operand(s,c).kind,
    category:operand(s,c).type??'point',gain:gain.length,lost:lost.length,moves:pairs.length,
    movement:pairs.length===1?pairs[0].d.join():undefined};
}
const pairs=(v,select)=>Object.entries(v).filter(([k,r])=>r!=null&&(!select||select(k)));
function likeness(entries,t){
  if(!entries.length)return 0;
  let yes=0;
  for(const [k,v]of entries)yes+=Number(t[k]===v);
  return yes/entries.length;
}
const terms=v=>({body:pairs(v,k=>!k.includes('/')),left:pairs(v,k=>k.startsWith('previous/'))});
function example(s,b,a){
  return {role:pairs(operand(s,a)),relation:pairs(succession(s,b,a)),same:sameCommand(b,a),
    channel:a.p?'point':a.d};
}
export function support(s,menu,limit=24){
  const known=new Map(menu.map(t=>[opKey(t),t]));
  if(menu.some(t=>t.p)){
    for(const u of s.objects){
      if(known.size>=limit)break;
      const c={d:6,p:u.point};
      known.set(opKey(c),c);
    }
  }
  return [...known.values()];
}
export function match(lesson,options){
  let value=0,best=[],found=false;
  for(const [i,t]of options.entries()){
    if(lesson.channel!==t.channel||lesson.same!==t.same)continue;
    const h=likeness(lesson.role,t.role),r=likeness(lesson.relation,t.relation);
    const score=(h+r)/2;
    if(!found||score>value+1e-8){value=score;best=[i];found=true}
    else if(Math.abs(score-value)<1e-8)best.push(i);
  }
  return {value,best};
}
export class PairedPurpose{
  constructor({window=96,depth=8,representatives=24,nearest=5,binding,reading}={}){
    if(![window,depth,representatives,nearest].every(x=>Number.isInteger(x)&&x>=1))
      throw Error('Invalid bounds');
    if(reading&&!binding)throw Error('Reading requires a learning binding');
    this.binding=binding;this.reading=reading;
    this.window=window;this.depth=depth;this.representatives=representatives;this.nearest=nearest;
    this.past=[];this.completed=[];this.index=0;this.cut();
  }
  cut(){this.previous=undefined;this.episode=[]}
  observe(s,c,changed,credit){
    if(!(c.d>0&&c.d<=6))return this.cut();
    const p=this.previous;
    if(p?.changed&&(p.c.p||this.binding)){
      const v=p.binding?.next(p.c,c);
      const next=v?{...v,role:pairs(v.role),relation:pairs(v.relation)}:example(p.scene,p.c,c);
      const q={input:p.input,body:p.body,left:p.left,index:p.index,next};
      this.past.push(q);
      if(this.past.length>this.window)this.past.shift();
      this.episode.push(q);
      if(this.episode.length>this.depth)this.episode.shift();
    }
    this.index++;
    if(credit){
      const recent=this.episode.filter(t=>this.index-t.index<=this.depth&&this.index>t.index);
      this.completed.push(...recent);
      if(this.completed.length>this.window)this.completed.splice(0,this.completed.length-this.window);
      return this.cut();
    }
    const binding=this.binding?.(s,p);
    const view=binding?binding.facts(c):context(s,c,p?.c);
    const {body,left}=binding?{body:pairs(view,k=>!k.startsWith('previous/')),
      left:pairs(view,k=>k.startsWith('previous/'))}:terms(view);
    this.previous={scene:s,c,changed,input:pairs(situation(p,s)),body,left,index:this.index,binding};
  }
  prepare(s,menu,extra=[]){
    const p=this.previous,input=situation(p,s);
    const destinations=support(s,menu.concat(extra),this.representatives);
    const binding=(this.reading??this.binding)?.(s,p);
    const followers=binding?undefined:destinations.map(a=>({role:operand(s,a),a,channel:a.p?'point':a.d}));
    const proposals=menu.filter(t=>this.binding||t.p).map(c=>{
      if(binding)return {c,facts:binding.facts(c),options:destinations.map(a=>binding.next(c,a))};
      const facts=context(s,c,p?.c);
      const options=followers.map(t=>({...t,same:sameCommand(c,t.a),relation:succession(s,c,t.a)}));
      return {c,facts,options};
    });
    const memo=new Map();
    const compute=t=>{
      if(memo.has(t))return memo.get(t);
      const parent=likeness(t.input,input);
      const scores=proposals.map(q=>{
        const body=likeness(t.body,q.facts),left=likeness(t.left,q.facts);
        const prior=(body+left*Number(!!t.left.length))/(t.left.length?2:1);
        const next=match(t.next,q.options);
        return {prior,next};
      });
      const result={index:t.index,parent,scores};
      memo.set(t,result);
      return result;
    };
    return {destinations,proposals,ordinary:this.past.map(compute),purpose:this.completed.map(compute)};
  }
  rank(table,{purpose=false,following=false,analogous=true}={}){
    const source=purpose?table.purpose:table.ordinary;
    const choices=table.proposals.map(({c},i)=>{
      const votes=source.map(({scores,parent,index})=>{
        const r=scores[i];
        const compatibility=following?Math.sqrt(r.prior*r.next.value):r.prior;
        const score=analogous?compatibility*(1+parent)/2:compatibility;
        return {index,score,parent,prior:r.prior,next:following?r.next:undefined};
      }).sort((x,y)=>y.score-x.score||y.index-x.index).slice(0,this.nearest);
      const score=votes.reduce((u,t)=>u+t.score,0)/Math.max(1,votes.length);
      const next=new Map();
      for(const t of votes)if(t.next)for(const j of t.next.best)
        next.set(j,(next.get(j)??0)+t.score/t.next.best.length);
      const peak=Math.max(0,...next.values());
      const predicted=[...next].filter(([,v])=>v>0&&peak-v<1e-8).map(([j])=>table.destinations[j]);
      return {c,score,predicted,votes};
    });
    const best=choices.reduce((j,t,i)=>t.score>choices[j].score+1e-8?i:j,0);
    return {best,choices,support:source.length};
  }
}
