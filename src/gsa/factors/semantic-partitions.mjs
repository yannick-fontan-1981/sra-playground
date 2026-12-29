// An observed situation can be a child of several active relations.
// Fit categories only from public prior decisions in this universe.
// A partition and all its equivalent spellings receive one vote.
import {opKey} from './effects.mjs';
import {locus,move,unit} from './scene.mjs';
import {interior} from './response-learning.mjs';
import {inquiryTree} from './contingent-inquiry.mjs';
import {intern} from './collections.mjs';

const mode=c=>c.p?'point':move(c.d)?'motion':'activation';
const group=(claims,f)=>[...new Set(claims.map(f))].sort().join('|');
const size=n=>n==null?'none':n<3?n:'many';
const same=(a,b)=>a==null||b==null?'missing':a===b;
const shift=(a,b)=>{
  if(!a||!b||!move(a.d)||!move(b.d))return;
  const u=unit[a.d],v=unit[b.d];
  return u[0]*v[0]+u[1]*v[1];
};
export const attributes=['operation','families','relations','appearance','density','site','arity',
  'substance','form','repeat','activity','partner','orientation','relative','multiplicity','functional'];
export function describeSituation(s,c,claims,last){
  const active=claims.find(a=>a.path[4]==='contact');
  const t=c.p?locus(s,c.p):active?.subject??claims[0]?.subject;
  const k=t?.bounded?t:undefined;
  const former=last?.subject,m=mode(c);
  const position=k?.p;
  const sign=t=>Math.sign(t);
  const delta=c.p&&position?c.p.map((x,j)=>sign(x-position[j])).join('/'):shift(last?.command,c);
  const values=[m,group(claims,a=>a.path.slice(0,2).join('/')),group(claims,a=>a.path.slice(2,5).join('/')),
    group(claims,a=>a.path[6]),group(claims,a=>a.path[7]),group(claims,a=>a.path[5]),
    group(claims,a=>a.path[8]),k?.color,k?.shape,last?opKey(last.command)===opKey(c):'first',
    last?.symbol,group(claims,a=>a.path[9]),m==='motion'?c.d:delta,
    [same(k?.color,former?.color),same(k?.shape,former?.shape),shift(last?.command,c)].join('/'),
    [size(k?.count),size(k?.repeats),size(k?.neighbors?.size)].join('/'),
    group(claims,a=>a.path[3]+'/'+a.expects)];
  return {m,values,subject:k?{shape:k.shape,color:k.color}:undefined,command:c};
}
export function response(before,next,won,over,seen){
  if(won)return 'credit';
  if(over)return 'failure';
  if(!next)return;
  const q=interior(next.rows);
  if(q===interior(before.rows))return 'quiet';
  return seen.has(q)?'return':'fresh';
}
const good=y=>y==='fresh'||y==='credit';
const typename=y=>good(y)?'progress':y;

