// A simultaneous change can be a useful purpose even if it has no
// witness in either isolated response. Bind two offered roles at once.
import {describeMenu} from './consequence-questions.mjs';
import {answer,proposeQuestions} from './transfer-questions.mjs';
import {evaluateReadings} from './unexpected-reading.mjs';
import {common,firstBit} from './continuation-conflicts.mjs';
import {move,unit,locus} from './scene.mjs';

function relation(s,l,r){
  const terms=[];
  if(move(l.d)&&move(r.d)){
    const a=unit[l.d],b=unit[r.d];
    terms.push(a[0]*b[0]+a[1]*b[1]===0?'turn':'return');
  }
  if(l.p&&r.p){
    const a=locus(s,l.p),b=locus(s,r.p);
    if(a&&b){
      if(a.color===b.color)terms.push('share pigment');
      if(a.shape===b.shape)terms.push('share form');
      if(a===b)terms.push('one subject');
      if(a.neighbors.has(b.i))terms.push('direct contact');
      if(a.area<b.area)terms.push('larger second');
      if(a.area>b.area)terms.push('smaller second');
    }
    if(l.p[0]===r.p[0]||l.p[1]===r.p[1])terms.push('aligned');
  }
  return terms;
}
export function pairSurveys(s,c,d){
  const {context,choices:[a,b]}=describeMenu(s,[c,d]);
  function describe(x,y,m,n){
    const channel=x.channel+'/'+y.channel;
    const roles=[...x.roles.map(k=>'left/'+k),...y.roles.map(k=>'right/'+k),...relation(s,m,n)];
    return {context,choices:[{key:0,channel,roles:roles.sort()}]};
  }
  return [describe(a,b,c,d),describe(b,a,d,c)];
}
export const swap=([a,b,ab,ba])=>[b,a,ba,ab];
export function planOrders(rows){
  return proposeQuestions(rows,{probes:[0,1],moves:[2,3]});
}
export function learnFromTests(q,expected,observations,priority=true){
  if(!observations.length)return q.masks;
  const byTest=observations.map(({j,facts})=>
    evaluateReadings(expected[j],answer(facts),{left:q.need,mode:'single'}));
  const scores=q.masks.map((mask,i)=>{
    let agreements=0,difference=0;
    for(const test of byTest){
      if(test[i].agrees&&priority)agreements++;
      difference+=test[i].distance;
    }
    return {mask,agreements,difference};
  });
  const most=Math.max(...scores.map(t=>t.agreements)),kept=scores.filter(t=>t.agreements===most);
  const nearest=Math.min(...kept.map(t=>t.difference));
  return kept.filter(t=>t.difference===nearest).map(t=>t.mask);
}
export function verdict(masks){
  const support=b=>masks.filter(x=>x&b).length;
  const left=support(2),right=support(4),neither=support(1);
  const positive=left===right?0:left>right?2:4;
  const answer=firstBit(common(masks))||(neither>Math.max(left,right)?1:
    neither===Math.max(left,right)?0:positive);
  return {answer,positive};
}
