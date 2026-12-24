import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';
import {Investigation,click,licensed,numberOf} from './law-program.mjs';
import {classify} from './sequence-classes.mjs';

const inside=(t,box)=>t.x>box.x&&t.y>box.y&&t.x+t.w<box.x+box.w&&t.y+t.h<box.y+box.h;
function parts(rows){
  return geometricComponents(rows).map(({area,color,rectangular,bbox:[x,y,x2,y2]})=>
    ({area,color,x,y,w:x2+1-x,h:y2+1-y,solid:rectangular}));
}
const head=t=>t.w===t.h&&t.w>=2&&t.area===t.w*t.h-1;
const cells=(a,leader)=>a.filter(t=>t.y===leader.y&&t.h===leader.h&&t.w===t.h&&t.x>leader.x&&t.solid)
  .sort((a,b)=>a.x-b.x);
function sequence(a,leader,panel){
  return cells(a,leader).filter(t=>inside(t,panel)).map(t=>t.color);
}
export function examples(rows){
  if(parts(rows).filter(head).length<5)return;
  for(const {basis,point,local} of orientations(rows)){
    const a=parts(local);
    const leaders=a.filter(t=>head(t)&&local[t.y][t.x]!==t.color);
    if(leaders.length<5)continue;
    const panels=a.filter(t=>!t.solid&&t.w>2&&t.h>2).map(t=>({...t,lines:leaders.filter(v=>inside(v,t))}))
      .filter(t=>t.lines.length>=2&&local[t.y][t.x]===t.color);
    const classes=panels.filter(t=>panels.some(o=>t!==o&&t.w===o.w&&t.h===o.h&&t.color!==o.color&&t.y===o.y))
      .sort((a,b)=>a.x-b.x);
    if(classes.length!==2)continue;
    const table=classes.flatMap((panel,label)=>panel.lines.map(t=>({word:sequence(a,t,panel),label})));
    if(table.some(t=>!t.word.length))continue;
    const labels=classes.map(t=>t.color);
    const question=leaders.filter(t=>t.y>=classes[0].y+classes[0].h);
    if(question.length!==1)continue;
    const lead=question[0];
    const choices=labels.map(color=>a.find(t=>t.color===color&&t.solid&&t.w>lead.w&&
      t.y<=lead.y&&t.y+t.h>=lead.y+lead.h));
    if(choices.some(t=>!t))continue;
    const query=cells(a,lead).map(t=>t.color);
    if(!query.length)continue;
    const buttons=choices.map(t=>point([t.x+Math.floor(t.w/2),t.y+Math.floor(t.h/2)]));
    // A row of identical empty cells under the decisions is a candidate
    // receipt strip. Its interpretation is put at risk on every choice.
    const small=a.filter(t=>t.solid&&t.w===t.h&&t.y>lead.y+lead.h);
    const marks=small.filter(t=>small.some(q=>t!==q&&t.w===q.w&&t.y===q.y&&t.color===q.color))
      .sort((a,b)=>a.x-b.x);
    if(!marks.length)continue;
    return {table,query,choices,buttons,labels,marks,basis,lead,current:0};
  }
}
function receipts(m,rows){
  const r=orientations(rows,m.basis).next().value.local;
  const labels=m.marks.map(t=>m.labels.indexOf(r[t.y][t.x]));
  const unfilled=labels.indexOf(-1),count=unfilled===-1?labels.length:unfilled;
  return {labels:labels.slice(0,count),count,query:cells(parts(r),m.lead).map(t=>t.color)};
}

export class LabeledSequences extends Investigation {
  constructor(k){super(k,'labeled-sequences')}
  recognize(b){
    if(!licensed(b,6))return;
    const m=examples(b.rows);
    if(!m)return;
    m.seen=[];m.history=[];
    return m;
  }
  decide(m,b){
    const result=classify([...m.table,...m.seen],m.query,this.experience);
    if(!result||m.done)return;
    const {best,rival,compatible,ties,dissent,measured}=m.classification=result;
    const cost=m.marks.length-m.current;
    if(cost<1||cost>b.left)return;
    return {command:click(m.buttons[best.label]),cost,law:best.op?'joint':rival?'alternative':'correspondence',
      strength:rival?0.9:0.98,forecast:{classification:m.labels[best.label],receipt:m.current+1},
      evidence:{purpose:'classify',compatible,dissent,ties,best,measured,query:m.query,
        rival:rival?.expression,contrast:result.contrast,examples:m.table.length,verified:m.seen.length}};
  }
  foresee(m,b,action,own){
    m.decision=undefined;
    if(numberOf(action)!==6)return;
    const {x,y}=action.data;
    const choice=m.buttons.findIndex(([u,v],i)=>Math.max(Math.abs(u-x),Math.abs(v-y))<Math.min(m.choices[i].w,m.choices[i].h)/2);
    m.history.push({hash:b.o.frame_hash,count:m.current,query:m.query});
    m.predicted=own?m.classification:classify([...m.table,...m.seen],m.query,this.experience);
    if(choice<0||!m.predicted){m.decision=undefined;return}
    m.decision=choice;
    const correct=m.predicted.best.label===choice;
    const laws=['alternative','correspondence'];
    if(m.predicted.best.op)laws.push('joint');
    return [{relation:'assignment-progress',expect:correct?m.current+1:0,
      read:v=>v?.count,laws,coherences:['C02','C03','C13','C15'],
      prior:m.predicted.best.priors[0],rival:m.predicted.rival?.expression??'different response class'},
      {relation:'conjunction-credit',expect:correct&&m.current+1===m.marks.length,
        read:(_,b,credit)=>credit,onCredit:true,laws,coherences:['C07','C13','C23'],
        rival:'a single correct classification completes the collection'}];
  }
  perceive(m,b,action,next,credit){
    if(!credit)return receipts(m,next.rows);
  }
  revise(m,b,action,next,credit,own,v,results){
    const choice=m.decision;
    const before=m.current;
    const advanced=credit||v?.count===before+1&&v.labels[before]===choice;
    const mistake=!credit&&v?.count===0&&(before>0||next.film?.length>1);
    const notes=[];
    if(choice!=null&&(advanced||mistake)){
      const label=advanced?choice:1-choice;
      m.seen.push({word:m.query,label});
      const best=m.predicted.best;
      if(label===best.label){
        const proof=results[credit?1:0]?.proof;
        if(proof)for(const k of [best.left,best.right])if(k)this.experience.set(k,proof);
      }
      notes.push({observedLabel:label,complement:!!mistake,restored:mistake&&before>0});
    }
    if(!credit){
      if(v?.query.length){m.query=v.query;m.current=v.count}
      else m.done=true;
    }
    return {notes,learned:!!notes.length};
  }
  restore(m,b,control){
    const i=control.host==='reset'?0:m.history.length-1,t=m.history[i];
    if(!t||t.hash!==b.o.frame_hash)return false;
    m.history.length=i;m.query=t.query;m.current=t.count;m.done=false;
    return true;
  }
}