// Refine an equivalence relation, numbering cells locally. Data from
// proposed inputs are unlabelled. Their distinctness can separate two
// otherwise equivalent models, but never provide a favourable outcome.
export function refine(labels,values){
  const ids=new Map(),out=new Array(labels.length);
  for(let i=0;i<out.length;i++)out[i]=intern(ids,labels[i]*64+values[i]);
  return {labels:out,n:ids.size,key:out.join(',')};
}
function judge(p,records,n,majority){
  const cells=Array.from({length:p.n},()=>({plus:0,minus:0,counts:new Map()}));
  const paired=new Set();
  for(let i=0;i<n;i++){
    const x=cells[p.labels[i]],y=typename(records[i].symbol);
    if(good(records[i].symbol))x.plus++;else x.minus++;
    x.counts.set(y,(x.counts.get(y)??0)+1);
  }
  let correct=0,wrong=0,covered=0,contradicted=0;
  for(const c of cells){
    const {plus:a,minus:b}=c;
    if(a+b<2)continue;
    if(a&&b)contradicted++;
    // Leave each paid action out before determining the majority.
    if(a-1>b){correct+=a;paired.add(true)}
    if(a-1<b)wrong+=a;
    if(b-1>a){correct+=b;paired.add(false)}
    if(b-1<a)wrong+=b;
    covered+=a+b;
  }
  if(paired.size<2||!correct||correct<=majority*(correct+wrong))return;
  const predictions=p.labels.slice(n).map(i=>{
    const q=cells[i],best=[...q.counts].sort((a,b)=>b[1]-a[1]);
    if(!best.length||best[0][1]===best[1]?.[1])return;
    return best[0][0];
  });
  if(new Set(predictions.filter(Boolean)).size<2)return;
  const score=((1-majority)*correct-majority*wrong)/Math.sqrt(1+p.axes.length);
  return {predictions,score,correct,wrong,covered,contradicted,axes:p.axes};
}
export function partitions(history,items,{degree=3,limit=512}={}){
  const rows=history.concat(items),n=history.length,stats={possible:0,equivalent:0,visited:0,fit:0,cut:0};
  if(rows.length>63||degree<1||degree>3)throw RangeError('Bounded relation refinement');
  const total=history.filter(t=>good(t.symbol)).length;
  if(total<2||n-total<2||items.length<2)return {stats,rules:[]};
  const majority=Math.max(total,n-total)/n;
  const start=new Array(rows.length).fill(0);
  const predictors=attributes.map((_,i)=>{
    const ids=new Map();
    return rows.map(t=>intern(ids,t.values[i]));
  });
  // Only explore distinct refinements. If two first-level partitions
  // agree, composing either with any further test gives the same result.
  const entries=new Map(),candidates=[],agenda=[{axes:[],labels:start,n:1}];
  for(const p of agenda){
    if(p.axes.length>=degree)continue;
    for(let j=0;j<predictors.length;j++){
      if(p.axes.includes(j))continue;
      const q=refine(p.labels,predictors[j]);
      if(q.n===p.n)continue;
      stats.possible++;
      if(entries.has(q.key)){stats.equivalent++;continue}
      if(entries.size>=limit){stats.cut++;continue}
      const row={...q,axes:p.axes.concat([j])};
      entries.set(q.key,row);
      stats.visited++;
      const result=judge(row,history,n,majority);
      if(result){candidates.push(result);stats.fit++}
      if(q.n<=rows.length-2)agenda.push(row);
    }
  }
  // Remove repeated predictions from the vote, even when the internal
  // explanations of earlier cases are different.
  const rules=new Map();
  for(const x of candidates.sort((a,b)=>b.score-a.score)){
    const k=x.predictions.map(y=>y??'?').join('/');
    if(!rules.has(k))rules.set(k,x);
  }
  return {stats,rules:[...rules.values()]};
}
export function evaluateChoices(rules,items,{left=3,depth=3,canRestore=false,limit=1500}={}){
  const worlds=rules.slice(0,16);
  const guesses=items.map((_,i)=>{
    const votes=worlds.map(t=>t.predictions[i]).filter(Boolean);
    const n=votes.length,yes=votes.filter(t=>t==='progress').length;
    return {n,yes,probability:(yes+1)/(n+2)};
  });
  if(!worlds.length)return {guesses};
  const choices=items.map((x,i)=>({i,key:opKey(x.command),cost:1}))
    .sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0);
  const predict=(r,c)=>{
    const y=r.predictions[c.i];
    if(y==null)return;
    if(y==='progress')return {goal:true};
    // A return to a known different scene is not a free retry. The
    // caller can instead abstain from planning any continuation there.
    return {goal:false,signal:y,restore:y==='return'?1:0,stop:y==='failure'||(y==='return'&&!canRestore)};
  };
  const r=inquiryTree({worlds,choices,predict,budget:left,depth,limit});
  return {guesses,tree:r.tree,work:r.work,cut:r.cut};
}
