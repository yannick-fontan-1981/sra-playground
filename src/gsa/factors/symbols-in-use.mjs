// Learnt bindings relate a visible form to an action or to a
// predecessor. Controls and coordinates from the previous scene
// are never a substitute for perceiving the current occurrence.
import {meters,figuresOn} from './glyphs.mjs';
import {GlyphResponses} from './glyph-responses.mjs';
import {ResponsiveLetters} from './glyph-commands.mjs';
import {phrases,advance,completed,assignments,finish} from './prefixes.mjs';
import {explainPlan} from './sequence-conditions.mjs';
import {compare,predict,checkProgress,inverse} from './joint-tasks.mjs';
import {propagation,interruptions,compareRoutes} from './dispatch-checks.mjs';
import {alternatives} from './counterparts.mjs';
import {externalScale} from './quantity.mjs';
import {move,contains} from './scene.mjs';
import {examples,Exemplar} from './exemplars.mjs';

import {Reentry,Contrasts} from './reentry.mjs';
import {referenceTest,countCounterparts,reacquire,restoredSituation} from './episode-reference.mjs';
export const memoryField=(items,emphasis=[])=>items.map(t=>[t.identity,t.bbox,emphasis.includes(t)]);
export function memoryQuestion(past){
  if(!past)return [];
  return past.items.map(t=>[t.orbit,t===past.chosen]);
}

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
    if(options.reentryTests)this.contrasts=new Contrasts();
    if(options.lexicon&&options.glyphStudy?.commandShifts&&!options.noPrefixMemory&&!options.noLetterTransfer)
      this.dispatch=new ResponsiveLetters();
    this.boundary();
  }
  boundary(){
    this.dispatch?.boundary();
    if(this.contrasts){
      this.journal=new Reentry();
      if(this.options.noFormTransfer)this.contrasts=new Contrasts();
    }
    this.active=undefined;this.past=[];this.rejected=new Set();this.rewind=undefined;this.streak=0;this.last=undefined;
    if(this.options.lexicon&&(!this.responses||this.options.noLetterTransfer))this.responses=new GlyphResponses(this.options.glyphStudy);
    if(this.options.noLetterTransfer){this.bindings.clear();this.failed.clear();this.interference=undefined}
    if(this.options.noFormTransfer){this.beliefs.clear();this.recognized=undefined}
  }
  open(s,menu){
    if(this.options.exemplar&&menu.includes(6)&&(menu.includes(5)||this.options.sampleLaws)){
      const [m,...others]=examples(s,this.options);
      // Abstain when competing exemplars have at least as much
      // combined visual support as the leading correspondence.
      if(m&&m.support>others.reduce((n,u)=>n+u.support,0))return new Exemplar(m,this.options);
    }
    if(this.options.glyphs===false)return;
    const moves=menu.filter(move);
    if(moves.length>=2&&!this.options.noPrefixes){
      const lines=phrases(s);
      const alphabet=[...new Set(lines.flatMap(g=>g.word))];
      if(lines.length&&alphabet.length>1&&alphabet.length<=moves.length){
        this.dispatch?.enter(alphabet,moves);
        return {lines,alphabet,words:lines.map(g=>g.word)};
      }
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
      this.active.lines?this.ordered(s,menu,left,counter):this.recognize(s,menu,counter);
    if(!q||q.remaining>left)return;
    q.proof.previous=this.last;
    return q;
  }
  recognize(s,menu,counter){
    if(!menu.includes(6))return;
    const {scale}=this.active;
    const at=progress(s,scale),past=this.past[at-1];
    const {items,emphasis}=figuresOn(s,scale.area);
    if(!items.length||at===scale.order.length)return;
    const {votes,comparisons}=recall(past,items,this.beliefs,this.options.strictRecall);
    const discriminate=this.options.relative!==false&&!this.options.noDiscriminants;
    const investigate=discriminate?this.contrasts:undefined;
    const distinction=investigate?.compare(items,comparisons);
    const field=investigate&&memoryField(items,emphasis);
    const prerequisite=investigate&&memoryQuestion(past);
    const label=t=>investigate?JSON.stringify([at,field,prerequisite,t.bbox]):[at,t.identity,t.bbox].join('/');
    const usable=t=>!this.rejected.has(label(t));
    const open=items.filter(usable);
    const ordered=[...votes].filter(([t])=>usable(t)).sort((a,b)=>b[1]-a[1]);
    const singled=emphasis.length===1&&usable(emphasis[0])?emphasis[0]:open.length===1?open[0]:undefined;
    const success=at+1,remaining=scale.order.length-at;
    const meter=discriminate&&!this.options.noCounterLimit?
      externalScale(counter,s,[...scale.area,...items.map(t=>t.bbox)]):undefined;
    const compatible=items[distinction?.winner];
    const confirmed=compatible&&usable(compatible)?compatible:undefined;
    const choice=singled??confirmed??(ordered.length&&ordered[0][1]!==ordered[1]?.[1]?ordered[0][0]:undefined);
    // An unresolved tie licenses a paid experiment only with enough
    // evidence of slack for the attempt and its possible reversal.
    const history=this.options.episodeTests?this.past.slice(0,at):undefined;
    const study=history&&referenceTest(history,items);
    const poses=history&&past&&countCounterparts(past.items.filter(t=>t!==past.chosen),items);
    const inferred=study?.unique!=null?items[study.unique]:undefined;
    const target=choice??(inferred&&usable(inferred)?inferred:undefined)??(meter&&meter.remaining>=remaining+2?ordered[0]?.[0]:undefined);
    if(!target)return;
    const evidence=discriminate&&alternatives(items,target,comparisons,this.options.detailTests);
    const test=n=>progress(n,scale)===success;
    // A repeated shape can be a different occurrence. Keep the actual
    // predecessor and its selection status as separate evidence.
    const sources=past?.items.flatMap(t=>t.orbit===target.orbit?[{
      at:t.bbox,selected:t===past.chosen,color:t.ink===target.ink,oriented:t.form===target.form,
      scale:[t.scale,target.scale]}]:[]);
    const inspect=t=>this.journal.inspect({at,field,prerequisite,command:t.bbox,available:meter?.remaining,remaining});
    const proposal=investigate&&inspect(target);
    const proof={law:'antecedent',start:at,to:success,places:scale.order.length,
      ...study&&{episode:{study,poses,returnState:restoredSituation(proposal)}},
      ...investigate&&{distinction:{...distinction,confirmed:!!confirmed},
        reentry:{restored:proposal.restored,tested:proposal.tested,conflicts:proposal.conflicts,
          reuse:proposal.reuse,repriced:remaining+2}},
      ...discriminate&&{identity:evidence,sources,experiment:!choice,target:items.indexOf(target),
        alternatives:{miss:at,reversal:Math.max(0,at-1),accepted:success},
        ...meter&&{allowance:{remaining:meter.remaining,capacity:meter.capacity,after:meter.remaining-1}}},
      displayed:items.length,marked:emphasis.length,transferred:at===0?this.recognized:undefined,
      from:past?.ref,evidence:comparisons.filter(q=>q.matching.includes(target)).map(q=>[q.key,q.matching.length,q.prior?.ref])};
    const task={command:{d:6,p:target.p},remaining,terminal:remaining===1,
      box:target.bbox,support:items.length+scale.order.length,proof,test,
      // Observe a different experiment by another proposer. Assign the
      // consequence only when one displayed occurrence contains the hit.
      share:discriminate?(command,n,credit,ref)=>{
        if(command.d!==6||!command.p)return;
        const hits=items.filter(t=>contains(t.bbox,command.p));
        if(hits.length!==1)return;
        const ok=credit?task.terminal:!!n&&!task.terminal&&test(n);
        task.learn(n,credit,ref,ok,undefined,hits[0]);
        this.last=ref;this.streak=ok?this.streak+1:0;
        return {occurrence:hits[0].bbox,advanced:ok,...task.identity};
      }:undefined,
      learn:(n,credit,ref,ok,film,hit=target)=>{
        const observed=!credit&&n?progress(n,scale):undefined;
        const amount=meter&&!credit&&n?meter.read(n):undefined;
        if(discriminate)task.identity={observed,amount,credit,
          expected:ok,cost:amount!=null?amount===meter.remaining-1:undefined};
        if(investigate){
          const corrected=this.contrasts.observe(distinction,items.indexOf(hit),ok?true:
            observed<at?false:undefined,ref,{exclusive:emphasis.length===1&&hit===emphasis[0]});
          if(observed!=null){
            const next=figuresOn(n,scale.area);
            const current=ok?{items,chosen:hit}:this.past[observed-1];
            const trace=this.journal.observe(hit===target?proposal:inspect(hit),
              {ref,at:observed,field:memoryField(next.items,next.emphasis),
                prerequisite:memoryQuestion(current),available:amount,advanced:ok});
            task.identity.trace=trace;
            if(this.options.episodeTests&&trace)
              task.identity.reacquisition=reacquire(hit===target?proposal:inspect(hit),trace,amount);
          }
          task.identity.corrected=corrected;
        }
        if(!ok){
          if(discriminate&&observed<at){
            this.rejected.add(label(hit));
            this.rewind={ref,past:this.past.slice(),at,observed,remaining,target:hit.bbox};
          }
          if(observed!=null)this.past.length=Math.min(this.past.length,observed);
          return;
        }
        for(const {matching,key} of comparisons){
          const b=this.beliefs.get(key)??{for:0,against:0};
          if(matching.includes(hit))b.for+=1/matching.length;
          else b.against++;
          b.ref=ref;this.beliefs.set(key,b);
        }
        this.past[at]={chosen:hit,items,ref};
        if(credit)this.recognized=ref;
      }};
    return task;
  }
  recovery(b,previous){
    const t=this.rewind;
    this.rewind=undefined;
    if(!t||!previous||!b.canUndo||b.left<=t.remaining||t.ref!==b.o.observation_ref)return;
    return {host:'undo',before:previous,restoreSight:t.past,
      rationale:'an occurrence was rejected and an earlier display with alternatives is recoverable',
      question:{before:t.at,after:t.observed,rejected:t.target}};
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
    const prior=this.options.noPrefixMemory?new Map():this.bindings;
    let bindings=this.responses?.bindings(lines,moves,prior,this.failed)??prior;
    let choices=assignments(alphabet,moves,letter,bindings,this.failed);
    if(!choices.length&&bindings!==prior){
      bindings=prior;
      choices=assignments(alphabet,moves,letter,bindings,this.failed);
    }
    const remap=joint&&this.dispatch?.propose(words,at,letter,interrupt);
    if(remap){
      choices=remap.scores.map(t=>t.d);
      bindings=new Map();
    }
    if(!choices.length)return;
    const d=choices[0],intended=advance(words,at,letter,interrupt);
    const rival=advance(words,at,letter,!interrupt);
    const effect=joint&&predict(words,at,letter,interrupt,joint.meter);
    const expected=effect?.next??intended;
    const proof={law:'sharedPrefix',...remap&&{remap},start:at,to:expected,places:words.map(w=>w.length),
      joint:path.map(k=>alphabet.indexOf(k)),choices,binding:bindings.get(letter)?.ref,
      ...this.options.scopedPrograms&&{dispatch:{exposure:propagation(words,at,letter,interrupt),
        interruption:interruptions(words,at,letter),overlap:compareRoutes(words,at,path,interrupt)}},
      ...this.options.componentTests&&{ordering:explainPlan(path,{
        initial:at,advance:(a,x)=>advance(words,a,x,interrupt),
        accept:a=>a.every((v,i)=>v===words[i].length),terminal:a=>a.every((v,i)=>v===words[i].length)
      })},
      ...bindings.get(letter)?.basis&&{activation:bindings.get(letter)},
      interference:this.interference,alternative:!same(rival,intended)?rival:undefined,
      ...joint&&{competition:joint.report,effect}};
    const test=n=>same(positions(n),expected)&&
      (effect?.remaining==null||joint.meter.read(n)===effect.remaining);
    // A recommendation to discard progress needs a measured payment,
    // known bindings and at least one discriminating observation.
    const retry=joint?.report.allowance?.shortfall>0&&alphabet.every(x=>bindings.has(x))&&
      (words.length===1||this.interference!=null)&&this.last!=null;
    const task={command:{d},remaining:path.length,terminal:path.length===1,retry,
      support:words.flat().length,proof,test,learn:(n,credit,ref,ok,film)=>{
        if(joint){
          const result=task.result=checkProgress(lines,effect,joint.meter,n,credit,
            this.options.noFilmEvidence?undefined:film);
          if(credit&&!ok||!credit&&(!n||effect.renewal||result.allowance===false))return;
          const observed=credit&&ok?intended:result.observed;
          if(proof.dispatch&&!credit&&observed)
            result.transmission=propagation(words,at,letter,interrupt,observed);
          const signal=this.dispatch?.note(words,at,observed,d,ref);
          if(signal)result.signal=signal;
          const cause=inverse(words,at,observed);
          if(!cause)return;
          if(cause.excluded){
            for(const x of cause.excluded){
              this.responses?.learn(lines,at,x,d,false,ref);
              if(this.bindings.get(x)?.d===d)this.bindings.delete(x);
              if(!this.failed.has(x))this.failed.set(x,new Set());
              this.failed.get(x).add(d);
            }
            result.excluded=cause.excluded.map(x=>alphabet.indexOf(x));
            return;
          }
          for(const [x,v]of this.bindings)if(x!==cause.letter&&v.d===d)this.bindings.delete(x);
          this.failed.get(cause.letter)?.delete(d);
          this.responses?.learn(lines,at,cause.letter,d,true,ref);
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
