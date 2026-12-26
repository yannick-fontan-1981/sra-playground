// Learnt bindings relate a visible form to an action or to a
// predecessor. Controls and coordinates from the previous scene
// are never a substitute for perceiving the current occurrence.
import {meters,figuresOn} from './glyphs.mjs';
import {phrases,advance,completed,assignments,finish} from './prefixes.mjs';
import {compare,predict,checkProgress,inverse} from './joint-tasks.mjs';
import {move} from './scene.mjs';
import {examples,Exemplar} from './exemplars.mjs';

const same=(x,y)=>String(x)===String(y);
const views=['identity','form','orbit'];
const relations=['all','spared','selected'];
const refKey=(view,role)=>view+'/'+role;

export function progress(s,scale){
  let count=0;
  for(const t of scale.order){
    const {x,y,r,s:b}=t;
    const values=[];
    for(let j=y;j<=b;j++)for(let i=x;i<=r;i++)values.push(s.rows[j][i]);
    if(values.filter(v=>v!==t.color).length*2>values.length)count++;
  }
  return count;
}

// Give each interpretation one vote per destination even when it
// has several precursors. A marked example can teach a relation
// that a later unmarked scene will need.
export function recall(past,now,beliefs,strict=false){
  const comparisons=[],votes=new Map();
  if(!past)return {comparisons,votes};
  const {chosen,items}=past;
  for(const role of relations){
    const available=items.length===1||role==='all'?items:
      items.filter(x=>(x===chosen)===(role==='selected'));
    for(const view of views){
      if(strict&&view!=='identity')continue;
      const key=refKey(view,role),prior=beliefs.get(key);
      const matching=now.filter(t=>available.some(x=>x[view]===t[view]));
      const q={key,matching,prior};
      comparisons.push(q);
      if(!matching.length)continue;
      const weight=(1+(prior?.for??0))/(2+(prior?.for??0)+(prior?.against??0));
      for(const u of matching)votes.set(u,(votes.get(u)??0)+weight/matching.length);
    }
  }
  return {comparisons,votes};
}

