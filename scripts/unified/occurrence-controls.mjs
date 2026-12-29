import {referenceTest,referenceSets} from '../../src/gsa/factors/episode-reference.mjs';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';

// The same prior reference can prescribe resemblance or avoidance.
// A successful forced choice is compatible with both and supports neither.
// Only a split between actual alternatives can reinforce or refute a law.
export function contrastReferences(history,items,view='identity'){
  const accepted=history.filter(Boolean),pool=referenceSets(accepted).sets;
  if(!accepted.length)return {laws:[],choices:[],confirmed:0};
  const rules=[];
  const select=(base,candidates,opposite)=>{
    const seen=new Set(base.map(t=>t[view]).filter(v=>v!=null));
    if(!seen.size)return [];
    return candidates.flatMap((t,i)=>t[view]!=null&&seen.has(t[view])!==opposite?[i]:[]);
  };
  const prior=accepted.map((event,j)=>j&&referenceSets(accepted.slice(0,j)).sets);
  for(const [scope,base]of Object.entries(pool))for(const avoid of [false,true]){
    let yes=0,no=0;
    for(let j=1;j<accepted.length;j++){
      const event=accepted[j],observed=event.items.indexOf(event.chosen);
      if(observed<0||event.compelled||event.items.some(t=>t[view]==null))continue;
      const allowed=select(prior[j][scope],event.items,avoid);
      if(!allowed.length||allowed.length===event.items.length)continue;
      if(allowed.includes(observed))yes++;else no++;
    }
    const options=select(base,items,avoid);
    rules.push({scope,avoid,yes,no,options});
  }
  const open=rules.filter(t=>!t.no&&t.options.length&&t.options.length<items.length);
  const choices=[...new Set(open.flatMap(t=>t.options))];
  const confirmed=open.filter(t=>t.yes>0).length;
  return {laws:rules,choices,confirmed,...choices.length===1&&confirmed&&items.every(t=>t[view]!=null)&&{unique:choices[0]}};
}
// Independent construction from observed items. A missing counterpart
// leaves an action unconstrained, rather than falsifying the mechanism.
function eligible(mode,h,items){
  const v=h[h.length-1],spared=t=>t.items.filter(x=>x!==t.chosen);
  let take;
  switch(mode){
   case 'prime':take=h[0].items;break;
   case 'parity':take=h.flatMap(t=>t.items).filter((u,i,p)=>p.filter(t=>t.identity===u.identity).length%2);break;
   case 'oldChoice':take=[h[0].chosen];break;
   case 'recent':take=v.items;break;
   case 'chosen':take=[v.chosen];break;
   case 'residue':take=spared(v);break;
   case 'cumulative':take=h.flatMap(spared);break;
   case 'all':take=h.flatMap(t=>t.items);break;
   default:throw Error('Unknown reference');
  }
  return items.flatMap((x,i)=>take.some(t=>t.identity===x.identity)?[i]:[]);
}
const familiar=['recent','chosen','residue','cumulative','all'];
const outside=['prime','parity','oldChoice'];
function possible(h,items,modes){
  const options=[];
  for(const mode of modes){
    let open=true;
    for(let i=1;i<h.length;i++){
      const a=eligible(mode,h.slice(0,i),h[i].items);
      if(a.length&&!a.includes(h[i].items.indexOf(h[i].chosen))){open=false;break}
    }
    if(!open)continue;
    const a=eligible(mode,h,items);
    if(a.length===1)options.push(a[0]);
  }
  return new Set(options);
}
function extended(h,items){
  const t=referenceTest(h,items);
  if(t.unique==null)return {t};
  const options=t.laws.filter(l=>l.choices.length&&!l.failures);
  const rivals=options.some(l=>l.choices.some(k=>k!==t.unique));
  const a=options.filter(l=>l.tests&&l.choices.includes(t.unique));
  const contrast=a.some(l=>h.some((event,i)=>{
    if(!i)return false;
    const x=eligible(l.mode,h.slice(0,i),event.items);
    return x.length&&x.length<event.items.length&&x.includes(event.items.indexOf(event.chosen));
  }));
  return {t,contrast,rivals,clear:contrast&&!rivals};
}
export function lab(width=3,depth=3){
 const sets=Array.from({length:2**width-1},(_,i)=>Array.from({length:width},(_,j)=>({identity:j})).filter(x=>(i+1)&(1<<x.identity)));
 const frames=sets.flatMap(items=>items.map(chosen=>({items,chosen})));
 const empty=()=>({offered:0,agreed:0,opposed:0,mixed:0,evidence:0,alternative:0,alone:0});
 const r={width,depth,histories:0,scenes:0,known:0,unseen:0,raw:empty(),contrast:empty(),clear:empty(),signed:empty(),double:empty(),both:empty(),newChoices:0,flipped:0};
 function step(h){
   if(h.length!==depth){for(let frame of frames)step(h.concat(frame));return}
   r.histories++;
   for(const items of sets.filter(t=>t.length>1)){
     r.scenes++;
     const present=possible(h,items,familiar),novel=possible(h,items,outside);
     r.known+=Number(!!present.size);r.unseen+=Number(!!novel.size);
     const {t,contrast,clear}=extended(h,items);
     const signed=contrastReferences(h,items);if(signed.unique!=null&&t.unique==null)r.newChoices++;
     if(signed.unique!=null&&t.unique!=null&&signed.unique!==t.unique)r.flipped++;
     const twice=signed.unique!=null&&signed.laws.some(l=>!l.no&&l.yes>=2&&l.options.length===1&&l.options[0]===signed.unique);
     for(const [name,ok]of [['raw',t.unique!=null],['contrast',contrast],['clear',clear],
       ['signed',signed.unique!=null],['double',twice],['both',signed.unique!=null&&signed.unique===t.unique&&contrast]]){
       if(!ok)continue;
       const choice=['signed','double'].includes(name)?signed.unique:t.unique;
       const z=r[name];z.offered++;
       if(present.has(choice))z.agreed++;
       if(present.size>1&&present.has(choice))z.mixed++;
       if(present.size&&!present.has(choice))z.opposed++;
       z.evidence+=Number(novel.has(choice));
       z.alternative+=Number(!!novel.size&&!novel.has(choice));
       z.alone+=Number(!novel.size);
     }
   }
 }
 step([]);
 for(const key of ['raw','contrast','clear','signed','double','both']){
   const test=r[key];
   assert.equal(test.offered,test.evidence+test.alternative+test.alone);
   assert(test.offered<=r.scenes);
 }
 return r;
}
if(import.meta.main){
  const [mode,tag]=process.argv.slice(2);
  assert.match(tag,/^U\d+[a-z]+$/);
  const path='docs/unified/evidence/'+tag+'-references.json';
  const scope='Synthetic choice histories including forced choices. Test only the compatibility of a forecast with the unique recommendations of still possible reference rules. No game data or decisions.';
  const data=[lab(),lab(4,3),lab(3,4)];
  const text=JSON.stringify({scope,held:outside,data},null,2)+'\n';
  if(mode==='--save')writeFileSync(path,text,{flag:'wx'});
  else {assert.equal(mode,'--check');assert.equal(readFileSync(path,'utf8').replaceAll('\r\n','\n'),text)}
  console.log(data.map(t=>[t.scenes,t.raw.offered,t.contrast.offered,t.signed.offered,t.double.offered]));
}
