// Given two *proposed* operations, imagine how one changes the conditions
// read by the other. No future observation, order label or level number.
import {scan,sameCommand,move,unit} from './scene.mjs';
import {readContributions,recentlyMoved} from './credited-relations.mjs';
import {translatedScene} from './opportunity-memory.mjs';
import {opKey} from './effects.mjs';
import {RelativeEdits} from './relative-edits.mjs';
export const typeOf=c=>c.p?'point':move(c.d)?'move':'press';
const equiv=(a,b)=>typeOf(a)===typeOf(b);
const unique=xs=>[...new Set(xs)].sort();
const literal=/(^|\/)(color|shape|kind|size|area|direction|control|actor|reach)\//;
export function general(t){
  return unique(Object.entries(t).flatMap(([axis,xs])=>xs.filter(k=>!literal.test(k)).map(k=>axis+'/'+k)));
}
function past(list,c){
  const last=list.at(-1),facts=[typeOf(c)];
  if(last){
    if(sameCommand(last,c))facts.push('repeat');
    if(equiv(last,c))facts.push('channel');
    if(move(last.d)&&move(c.d)){
      const [x,y]=unit[last.d],[i,j]=unit[c.d],q=x*i+y*j;
      facts.push(q>0?'straight':q<0?'reverse':'turn');
    }
    if(last.p&&c.p){
      const [x,y]=last.p;
      if(c.p[0]===x||c.p[1]===y)facts.push('aligned');
    }
  }
  if(list.some(t=>sameCommand(t,c)))facts.push('recent');
  if(list.length>1&&sameCommand(list.at(-2),c))facts.push('return');
  return facts;
}
function replace(s,w){
  if(!w?.changes.length)return;
  const rows=s.rows.map(r=>Array.from(r));
  for(const [x,y,v]of w.changes){
    if(rows[y]?.[x]==null||!Number.isSafeInteger(v))return;
    rows[y][x]=v;
  }
  return scan(rows);
}
export function subtract(left,right){
  const a=new Set(left),b=new Set(right);
  return [...a].filter(k=>!b.has(k)).map(k=>[k,1]).concat([...b].filter(k=>!a.has(k)).map(k=>[k,-1]))
    .sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
}
export class OrderReader{
  constructor({historyLimit=16,patches=true}={}){
    this.limit=historyLimit;
    this.edits=patches?new RelativeEdits():undefined;
    this.reset();
  }
  reset(){
    this.history=[];this.prior=undefined;this.motion=undefined;this.edits?.boundary();
  }
  observe(s,c,n,credit=false){
    if(!n||credit||!Number.isInteger(c.d)||c.d<1||c.d>6){this.reset();return}
    // The edit learner sees only the command actually issued.
    this.edits?.update(s,n,c,false,this.edits.predict(s,c));
    this.prior={s,command:c,motion:this.motion};
    this.motion=recentlyMoved(s,c,n,this.motion);
    this.history.push(c);if(this.history.length>this.limit)this.history.shift();
  }
  prepare(s,explain=false){
    const current=readContributions(s,this.prior,this.motion);
    const cache=new Map();
    const examine=c=>{
      const k=opKey(c);
      if(cache.has(k))return cache.get(k);
      const history=past(this.history,c),now=general(current(c));
      const plain=readContributions(s,{s,command:c,motion:this.motion},this.motion);
      const scene=translatedScene(this,s,c);
      const patch=replace(s,this.edits?.predict(s,c));
      const trial={history,now,plain,futures:[]};
      for(const [model,n]of [['translation',scene],['analogy',patch]])if(n){
        const motion=recentlyMoved(s,c,n,this.motion);
        const next=readContributions(n,{s,command:c,motion:this.motion},motion);
        trial.futures.push({model,next});
      }
      cache.set(k,trial);
      return trial;
    };
    function order(a,b,inspect=false){
      const {history,now,plain,futures}=examine(a);
      const base=general(plain(b));
      const after=[],possible=[],forecast=[],predictions=[];
      for(const {model,next}of futures){
        possible.push(model);
        const delta=subtract(general(next(b)),base);
        if(inspect&&delta.length)predictions.push({model,delta});
        if(delta.length)forecast.push(model+'/some');
        for(const [k,v]of delta){
          after.push((v>0?'enable/':'lose/')+k);
          forecast.push(model+'/'+(v>0?'enable/':'lose/')+k);
        }
      }
      const relevance=base.filter(k=>k.startsWith('relation/'));
      return {predictions,history,now:unique([...now,...relevance.map(k=>'pair/'+k)]),possible,
        effect:unique([...after,...forecast])};
    }
    return (a,b)=>{
      const u=order(a,b,explain),v=order(b,a),kind=[typeOf(a),typeOf(b)].sort().join('.');
      const contrast=Object.fromEntries(Object.keys(u).filter(k=>k!=='predictions').map(k=>[k,subtract(u[k],v[k])]));
      return {kind,contrast,...explain&&{predictions:u.predictions,models:u.possible},projected:u.possible.length+v.possible.length,changed:contrast.effect.length>0};
    };
  }
}
