// Bindings are observed at the scale of repeated glyphs. Input and
// echo are interchangeable until an actual address causes a copy.
import {pixel as ink} from './geometry.mjs';
import {by,contains} from './scene.mjs';
import {family} from './interaction.mjs';
import {predictVerb} from './syntax.mjs';
import {assignments,consistent,separate,bindingPlan,checkBinding} from './bindings.mjs';
import {remainingPalette,currentAddress,reservationTests,diagnosticQuery} from './binding-probes.mjs';

const strips=(v,axis)=>[...by(v,t=>t.p[1-axis]).values()].flatMap(line=>{
  line.sort((a,b)=>a.p[axis]-b.p[axis]);
  const out=[];
  for(let j=0;j+2<line.length;){
    const i=j,step=line[j+1].p[axis]-line[j].p[axis];
    while(j+1<line.length&&line[j+1].p[axis]-line[j].p[axis]===step)j++;
    if(j-i>=2)out.push({row:line.slice(i,j+1),step,axis});
  }
  return out;
});
const size=a=>new Set(a.row.map(t=>t.color)).size;
const coord=(a,i)=>a.row[i].p[a.axis];
export function supplies(s){
  const choices=[];
  for(const group of s.cells.values()){
    const tokens=group.filter(t=>t.rectangular&&t.area>1);
    if(tokens.length<6)continue;
    for(const axis of [0,1]){
      const bands=strips(tokens,axis);
      for(const source of bands.filter(a=>size(a)===a.row.length)){
        const stock=source.row.map(t=>t.color);
        const receivers=bands.filter(a=>size(a)===1&&a.step===source.step&&
          !stock.includes(a.row[0].color)&&a.row.length<=stock.length&&
          [0,-1].some(i=>a.row.at(i).p[axis]===source.row.at(i).p[axis]));
        const distance=a=>Math.abs(a.row[0].p[1-axis]-source.row[0].p[1-axis]);
        for(const target of receivers){
          const peers=receivers.filter(a=>a!==target&&a.row.length===target.row.length&&coord(a,0)===coord(target,0));
          choices.push({source,stock,target,peers,axis,distance:distance(target)});
        }
      }
    }
  }
  return choices.sort((a,b)=>a.distance-b.distance);
}
const colors=(s,strip)=>strip.row.map(t=>ink(s,t.p));
const letter=(s,p,source)=>source.row.find(t=>contains(t.bbox,p)&&ink(s,t.p)===ink(s,p));
function start(s,n,p){
  if(!n||!p)return;
  const candidates=[];
  for(const x of supplies(s)){
    const {source,target}=x,place=letter(s,p,source);
    if(!place)continue;
    const diff=target.row.filter(t=>ink(n,t.p)!==t.color);
    if(diff.length!==1||ink(n,diff[0].p)!==place.color)continue;
    const at=target.row.indexOf(diff[0]);
    if(at!==0&&at!==target.row.length-1)continue;
    const reverse=at!==0;
    const initial=(reverse?source.row.toReversed():source.row).map(t=>t.color);
    const stock=[place.color,...initial.filter(k=>k!==place.color)];
    candidates.push({...x,reverse,stock,guess:stock.slice(0,target.row.length),k:1,origin:s,
      reusable:colors(n,source).includes(place.color),history:[],choices:null});
  }
  return candidates[0];
}
function ledger(s,n,draft){
  const {axis,guess,stock,target,peers,reverse}=draft;
  const order=items=>reverse?items.toReversed():items;
  const row=order(target.row);
  const locks=Array(guess.length).fill(null);
  for(const t of peers){
    const update=order(colors(n,t));
    if(!update.every((h,i)=>h===t.row[i].color||stock.includes(h)))continue;
    for(let i=0;i<locks.length;i++)if(stock.includes(update[i]))locks[i]=update[i];
  }
  // Find the newly written copy by registration, without assuming
  // where history, feedback or the next received letter will lie.
  const across=1-axis,anchor=row[0],gap=(axis?anchor.a:anchor.b);
  const lo=anchor.p[across]-anchor.bbox[across]+1;
  const hi=anchor.bbox[across+2]-anchor.p[across]+1;
  const hypotheses=[];
  for(let j=lo;j+hi<(axis?n.w:n.h);j++){
    if(Math.abs(j-anchor.p[across])<gap||Math.abs(j-draft.source.row[0].p[across])<gap)continue;
    const at=(t,offset=0)=>axis?[j+offset,t.p[1]]:[t.p[0],j+offset];
    if(!row.every((t,i)=>ink(n,at(t))===guess[i])||!row.some(t=>ink(s,at(t))!==ink(n,at(t))))continue;
    if(!row.every((t,i)=>ink(n,at(t,1-lo))===guess[i]&&ink(n,at(t,hi-1))===guess[i]))continue;
    const before=new Set(row.map(t=>ink(s,at(t))));
    if(before.size!==1)continue;
    const [absent]=before;
    const evidence=row.map(t=>{
      const a=ink(n,at(t,-lo)),b=ink(n,at(t,hi));
      return a===b?a:null;
    });
    if(evidence.some(v=>v!=null))hypotheses.push({guess,evidence,locks,absent});
  }
  return hypotheses.length===1?hypotheses[0]:undefined;
}
function resolve(draft,feedback,left,episodeTests){
  const {stock,history,reusable,guess}=draft;
  const domain=draft.domain??assignments(stock,guess.length,reusable);
  const refined=domain.filter(x=>consistent(x,feedback)&&x.some((v,i)=>v!==guess[i]));
  if(!refined.length)return;
  const selected=separate(refined,[...history,feedback]);
  const contingent=left!=null?bindingPlan(refined,selected.query,feedback,left):undefined;
  let probe;
  if(episodeTests&&refined.length<=128&&refined.length>1){
    const tests=reservationTests(refined[0],guess);
    const queries=[selected.query,...refined,...tests.map(t=>t.query)];
    const trial=diagnosticQuery(refined,queries,feedback,left??Infinity,t=>t.length+1);
    probe={tested:queries.length,orderTests:tests.length,trial};
  }
  return {...draft,history:[...history,feedback],domain:refined,
    guess:contingent?.plan?.action??probe?.trial?.query??selected.query,k:0,choices:selected,contingent,
    ...probe&&{probe}};
}

