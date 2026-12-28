// Infer a comparison task from a choice of referents, several
// distinct exemplars and a separate surface sharing their backing.
import {by,unit,contains} from './scene.mjs';
import {hollow} from './readouts.mjs';
import {decompose} from './glyph-parts.mjs';
import {stencil,candidates,exposure,survey} from './glyph-sight.mjs';
import {SurveyLog,repairRegister,reopen,exposureCost,contrastAssignments,rebind} from './observation-cost.mjs';
import {sameEncoding as same} from './collections.mjs';

function proposal(t){
  const glyph=decompose(t.mask.map(([i,j])=>[i,j,t.color]));
  return {p:t.p,bbox:t.bbox,...stencil(glyph)};
}
export function displays(s){
  const proposals=[];
  for(const [axis,cross]of [[0,1],[1,0]]){
    const iso=t=>[t.a,t.b,t.p[cross]].join();
    const keys=[...by(s.objects.filter(t=>t.rectangular&&Math.min(t.a,t.b)>1),iso).values()]
      .filter(a=>a.length>=2&&new Set(a.map(t=>t.color)).size===a.length);
    if(!keys.length)continue;
    const decks=by(s.objects.filter(t=>!t.rectangular),t=>iso(t)+'/'+t.color);
    for(const list of decks.values()){
      if(list.length<2||new Set(list.map(t=>t.shape)).size!==list.length)continue;
      const ink=list[0].color;
      list.sort((a,b)=>a.p[axis]-b.p[axis]);
      if(list.some((t,i)=>i&&t.bbox[axis]<=list[i-1].bbox[axis+2]))continue;
      const blanks=new Set();
      for(const t of list)for(let y=t.y;y<=t.s;y++)for(let x=t.x;x<=t.r;x++)
        if(s.rows[y][x]!==ink)blanks.add(s.rows[y][x]);
      if(blanks.size!==1)continue;
      const [ground]=blanks;
      for(const tabs of keys.filter(a=>a.some(t=>t.color===ink))){
        for(const window of s.all.filter(hollow)){
          const [x,y,r,b]=window.bbox;
          if([...list,...tabs].some(t=>t.x<=r&&t.r>=x&&t.y<=b&&t.s>=y))continue;
          const board=s.rows.slice(y+1,b).map(row=>row.slice(x+1,r));
          const seen=new Set(board.flat());
          if(!seen.has(ground)||!tabs.every(t=>seen.has(t.color)))continue;
          const choices=list.map(t=>proposal(t));
          proposals.push({axis,tabs,ink,inks:new Set([ink]),choices,ground,board,window:window.bbox});
        }
      }
    }
  }
  return proposals;
}

// An answer is a hypothesis until the interface marks the intended
// alternative or the environment reports progress. Changes to a clock
// or to the active selector alone do not count as registration.
function marked(s,n,{axis,choices}){
  return choices.filter(({bbox})=>{
    const i=1-axis,width=bbox[axis+2]-bbox[axis]+1,depth=bbox[i+2]-bbox[i]+1;
    const side=(edge,sign)=>{
      for(let j=1;j<=depth;j++){
        const v=edge+sign*j;
        for(let u=bbox[axis];u<bbox[axis]+width;u++){
          const [x,y]=axis?[v,u]:[u,v];
          if(s.rows[y]?.[x]!==n.rows[y]?.[x])return true;
        }
      }
      return false;
    };
    return side(bbox[i],-1)&&side(bbox[i+2],1);
  });
}

