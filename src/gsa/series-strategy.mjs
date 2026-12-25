import {Investigation,licensed,numberOf,click} from './law-program.mjs';
import {series,centre,hit,open,own,other,readSeries} from './line-series.mjs';
import {decision,LinesOfPlay,priors,policies,updateProfiles} from './line-futures.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const turn={laws:['joint'],coherences:['C06','C11','C14'],onCredit:true};
const counter={laws:['alternative'],coherences:['C13','C15','C24'],onCredit:true};
const continuation={laws:['bridge','reservation'],coherences:['C06','C07','C09','C10','C21','C28'],onCredit:true};

const view=s=>[s.index,s.fields];
export function predictTurn(m,c){
  if(numberOf(c)===7)return {kind:'restart',after:view(m.initial)};
  const site=hit(m,c);
  const i=m.s.index,b=m.s.fields[i];
  if(!site||site.i!==i||b?.[site.p]!==open)
    return {kind:!site?'miss':site.i!==i?'inactive':'occupied',after:view(m.s)};
  const {p}=site;
  const replies=m.play.turns(i,b,p),a=replies[0].a;
  const rivals=replies[0].reply==null?undefined:m.play.support(a);
  const board=x=>m.s.fields.map((t,j)=>j===i?x:t);
  const outcomes=replies.map(({reply,board:t,result})=>{
    const next=result==='credit'?null:result==='loss'||result==='draw'?view(m.initial):
      [i+Number(result==='next'),board(t)];
    return [reply,board(t),result==='credit',next];
  });
  return {kind:'turn',site,replies,a,placed:board(a),outcomes,rivals};
}
export function inspectTurn(m,c,n,w){
  const stable=w?undefined:readSeries(m,n.rows);
  if(!w&&!stable)return;
  const film=n.film??[];
  const seen=[];
  // The first repeated display is the acting player's placement.
  // Later pulses can hide a line. They are not additional moves.
  for(const g of film){
    const v=readSeries(m,g);
    if(!v)break;
    if(!seen.length||!same(v.fields,seen.at(-1).fields))seen.push(v);
    if(seen.length===2)break;
  }
  const first=seen[0]?.fields;
  if(!first)return {stable};
  const after=seen[1]?.fields;
  const i=m.s.index,reply=after?.[i]?.split('').flatMap((r,p)=>r===other&&first[i][p]===open?[p]:[])??[];
  const actual=reply.length?after:first;
  const choice=reply.length>1?reply:reply[0]??null;
  return {stable,first,choice,actual,packet:[choice,actual,w,w?null:view(stable)]};
}
export function turnQuestions(m,z){
  if(z.kind!=='turn')return [{...turn,relation:'guarded-placement',expect:z.after,read:v=>v?.stable&&view(v.stable),
    rival:'any click activates another field, changes the player or burns a turn'}];
  const q=[
    {...turn,relation:'first-placement',expect:z.placed,read:v=>v?.first,
      rival:'a turn starts with an opposing mark, or also alters a neighbouring field'},
    {...counter,relation:'legal-reply',expect:z.outcomes.map(t=>t[0]),read:v=>v?.packet&&[v.choice],
      compare:([a],set)=>set.includes(a),
      rival:'a reply can overwrite a sign, play twice or follow a winning placement'},
    {...continuation,relation:'result-and-successor',expect:z.outcomes,read:v=>v?.packet,
      compare:(a,s)=>s.some(t=>same(a,t)),
      rival:'a draw restarts immediately or a local victory always requires a later victory'},
    {...turn,relation:'priority-of-line',expect:z.replies[0].result==='credit',read:(_,n,w)=>w,
      rival:'an opposing threat must be blocked even when a line can finish immediately'}
  ];
  if(z.rivals)for(const [i,policy]of policies.entries()){
    const support=z.rivals[policy];
    if(!m.posterior[i]||support.length===z.replies.length)continue;
    q.push({...counter,relation:'hypothesis-'+policy,expect:support,read:v=>v?.packet&&[v.choice],
      compare:([a],set)=>set.includes(a),rival:'a legal response outside this narrower support survives'});
  }
  return q;
}
export class SeriesStrategy extends Investigation{
  constructor(k,options={}){super(k,'series-strategy');this.options=options}
  recognize(b){
    if(!licensed(b,6)||b.o.available_action_refs.some(t=>!['ACTION6','ACTION7'].includes(t)))return;
    const m=series(b.rows);
    if(!m)return;
    m.play=new LinesOfPlay(m.n,m.opening);
    m.posterior=priors();
    m.s=m.initial;m.history=[];m.failed=new Map();
    return m;
  }
  decide(m,b){
    if(m.stopped)return;
    const move=decision(m,this.options);
    if(!move)return;
    const {fields,index:i}=m.s,board=fields[i],{p,value,cost}=move;
    const plan=m.play.turns(i,board,p);
    const guaranteed=value===1&&!this.options.local;
    const winning=plan[0].result==='credit';
    const law=winning?'joint':guaranteed?'bridge':move.threats.length>1?'reservation':'alternative';
    const branches=plan.map(t=>[t.reply,t.result,t.board]);
    return {law,command:click(centre(m,i,p)),cost:guaranteed?cost:1,strength:.997,
      evidence:{i,p,active:board,waiting:fields.slice(i+1),guaranteed,upper:guaranteed?cost:null,
        local:m.play.local(board,own).v,threats:move.threats,risks:move.risks,branches,
        policies:policies.map((name,j)=>[name,m.posterior[j]]),positions:m.play.solved.size},
      forecast:{immediate:winning,replies:plan.map(t=>t.reply)}};
  }
  foresee(m,b,c){
    const z=m.pending=predictTurn(m,c);
    return turnQuestions(m,z).map(q=>({...q,prior:this.experience.get(q.relation)}));
  }
  perceive(m,b,c,n,w){return inspectTurn(m,c,n,w)}
  revise(m,b,c,n,w,ownBid,v,checks){
    const z=m.pending,s=m.s;
    const hard=checks.filter(t=>!t.relation.startsWith('hypothesis-'));
    for(const q of hard)if(q.matched)this.experience.set(q.relation,q.proof);
    if(w)return;
    m.history.push({s,posterior:m.posterior});
    if(!v?.stable||hard.some(t=>t.matched===false)){
      m.stopped=true;
      if(ownBid)return {blocked:true,learned:true,back:1,reason:'a turn or a field boundary contradicts the series model'};
      return;
    }
    m.s=v.stable;
    if(z.rivals&&Number.isInteger(v.choice))updateProfiles(m,z.a,v.choice);
    if(z.kind==='turn'&&same(view(m.s),view(m.initial))){
      const key=s.index+'/'+s.fields[s.index]+'/'+z.site.p;
      m.failed.set(key,(m.failed.get(key)??0)+1);
    }
    // Never inherit an opponent policy merely by display order.
    if(s.index!==m.s.index||z.kind==='restart')m.posterior=priors();
  }
  restore(m,b,op){
    const prev=op?.host==='reset'?{s:m.initial,posterior:priors()}:m.history.pop();
    const v=readSeries(m,b.rows);
    if(!prev||!v||!same(view(v),view(prev.s)))return false;
    if(op?.host==='reset')m.history=[];
    m.s=v;m.posterior=prev.posterior;m.stopped=false;
    return true;
  }
}