// A click can revise the expression itself. Keep the constraints on
// the unknown target separate from the editable, unfinished query.
function entered(s,t){
  const row=t.reverse?t.target.row.toReversed():t.target.row;
  const code=row.map(v=>ink(s,v.p));
  let count=0;
  while(count<code.length&&t.stock.includes(code[count]))count++;
  if(!code.slice(count).every((v,i)=>v===row[i+count].color))return;
  return code.slice(0,count);
}
function edit(s,n,c,t){
  if(c.d!==6||!c.p||!n)return;
  const before=entered(s,t),after=entered(n,t);
  if(!before||!after||before.length!==t.k)return;
  const row=t.reverse?t.target.row.toReversed():t.target.row;
  const at=row.findIndex(v=>contains(v.bbox,c.p));
  if(at>=0&&at<before.length&&after.length===at&&after.every((v,i)=>v===before[i]))
    return {kind:'erase',retained:at};
  if(at>=0||after.length!==before.length+1||!before.every((v,i)=>after[i]===v))return;
  const place=letter(s,c.p,t.source);
  if(!place||ink(s,place.p)!==after.at(-1))return;
  const mismatch=after.findIndex((v,i)=>v!==t.guess[i]);
  if(mismatch>=0)return {kind:'substitution',retained:mismatch};
}