// Retain the surviving readings independently for each referent. A
// command that changes the displayed alternatives should not erase
// observations of the other subjects.
export class MaskedChoice{
 constructor(options={}){this.options=options;this.boundary()}
 boundary(){
   this.origin=this.returning=this.replacing=undefined;
   this.verdicts=[];
   if(this.options.inquiryTests)this.survey=new SurveyLog();
   this.keys=new Map();this.visits=new Map();this.stop=false;this.inactive=false;
   this.measures=new Map();this.previous=undefined;this.pending=undefined;
 }
 memoryForReset(){
   if(!this.options.returnTests||!this.origin||!this.survey||this.stop)return;
   const keys=reopen(this.survey,this.keys);
   if(keys)return {keys,log:this.survey,origin:this.origin,stride:new Map(this.measures),
     ...this.options.surveyLaws&&{verdicts:this.verdicts.slice()}};
 }
 restoreRecords(snapshot){
   this.returning=snapshot;
 }
 reconcile(s,n,c){
   const old=this.pending;
   if(!this.options.returnTests||!old||!n||c.d!==6||!c.p||old.task.proof.phase!=='identify')return;
   const {g,task}=old;
   const key=g.choices.findIndex(t=>contains(t.bbox,c.p));
   if(key<0)return;
   const restored=task.terminal&&same(n.rows,this.origin);
   if(restored){
     const contract=task.proof.contract;
     if(!contract?.ready)return;
     const i=contract.keys.indexOf(g.ink);
     if(i<0)return;
     const mapped=this.options.surveyLaws?this.survey.rows.get(g.ink)?.names.indexOf(g.choices[key].glyph.shape):key;
     if(mapped==null||mapped<0)return;
     const disputed=contract.answers.with(i,mapped);
     const review=repairRegister(contract,disputed,{restored:true});
     if(this.options.surveyLaws&&review){
       this.verdicts.push({answers:disputed,credit:false});
       const domains=contract.controls.map(t=>this.survey.rows.get(contract.keys[t.j]).entry.options);
       review.contrasts=contrastAssignments(domains,disputed,this.verdicts);
       if(this.options.surveyCounts)this.options.surveyCounts.rejected++;
     }
     if(!review||review.conflict){
       this.stop=true;
       return {phase:'reassess',ok:false,review};
     }
     const snapshot=this.memoryForReset();
     if(!snapshot)return;
     this.boundary();this.restoreRecords(snapshot);
     return {phase:'restore',ok:false,review};
   }
   if(g.choices[key].glyph.shape===task.proof.chosen)return;
   const [a,...more]=displays(n);
   if(!a||more.length||a.ink!==g.ink)return;
   const changed=marked(s,n,a);
   if(changed.length!==1||changed[0].glyph.shape!==g.choices[key].glyph.shape)return;
   this.replacing={ink:g.ink,was:g.choices[key].glyph.shape};
   this.keys.get(g.ink).answered=false;
   return {phase:'correct',ok:false,key,wanted:task.proof.evidence?.retained};
 }
 propose(s,menu,left){
   this.pending=undefined;
   if(!menu.includes(6)||this.stop||this.inactive)return;
   const dirs=menu.filter(d=>unit[d]&&d);
   if(!dirs.length)return;
   const proposals=displays(s);
   if(proposals.length!==1){this.inactive=true;return}
   const g=proposals[0],{tabs,ink,choices}=g;
   if(this.options.returnTests&&this.survey){
     this.origin??=s.rows;
     if(this.returning){
       const {keys,log,origin,stride}=this.returning;
       if(same(origin,s.rows)){
         this.keys=keys;this.survey=log;this.measures=stride;
         if(this.returning.verdicts)this.verdicts=this.returning.verdicts;
       }
       this.returning=undefined;
     }
     const names=this.survey.rows.get(ink)?.names;
     if(this.keys.get(ink)?.recalled&&(!names||choices.length!==names.length||
         !choices.every(t=>names.includes(t.glyph.shape)))){
       this.keys.delete(ink);this.survey.rows.delete(ink);
     }
   }
   const view=this.survey?.depth.normalize(g)??g;
   let readings=candidates(view,this.options);
   if(!readings.length&&view!==g)readings=candidates(g,this.options);
   if(!readings.length)return;
   const names=choices.map(v=>v.glyph.shape),current=new Set(readings.map(q=>names[q.id]));
   const prior=this.keys.get(ink),possible=!prior||this.options.forget?current:
       new Set([...prior.possible].filter(q=>current.has(q)));
   if(!possible.size)return;
   const poses=readings.filter(q=>possible.has(names[q.id]));
   const signature=JSON.stringify([ink,[...possible].sort(),poses.map(t=>[t.x,t.y,t.scale])]);
   const skip=this.visits.get(signature)??new Set();
   const tracked={...prior,possible,answered:prior?.answered===true};
   this.keys.set(ink,tracked);
   const remaining=tabs.filter(t=>!this.keys.get(t.color)?.answered);
   if(!remaining.length||remaining.length>left)return;
   const proof={law:'partialFigure',ink,frame:g.window,offers:names,visual:[...current],
     surviving:[...possible],pending:remaining.length,last:this.previous};
   if(this.survey)proof.evidence=this.survey.measure(g,current,possible);
   if(prior?.recalled)proof.recalled=true;
   if(this.options.surveyLaws&&this.survey){
     proof.positions=rebind(this.survey.rows.get(ink),names);
     proof.price=remaining.length+Math.max(0,remaining.length-1)+Number(tracked.answered);
     if(left<proof.price)return;
   }
   let command,terminal=false,mode;
   if(possible.size===1&&!tracked.answered){
     const target=choices[poses[0].id];
     proof.chosen=target.glyph.shape;
     command={d:6,p:target.p};
     terminal=remaining.length===1;
     if(terminal&&this.survey)proof.contract=this.survey.closing(g);
     mode='identify';
   }else if(!tracked.answered){
     const locations=this.options.noReveal?[]:this.options.noRank?
       dirs.filter(d=>!skip.has(d)).map(d=>({d,n:1})):
       exposure(view,poses,dirs,{skip,stride:this.measures,branches:!!this.survey&&!this.options.noTree});
     let best=locations.find(p=>p.n+(proof.price??remaining.length)<=left);
     if(this.survey&&!this.options.noRank&&!this.options.noTree){
       const fees=remaining.length+Math.max(0,remaining.length-1);
       const choice=survey(poses,locations,left-fees,dirs);
       if(choice){
         proof.survey={...choice,prior:best&&[best.d,best.n]};
         if(choice.within&&choice.d!=null)best=locations.find(t=>t.d===choice.d&&t.n===choice.n);
       }
     }
     if(best){
       proof.probe=best;
       command={d:best.d};
       mode='reveal';
     }
   }
   if(!command){
     const others=remaining.filter(t=>t.color!==ink&&!skip.has('to'+t.color));
     const next=others.find(t=>!this.keys.has(t.color))??others[0];
     if(!next)return;
     proof.focus=next.color;
     command={d:6,p:next.p};
     mode='focus';
   }
   const task={proof:{...proof,phase:mode},command,terminal,utility:2+Math.log2(1+names.length)+Number(mode==='identify')};
   this.pending={s,g,poses,task,signature,skip};
   return task;
 }
 effect(s,t){
   if(!s||!this.pending||this.pending.task!==t)return false;
   const {ink,focus,phase}=t.proof;
   const next=displays(s);
   if(next.length!==1)return false;
   const n=next[0];
   if(phase==='focus')return n.ink===focus;
   if(phase==='identify'){
     let keys=marked(this.pending.s,s,n);
     if(this.replacing?.ink===ink)keys=keys.filter(t=>t.glyph.shape!==this.replacing.was);
     return n.ink===ink&&keys.length===1&&keys[0].glyph.shape===t.proof.chosen;
   }
   const [dx,dy]=unit[t.command.d];
   return n.ink===ink&&candidates(n,this.options).some(p=>this.pending.poses.some(q=>
     p.id===q.id&&Math.sign(p.x-q.x)===dx&&Math.sign(p.y-q.y)===dy));
 }
 observe(s,n,c,credit,test){
   const old=this.pending;
   if(!credit){
     const repair=this.reconcile(s,n,c);
     if(repair)return repair;
   }
   if(!old||!test||test!==old.task)return;
   const {g,poses,signature,skip}=old,{phase,focus}=test.proof;
   const changed=credit||n&&s.rows.some((row,y)=>row.some((v,x)=>n.rows[y]?.[x]!==v));
   let exposure;
   if(this.options.surveyCounts&&phase==='identify'&&test.terminal){
     const stats=this.options.surveyCounts;
     stats.attested++;
     const before=test.proof.evidence?.opening.length,after=test.proof.surviving.length;
     const answer=test.proof.chosen,revealed=!!this.survey?.steps;
     exposure=exposureCost([{answer,credit:!!credit,revealed,before,after}],answer);
     if(exposure.useful)stats.informed++;
     if(credit)stats.credit++;
   }
   if(credit)return {ok:test.terminal,complete:true,...exposure&&{exposure}};
   const a=n&&displays(n),next=a?.length===1?a[0]:undefined;
   const ok=!!changed&&!!next&&this.effect(n,test);
   if(phase==='identify'){
     if(ok){this.keys.get(g.ink).answered=true;this.replacing=undefined}
     if(!ok||test.terminal)this.stop=true;
   }
   if(phase==='focus')skip.add('to'+focus);
   if(phase==='reveal'){
     skip.add(c.d);
     if(this.survey){
       this.survey.steps++;
       if(ok&&next&&!this.options.ignoreDepth)this.survey.depth.learn(g.board,next.board,g.ink,g.tabs.map(t=>t.color));
     }
     const after=next&&candidates(next,this.options);
     if(after?.length){
       const axis=unit[c.d][0]?'x':'y';
       const diffs=new Set(poses.flatMap(p=>after.filter(q=>q.id===p.id).map(q=>q[axis]-p[axis])));
       if(diffs.size===1){
         const [delta]=diffs;
         if(delta)this.measures.set(axis,Math.abs(delta));
       }
     }
   }
   this.visits.set(signature,skip);
   this.previous={phase,ok};
   return this.previous;
 }
}
