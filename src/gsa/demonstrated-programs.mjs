import {Investigation,click,licensed,numberOf,range} from './law-program.mjs';
import {board} from './terrain-panel.mjs';
import {instructionPanel,words} from './instruction-panel.mjs';
import {examine,induce,pose,readBody,stamp} from './instruction-effects.mjs';
import {compose,edits,forbidden,predict} from './instruction-search.mjs';

const match={laws:['correspondence'],coherences:['C02','C11','C15','C21']};
const scale={laws:['footprint'],coherences:['C05','C14','C21','C27']};
const phase={laws:['phase'],coherences:['C10','C12','C17','C21']};
const typed=m=>m.s.n!==m.goal.n||m.s.d!==m.goal.d||m.s.ink!==m.goal.ink;
const principle=m=>m.pads.length||m.beams.length?phase:typed(m)?scale:match;
const same=(p,c,m)=>{const [x,y]=m.point(p);return x===c.data.x&&y===c.data.y};
function role(m,c){
  if(numberOf(c)!==6)return;
  if(same(m.launch,c,m))return {kind:'release'};
  for(const [i,p] of m.options.entries())if(same(p,c,m))return {kind:'example',i};
  for(const [i,col] of m.bank.entries())for(const [j,p] of col.entries())
    if(same(p,c,m))return {kind:'edit',i,j};
}
function toggled(m,{kind,i,j}){
  if(kind!=='edit')return m.words;
  return m.words.map((w,k)=>i===k?w.slice(0,j)+(w[j]==='0'?'1':'0')+w.slice(j+1):w);
}
function opening(m){
  // Without a demonstrator, the repeated marked word is only a
  // conjecture. Test the initial mixture before paying to rewrite it.
  const book=new Map(m.book);
  for(const w of m.words)if(!book.has(w)){
    if(!w.includes('1'))book.set(w,{effect:{kind:'wait'}});
    else if(!m.examples&&(m.s.x===m.goal.x||m.s.y===m.goal.y))
      book.set(w,{effect:{kind:'translate',dx:Math.sign(m.goal.x-m.s.x),dy:Math.sign(m.goal.y-m.s.y)}});
  }
  return predict({...m,book},m.s,m.words);
}
export class DemonstratedPrograms extends Investigation{
  constructor(k){super(k,'demonstrated-programs')}
  recognize(b){
    if(!licensed(b,6))return;
    const m=instructionPanel(b.rows);
    if(!m)return;
    m.seen=new Set();m.banned=new Set();m.history=[];
    return m;
  }
  decide(m,b){
    if(m.stop)return;
    const bid=(p,kind,cost=1,detail={})=>({
      command:click(m.point(p)),law:principle(m).laws[0],strength:.995,cost,
      evidence:{kind,start:pose(m.s),target:pose(m.goal),capacity:m.bank.length,
        observed:[...m.book].map(([w,v])=>[w,v.effect,v.source]),...detail}});
    const i=m.options.findIndex((_,j)=>!m.seen.has(j));
    if(i>=0)return bid(m.options[i],'isolate the example and watch its cursor');
    if(!m.calibrated&&(!m.examples||m.beams.length||m.words.some(w=>!m.book.has(w))))
      return bid(m.launch,'measure the initial operators and clock before editing');
    m.calibrated=true;
    if(!m.plan)m.plan=compose(m,b.left);
    if(!m.plan)return;
    const stage=m.plan.route[0],diff=edits(m.words,stage.words),cost=diff.length+1+
      m.plan.route.slice(1).reduce((v,t)=>v+t.edits+1,0);
    const p=diff.length?m.bank[diff[0][0]][diff[0][1]]:m.launch;
    return bid(p,diff.length?'edit one differing stroke':'execute and check the complete trace',cost,{
      stages:m.plan.route.map(q=>[q.words,pose(q.end)]),tested:m.plan.stats,clock:m.clock??[]});
  }
  foresee(m,b,c){
    const r=role(m,c);
    m.pending=r;
    if(!r)return;
    const run=r.kind==='release',demo=r.kind==='example';
    const claims=[{...match,relation:'program-strokes',expect:toggled(m,r),onCredit:true,
      read:v=>v?.code,prior:this.experience.get('edit'),
      rival:'editing or executing changes another column or copies the example'}];
    if(!run)claims.push({...principle(m),relation:'separate-actuators',expect:pose(m.s),
      read:v=>v?.s&&pose(v.s),rival:'the preview already moves or transforms the live body'});
    if(run||demo)claims.push({...match,relation:'instruction-focus',expect:range((demo?m.examples:m.bank).length),
      read:v=>v?.z?.columns,onCredit:true,prior:this.experience.get('cursor'),
      rival:'one input advances a single instruction or both cursors have the same capacity'});
    if(!run)return claims;
    const forecast=m.calibrated?predict(m,m.s,m.words):opening(m);
    if(!forecast)return claims;
    r.forecast=forecast;
    claims.push({...principle(m),relation:'ordered-body-effects',expect:forecast.series.map(pose),onCredit:true,
      prior:this.experience.get('operators/'+m.bank[0].length),
      read:v=>v?.z?.unclear.length?undefined:v?.z?.series.map(pose),rival:'the same words have different effects in the real arena'},
      {...principle(m),relation:'typed-arrival',expect:forecast.won,onCredit:true,read:(_,n,w)=>w,
        rival:'the first contact or a matching position alone is enough'});
    if(forecast.fragments.length)claims.push({...scale,relation:'clipped-moving-surface',expect:forecast.fragments,
      read:v=>v?.z?.fragments,onCredit:true,rival:'a body stops entirely at the edge or disappears in one piece'});
    if(!forecast.won)claims.push({...principle(m),relation:'new-origin',expect:pose(forecast.next),
      read:v=>v?.s&&pose(v.s),rival:'any last pose persists or every run restores the very first origin'});
    if(m.beams.length){
      if(m.clock)claims.push({...phase,relation:'phase-by-instruction',expect:m.clock,
        onCredit:true,read:v=>v?.z?.times,rival:'the clock runs while editing or pauses on an idle word'});
      else claims.push({...phase,relation:'changing-corridor',expect:true,onCredit:true,
        read:v=>v?.z&&new Set(v.z.times.map(t=>t.join())).size>1,
        rival:'the two marks only delimit a permanently static corridor'});
    }
    return claims;
  }
  perceive(m,b,c,n,credit){
    const r=m.pending,run=r?.kind==='release',demo=r?.kind==='example';
    const z=(run||demo)&&n.film?.length?examine(m,n.film,demo):undefined;
    const g=board(m,n.rows);
    return {z,s:credit?undefined:readBody(m,g),code:credit?z?.code:words(m,g)};
  }
  revise(m,b,c,n,credit,own,v,checks){
    const r=m.pending,ref=n.o.observation_ref;
    for(const t of checks)if(t.matched){
      if(t.relation==='program-strokes'&&r?.kind==='edit')this.experience.set('edit',t.proof);
      if(t.relation==='instruction-focus')this.experience.set('cursor',t.proof);
      if(t.relation==='ordered-body-effects')this.experience.set('operators/'+m.bank[0].length,t.proof);
    }
    if(credit)return;
    const old=m.s;
    m.history.push({s:old,words:m.words});
    if(r?.kind==='example'&&v.z){induce(m,v.z,ref);m.seen.add(r.i)}
    if(r?.kind==='release'&&v.z){
      const failed=checks.some(t=>t.matched===false);
      if(!m.calibrated)induce(m,v.z,ref,true);
      if(m.beams.length)m.clock=v.z.times;
      m.calibrated=true;
      if(failed)m.banned.add(forbidden(old,m.words));
      m.plan=undefined;
    }
    if(!own||checks.some(t=>t.matched===false))m.plan=undefined;
    if(!v.s||!v.code||v.code.some(w=>w.includes('?'))||
        ((r?.kind==='example'||r?.kind==='release')&&!v.z)){
      m.stop=true;
      if(own)return {learned:true,blocked:true,back:1,reason:'unreadable cursor or origin'};
      return;
    }
    m.s=v.s;m.words=v.code;
  }
  restore(m,b,op){
    if(op?.host!=='undo')return false;
    const last=m.history.pop(),g=board(m,b.rows),s=readBody(m,g);
    if(!last||!s||stamp(s)!==stamp(last.s)||words(m,g).join()!==last.words.join())return false;
    m.s=s;m.words=last.words;m.stop=false;m.plan=undefined;
    return true;
  }
}