export class Symbols{
  constructor(options={}){
    this.options=options;
    this.bindings=new Map();this.failed=new Map();
    this.beliefs=new Map();
    this.boundary();
  }
  boundary(){
    this.active=undefined;this.past=[];this.streak=0;this.last=undefined;
    if(this.options.noLetterTransfer){this.bindings.clear();this.failed.clear();this.interference=undefined}
    if(this.options.noFormTransfer){this.beliefs.clear();this.recognized=undefined}
  }
  open(s,menu){
    if(this.options.exemplar&&menu.includes(6)&&menu.includes(5)){
      const [m,...others]=examples(s);
      // Abstain when competing exemplars have at least as much
      // combined visual support as the leading correspondence.
      if(m&&m.support>others.reduce((n,u)=>n+u.support,0))return new Exemplar(m,this.options);
    }
    if(this.options.glyphs===false)return;
    const moves=menu.filter(move);
    if(moves.length>=2&&!this.options.noPrefixes){
      const lines=phrases(s);
      const alphabet=[...new Set(lines.flatMap(g=>g.word))];
      if(lines.length&&alphabet.length>1&&alphabet.length<=moves.length)
        return {lines,alphabet,words:lines.map(g=>g.word)};
    }
    if(menu.includes(6)&&!this.options.noRecallTask){
      const scale=meters(s)[0];
      if(!scale||new Set(scale.order.map(t=>t.color)).size!==1)return;
      const gaze=figuresOn(s,scale.area);
      if(gaze.items.length===1&&(gaze.emphasis.length===1||this.recognized))return {scale};
    }
  }
  propose(s,menu,left,counter){
    if(this.active===undefined)this.active=this.open(s,menu)??null;
    if(!this.active)return;
    const q=this.active instanceof Exemplar?this.active.propose(s,menu):
      this.active.lines?this.ordered(s,menu,left,counter):this.recognize(s,menu);
    if(!q||q.remaining>left)return;
    q.proof.previous=this.last;
    return q;
  }
  recognize(s,menu){
    if(!menu.includes(6))return;
    const {scale}=this.active;
    const at=progress(s,scale),past=this.past[at-1];
    const {items,emphasis}=figuresOn(s,scale.area);
    if(!items.length||at===scale.order.length)return;
    const {votes,comparisons}=recall(past,items,this.beliefs,this.options.strictRecall);
    const ordered=[...votes].sort((a,b)=>b[1]-a[1]);
    const singled=emphasis.length===1?emphasis[0]:items.length===1?items[0]:undefined;
    const target=singled??(ordered.length&&ordered[0][1]!==ordered[1]?.[1]?ordered[0][0]:undefined);
    if(!target)return;
    const success=at+1,remaining=scale.order.length-at;
    const test=n=>progress(n,scale)===success;
    const proof={law:'antecedent',start:at,to:success,places:scale.order.length,
      displayed:items.length,marked:emphasis.length,transferred:at===0?this.recognized:undefined,
      from:past?.ref,evidence:comparisons.filter(q=>q.matching.includes(target)).map(q=>[q.key,q.matching.length,q.prior?.ref])};
    return {command:{d:6,p:target.p},remaining,terminal:remaining===1,
      box:target.bbox,support:items.length+scale.order.length,proof,test,
      learn:(n,credit,ref,ok)=>{
        if(!ok){
          if(n)this.past.length=Math.min(this.past.length,progress(n,scale));
          return;
        }
        for(const {matching,key} of comparisons){
          const b=this.beliefs.get(key)??{for:0,against:0};
          if(matching.includes(target))b.for+=1/matching.length;
          else b.against++;
          b.ref=ref;this.beliefs.set(key,b);
        }
        this.past[at]={chosen:target,items,ref};
        if(credit)this.recognized=ref;
      }};
  }
  ordered(s,menu,left,counter){
    const {lines,words,alphabet}=this.active;
    const positions=n=>lines.map(g=>completed(n,g));
    const at=positions(s),moves=menu.filter(move);
    if(at.some(i=>i==null))return;
    const interrupt=!this.options.holdPrefixes&&(this.interference?.interrupt??true);
    const joint=this.options.relative!==false&&!this.options.noJointTasks?
      compare(this.active,s,at,interrupt,this.options.noCounterLimit?undefined:counter):undefined;
    const path=joint?.path??finish(words,at,interrupt,left);
    if(!path?.length||path.length>left)return;
    const letter=path[0];
    const choices=assignments(alphabet,moves,letter,this.bindings,this.failed);
    if(!choices.length)return;
    const d=choices[0],intended=advance(words,at,letter,interrupt);
    const rival=advance(words,at,letter,!interrupt);
    const effect=joint&&predict(words,at,letter,interrupt,joint.meter);
    const expected=effect?.next??intended;
    const proof={law:'sharedPrefix',start:at,to:expected,places:words.map(w=>w.length),
      joint:path.map(k=>alphabet.indexOf(k)),choices,binding:this.bindings.get(letter)?.ref,
      interference:this.interference,alternative:!same(rival,intended)?rival:undefined,
      ...joint&&{competition:joint.report,effect}};
    const test=n=>same(positions(n),expected)&&
      (effect?.remaining==null||joint.meter.read(n)===effect.remaining);
    // A recommendation to discard progress needs a measured payment,
    // known bindings and at least one discriminating observation.
    const retry=joint?.report.allowance?.shortfall>0&&alphabet.every(x=>this.bindings.has(x))&&
      (words.length===1||this.interference!=null)&&this.last!=null;
    const task={command:{d},remaining:path.length,terminal:path.length===1,retry,
      support:words.flat().length,proof,test,learn:(n,credit,ref,ok,film)=>{
        if(joint){
          const result=task.result=checkProgress(lines,effect,joint.meter,n,credit,
            this.options.noFilmEvidence?undefined:film);
          if(credit&&!ok||!credit&&(!n||effect.renewal||result.allowance===false))return;
          const observed=credit&&ok?intended:result.observed;
          const cause=inverse(words,at,observed);
          if(!cause)return;
          if(cause.excluded){
            for(const x of cause.excluded){
              if(this.bindings.get(x)?.d===d)this.bindings.delete(x);
              if(!this.failed.has(x))this.failed.set(x,new Set());
              this.failed.get(x).add(d);
            }
            result.excluded=cause.excluded.map(x=>alphabet.indexOf(x));
            return;
          }
          for(const [x,v]of this.bindings)if(x!==cause.letter&&v.d===d)this.bindings.delete(x);
          this.failed.get(cause.letter)?.delete(d);
          this.bindings.set(cause.letter,{d,ref});
          result.bound=alphabet.indexOf(cause.letter);
          if(cause.interrupt!=null)this.interference={interrupt:cause.interrupt,ref};
          return;
        }
        const y=n&&positions(n);
        if(!same(rival,intended)&&y&&(same(intended,y)||same(rival,y)))
          this.interference={interrupt:same(intended,y)?interrupt:!interrupt,ref};
        if(ok||y&&same(rival,y)){
          this.bindings.set(letter,{d,ref});
        }else if(y&&same(at,y)){
          this.bindings.delete(letter);
          if(!this.failed.has(letter))this.failed.set(letter,new Set());
          this.failed.get(letter).add(d);
        }
      }};
    return task;
  }
  observe(q,n,credit,ref,film){
    const ok=credit?q.terminal:!!n&&!q.terminal&&q.test(n);
    q.learn(n,credit,ref,ok,film);
    this.last=ref;this.streak=ok?this.streak+1:0;
    return ok;
  }
}
