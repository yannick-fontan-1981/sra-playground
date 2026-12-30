// Compare which *combination* of a preparation and a later action helps.
// No literal address, ink, command number, participant name or identity
// from the original game is part of a transferable predicate.
import {readContributions,recentlyMoved} from './credited-relations.mjs';
import {move,locus,descriptive,sameCommand,displacements} from './scene.mjs';

// Local actor identity also embeds its ink and mask. Never transfer an
// attribute containing a literal code, including nested projections.
const local=/\d|(?:^|\/)(shape|kind|actor|color|area|size|direction|control)\//;
const axes=['role','delta','relation'];
function marks(t){
  if(!t)return [];
  const d=descriptive(t);
  return Object.keys(d).filter(k=>d[k]);
}
const classify=a=>a.p?'point':move(a.d)?'motion':'press';
const tags=(prefix,terms)=>terms.map(t=>prefix+t);
const pair=(distinction,j)=>!!(distinction&1<<j);
export function preparation(s,b,next){
  const previous={s,command:b};
  const read=readContributions(next,previous,recentlyMoved(s,b,next));
  const recipient=b.p&&locus(s,b.p);
  const fixed=tags('prior/',[classify(b),...marks(recipient)]);
  const {lost,gain,pairs}=displacements(s,next);
  if(s.rows.length!==next.rows.length||s.rows.some((row,i)=>row.length!==next.rows[i].length||
    row.some((v,j)=>v!==next.rows[i][j])))fixed.push('prior/changed');
  if(lost.length>gain.length)fixed.push('prior/fewer');
  if(lost.length<gain.length)fixed.push('prior/more');
  if(pairs.length>1)fixed.push('prior/several');
  if(pairs.length===1)fixed.push('prior/one');
  return a=>{
    const t=read(a);
    const fields=axes.flatMap(k=>tags(k+'/',t[k].filter(item=>!local.test(item))));
    const input=locusOrEmpty(s,a);
    const own=tags('action/',[classify(a),...marks(input)]);
    if(sameCommand(a,b))fields.push('pair/repeat');
    if(recipient&&input&&recipient===input)fields.push('pair/shared');
    if(a.p&&b.p&&a.p.some((x,i)=>x===b.p[i]))fields.push('pair/axis');
    return [...new Set([...fixed,...own,...fields])].sort();
  };
}
const locusOrEmpty=(s,a)=>a.p&&locus(s,a.p);
export function distinguish(options){
  const tags=new Map();
  if(options.length!==4)throw Error('Two preparations and two continuations needed');
  options.forEach((v,j)=>{for(const f of v)tags.set(f,(tags.get(f)??0)|(1<<j))});
  return tags;
}
export function polarity(mask){
  return Number(pair(mask,0))-Number(pair(mask,1))-Number(pair(mask,2))+Number(pair(mask,3));
}
export function* distinguishingRules(tags,{pairs=true}={}){
  const variables=[...tags].filter(([,v])=>v!==15&&v!==0).sort(([a],[b])=>a<b?-1:a>b?1:0);
  for(const [i,[k,x]]of variables.entries()){
    if(polarity(x))yield [k,Math.sign(polarity(x))];
    if(!pairs)continue;
    for(let j=0;j<i;j++){
      const [other,y]=variables[j],z=x&y;
      if(polarity(z))yield [other+'&'+k,Math.sign(polarity(z))];
    }
  }
}
// Keep opportunities, votes and the signed effect distinct. Opposite
// predictions on all training tables are one distinction with opposite sign.
export function infer(games,{pairs=true,minimum=2}={}){
  const claims=new Map();
  let tested=0,cases=0,raw=0;
  for(const g of games){
    const row=new Map();
    for(const {tags,outcome}of g){
      if(!outcome)continue;
      const i=++cases;
      for(const [term,sign]of distinguishingRules(tags,{pairs})){
        tested++;
        if(!claims.has(term))claims.set(term,{index:[],orientation:sign,net:0,replicated:0});
        const h=claims.get(term);
        h.index.push(sign*h.orientation*i);
        row.set(h,(row.get(h)??0)+sign*Math.sign(outcome));
      }
    }
    for(const [h,result]of row){
      if(!result)continue;
      h.net+=Math.sign(result);h.replicated++;
    }
  }
  const groups=new Map();
  for(const [term,h]of claims){
    if(h.replicated<minimum||!h.net)continue;
    raw++;
    const id=h.index.join(',');
    const g=groups.get(id)??{support:h.replicated,net:h.net*h.orientation,alternatives:[]};
    g.alternatives.push({tests:term.split('&'),orientation:h.orientation});
    groups.set(id,g);
  }
  const rules=[...groups.values()].map(g=>{
    const size=Math.min(...g.alternatives.map(v=>v.tests.length));
    return {...g,weight:g.net/(g.support+2),alternatives:g.alternatives.filter(v=>v.tests.length===size)};
  });
  return {tested,cases,raw,unique:claims.size,rules};
}
export function estimate(rules,attributes){
  const facts=attributes instanceof Set?attributes:new Set(attributes);
  let value=0;
  for(const {weight,alternatives}of rules){
    let score=0;
    for(const h of alternatives)if(h.tests.every(k=>facts.has(k)))score+=h.orientation;
    value+=weight*score/alternatives.length;
  }
  return value;
}

// The interaction predicts a pairing. It has no authority to choose
// which of the paired actions to take. A second, independent source of
// evidence (the current game) ranks the remaining alternatives.
export function compatible(local,transferred,{tie=1e-8}={}){
  if(local.length!==4||transferred.length!==4||!local.concat(transferred).every(Number.isFinite))
    throw Error('Expected two finite scores for each combination');
  const delta=transferred[0]-transferred[1]-transferred[2]+transferred[3];
  const sign=Math.abs(delta)<tie?0:Math.sign(delta);
  const spread=1+Math.max(...local)-Math.min(...local);
  const effect=[sign,-sign,-sign,sign];
  return {delta,sign,effect,scores:local.map((v,i)=>v+effect[i]*spread)};
}
