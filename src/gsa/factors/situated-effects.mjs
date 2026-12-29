// Keep the exact placement and the transformed analogy as two
// witnesses. Evidence acquired at the site has the first opportunity
// to speak. An unmeasured rival is neither confirmed nor refuted.
import {RelativeEdits,edits} from './relative-edits.mjs';
import {interior,quality} from './response-learning.mjs';
export const forecastTotals=()=>Object.fromEntries('issued overlap disagree inherited local measured precise partial wrong complete transmitted returned novel stopped correct revised newLocal oldLocal sampled noCamera processed'.split(' ').map(k=>[k,0]));

export function future(rows,writes){
  if(!writes?.length)return;
  const next=rows.slice(),renewed=new Set();
  for(const [x,y,v]of writes){
    if(!Number.isInteger(x)||!Number.isInteger(y)||rows[y]?.[x]==null)return;
    if(!renewed.has(y)){next[y]=rows[y].slice();renewed.add(y)}
    next[y][x]=v;
  }
  return next;
}
function exchangeable(a,b){
  if(a.changes.length!==b.changes.length)return false;
  const sites=new Map(a.changes.map(([x,y,v])=>[x+','+y,v]));
  return b.changes.every(([x,y,v])=>sites.get(x+','+y)===v);
}
export class SituatedEffects{
  constructor(){
    this.here=new RelativeEdits({turn:false,shift:false,rename:false});
    this.anywhere=new RelativeEdits();
    this.counts=forecastTotals();
    this.calibration=new Map();this.boundary();
  }
  boundary(){
    this.here.boundary();this.anywhere.boundary();
    this.seen=new Set();
  }
  start(s){
    this.current=interior(s.rows);this.seen.add(this.current);
  }
  predict(s,c){
    const local=this.here.predict(s,c),rival=this.anywhere.predict(s,c);
    const q=local||rival;
    if(!q)return {local,rival};
    const alternate=!!local&&!!rival&&!exchangeable(local,rival);
    const frame=future(s.rows,q.changes);
    const state=interior(frame);
    const mode=state===this.current?'stopped':this.seen.has(state)?'returned':'novel';
    // Count successes of this forecast type at predicting an observable
    // novelty, separately from the exactness of its individual edits.
    const name=[...q.path,mode].join('/');
    const record=this.calibration.get(name);
    const n=record?.n??0;
    const estimate=(1+(record?.novel??0))/(2+n);
    const rate=(1+(record?.precise??0))/(2+n);
    return {local,rival,q,alternate,mode,name,n,estimate,rate};
  }
  observe(s,n,c,credit,failed,t){
    const r=this.counts;
    r.processed++;
    const a=this.here.update(s,n,c,credit,t?.local);
    const b=this.anywhere.update(s,n,c,credit,t?.rival);
    if(t?.q){
      const {local,rival,alternate,q,name,mode}=t;
      r.issued++;r[local?'local':'inherited']++;
      r.overlap+=Number(!!local&&!!rival);r.disagree+=Number(alternate);
      const ok=local?a:b;
      if(ok==null)r.noCamera++;
      else{
        const actual=edits(s,n);
        r.measured++;
        if(ok){
          r.precise++;r.complete+=Number(actual.length===q.changes.length);
          r.transmitted+=Number(q.transfer);
        }else if(q.changes.some(([x,y,v])=>n.rows[y]?.[x]===v))r.partial++;
        else r.wrong++;
        r.oldLocal+=Number(!!a);
        r.newLocal+=Number(ok&&!a);
        r.revised+=Number(!!local&&a!==b&&b!=null);
        r[mode]++;
        const positive=quality(this.seen,n.rows,false,failed)>0;
        const correct=positive===(mode==='novel');
        r.correct+=Number(correct);
        const outcome=this.calibration.get(name)??{n:0,precise:0,novel:0};
        outcome.n++;outcome.precise+=Number(ok);outcome.novel+=Number(positive);
        this.calibration.set(name,outcome);r.sampled+=Number(t.n>0);
      }
    }
    if(credit||failed||!n)this.boundary();
  }
}
export function variation(t){
  if(!t?.q)return 0;
  return t.mode==='novel'?1:t.mode==='returned'?-1:0;
}
export function calibrated(t){
  if(!t?.n)return 0;
  return (2*t.estimate-1)*t.rate*Math.min(1,t.n/4);
}
