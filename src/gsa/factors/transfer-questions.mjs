// One rival explanation per donor. Its action meanings are aligned
// together, before any response from the new situation is available.
import {assess,partitions,popular} from './continuation-conflicts.mjs';
import {reviseAtTest} from './unexpected-reading.mjs';

const popcount=v=>{
  v-=(v>>>1)&0x55555555;
  v=(v&0x33333333)+((v>>>2)&0x33333333);
  return (((v+(v>>>4))&0x0f0f0f0f)*0x01010101)>>>24;
};
function affinity(a,b){
  if(!a.n&&!b.n)return 1;
  let q=0;
  for(let i=0;i<a.bits.length;i++)q+=popcount(a.bits[i]&b.bits[i]);
  return (2*q)/(a.n+b.n);
}
export function repertoire(worlds){
  const dictionary=new Map();
  for(const items of worlds)for(const {survey:q}of items){
    for(const key of q.context)if(!dictionary.has(key))dictionary.set(key,dictionary.size);
    for(const c of q.choices)for(const key of c.roles)if(!dictionary.has(key))dictionary.set(key,dictionary.size);
  }
  function encode(facts){
    const bits=new Int32Array(Math.ceil(dictionary.size/32));
    for(const k of facts){
      const n=dictionary.get(k);
      if(n!==undefined)bits[n>>5]|=1<<(n&31);
    }
    return {bits,n:facts.length};
  }
  const encodeQuery=({context,choices})=>({context:encode(context),
    choices:choices.map(t=>({...t,...encode(t.roles)}))});
  const bank=worlds.map(items=>items.map(({survey},i)=>{
    const {context,choices}=encodeQuery(survey);
    return {context,i,groups:Map.groupBy(choices.map((t,j)=>({...t,j})),t=>t.channel)};
  }));
  return function compare(query,limit=24){
    if(!Number.isInteger(limit)||limit<1||limit>30||!query.choices.length)throw Error('Invalid number of alternatives');
    const {context,choices}=encodeQuery(query),answers=[];
    for(const [g,items]of bank.entries()){
      let preferred;
      for(const example of items){
        const assoc=[];
        let strength=0;
        for(const c of choices){
          const candidates=example.groups.get(c.channel);
          if(!candidates)break;
          let best=-1,candidate;
          for(const other of candidates){
            const match=affinity(c,other);
            if(match>best||match===best&&c.key&&other.key===c.key){
              best=match;candidate=other;
            }
          }
          assoc.push(candidate.j);strength+=best;
        }
        if(assoc.length!==choices.length)continue;
        const score=affinity(context,example.context)+strength/choices.length;
        if(!preferred||score>preferred.score)preferred={score,g,i:example.i,assoc};
      }
      if(preferred)answers.push(preferred);
    }
    // Read effects only after choosing a whole menu for each hypothesis.
    return answers.sort((a,b)=>b.score-a.score).slice(0,limit).map(({g,i,assoc,score})=>{
      const effects=worlds[g][i].effects;
      return {score,effects:assoc.map(j=>effects[j])};
    });
  };
}
export const answer=keys=>({value:JSON.stringify(keys),facts:new Map(keys.map(k=>[k,2]))});
export const capable=(effects,need)=>{
  let m=0;
  for(let j=0;j<effects.length;j++)if(effects[j].includes(need))m|=1<<(j+1);
  return m||1;
};
export function proposeQuestions(rows,{probes,moves}){
  if(!probes.length||!moves.length||new Set([...probes,...moves]).size!==probes.length+moves.length||
    !rows.length||rows.some(t=>[...probes,...moves].some(j=>!Array.isArray(t[j]))))throw Error('Disjoint choices required');
  const measurements=rows.map(t=>probes.map(j=>t[j])),commitments=rows.map(t=>moves.map(j=>t[j]));
  const tests=partitions(measurements);
  const expected=probes.map(j=>rows.map(row=>answer(row[j])));
  const needs=[...new Set(commitments.flat(2))].sort();
  const questions=needs.map((need,i)=>{
    const masks=commitments.map(t=>capable(t,need)),prior=popular(masks);
    const decision=assess(masks,tests,tests.map(t=>t.separated),{certificate:false});
    if(decision.immediate)return {need,prior,immediate:decision.immediate};
    const {information,pair,decision:coverage}=decision.selected;
    const substitute=needs.length>1?needs[(i+1)%needs.length]:undefined;
    return {need,substitute,masks,prior,indices:{first:0,information:information.j,pair:pair.j,decision:coverage.j}};
  });
  return {questions,expected};
}
export function interpret(q,expected,seen){
  const r=reviseAtTest(q.masks,expected,seen,{left:q.need,mode:'single'});
  const other=r.unknown&&q.substitute?
    reviseAtTest(q.masks,expected,seen,{left:q.substitute,mode:'single'}).combined:r.combined;
  return {...r,other,conditional:r.unknown?r.combined:r.backed};
}