export class Sequences{
  constructor(lessons,options={}){this.lessons=lessons;this.episodeTests=options.episodeTests;this.contingent=options.contingent;this.boundary()}
  boundary(){this.draft=undefined;this.rejected=false}
  propose(s,menu,left){
    if(this.rejected)return;
    const t=this.draft;
    if(!t){
      if(!this.first||!menu.includes(6))return;
      const offer=supplies(s)[0];
      if(!offer||offer.target.row.length+1>left)return;
      const end=this.first.reverse?-1:0;
      // An unpaired label directly tests whether the supply extends
      // beyond the aligned injection. Otherwise keep the observed end.
      const {source,target,axis}=offer;
      const extent=v=>Math.max(0,coord(target,0)-v.p[axis],v.p[axis]-coord(target,target.row.length-1));
      const extra=source.row.filter(v=>extent(v)>0).sort((a,b)=>extent(b)-extent(a))[0];
      const p=(extra??source.row.at(end)).p;
      return {command:{d:6,p},opening:offer,terminal:false,
        proof:{law:'binding',opening:true,k:0,guess:[],accepted:this.accepted,prior:false,
          overhang:extra?extent(extra):0,previous:this.first.ref}};
    }
    const {guess,k,source,choices}=t;
    if(t.correct!=null){
      const at=t.correct;
      if(guess.length-at+2>left||!menu.includes(6))return;
      const p=t.target.row.at(t.reverse?-at-1:at).p;
      return {command:{d:6,p},terminal:false,erase:at,
        proof:{law:'binding',guess,k,possible:t.domain?.length,erase:at,verified:!!t.erasure,prior:false}};
    }
    if(guess.length-k+1>left)return;
    const full=k===guess.length;
    const palette=this.episodeTests?colors(s,source):undefined;
    const address=palette&&!full?currentAddress(palette,guess[k],t.lastChoice):undefined;
    const verb=predictVerb(this.lessons,menu,6,full);
    let command;
    if(full){
      const how=this.accepted??verb?.name;
      if(!how)return;
      const candidates=menu.filter(d=>family(d)===how&&family(d)!=='point');
      if(candidates.length!==1)return;
      command={d:candidates[0]};
    }else{
      const place=address?source.row[address.index]:source.row.find(r=>ink(s,r.p)===guess[k]);
      if(!place||!menu.includes(6))return;
      command={d:6,p:place.p};
    }
    const possible=t.domain?.length;
    const proof={law:'binding',k,guess,possible,full,reusable:t.reusable,
      ...palette&&{addresses:{address,previous:t.palette,probe:t.probe}},
      ...t.contingent&&!k&&{contingent:t.contingent},
      compared:choices?.tried,residual:choices?.largest,previous:t.history.at(-1),
      prior:full&&!this.accepted&&!!verb,verb:full&&!this.accepted?verb:undefined,accepted:this.accepted};
    return {command,terminal:full&&possible===1,proof};
  }
  effect(n,trial){
    if(trial?.opening){
      const {target}=trial.opening;
      return target.row.some(t=>ink(n,t.p)!==t.color);
    }
    const t=this.draft,{k,target,guess,reverse}=t;
    if(trial?.erase!=null){
      const a=entered(n,t);
      return a?.length===trial.erase&&a.every((v,i)=>v===guess[i]);
    }
    const a=colors(n,target);
    if(k===guess.length)return a.every((v,i)=>v===target.row[i].color);
    if(reverse)a.reverse();
    return a.slice(0,k+1).every((x,i)=>x===guess[i]);
  }
  observe(s,n,c,credit,applied,ref,left){
    if(this.rejected)return;
    const t=this.draft;
    if(!t){
      if(!credit&&c.p)this.draft=start(s,n,c.p);
      if(applied&&!this.draft)this.rejected=true;
      return applied?{ok:!!this.draft}:undefined;
    }
    if(credit){
      if(t.k===t.guess.length&&family(c.d)){
        this.accepted=family(c.d);
        this.first={reverse:t.reverse,ref};
      }
      return {ok:true,credit};
    }
    if(!applied||t.correct!=null){
      const correction=edit(s,n,c,t);
      if(correction){
        const {kind,retained}=correction;
        if(kind==='erase'){
          t.k=retained;
          t.erasure=true;
          if(retained<=t.correct)t.correct=undefined;
        }else{
          t.correct=retained;
          t.k++;
        }
        return {ok:true,correction,possible:t.domain?.length};
      }
      if(t.correct!=null){this.rejected=true;return {ok:false}}
    }
    if(t.k<t.guess.length){
      if(!this.effect(n)){this.rejected=true;return {ok:false}}
      if(this.episodeTests&&c.p){
        const position=t.source.row.findIndex(v=>contains(v.bbox,c.p));
        const visible=x=>colors(x,t.source).filter(v=>t.stock.includes(v));
        const rank=t.source.row.slice(0,position).filter(v=>t.stock.includes(ink(s,v.p))).length;
        t.lastChoice=position;
        t.palette=remainingPalette(visible(s),visible(n),position<0?-1:rank,t.k+1,t.guess.length);
      }
      t.k++;
      return {ok:true};
    }
    const feedback=this.effect(n)&&ledger(s,n,t);
    const branch=feedback&&checkBinding(t.contingent,feedback);
    const revised=feedback&&resolve(t,feedback,this.contingent?left:undefined,this.episodeTests);
    if(!revised){
      if(applied||feedback)this.rejected=true;
      return {ok:false};
    }
    this.accepted=family(c.d);
    this.draft=revised;
    return {ok:true,feedback,possible:revised.domain.length,...branch&&{branch}};
  }
}
