import assert from 'node:assert/strict';
import {supportOrders} from '../../src/gsa/factors/support-orders.mjs';

// Two launch conditions lead to one milestone. Starting another job can
// revoke an access. Compare with a complete enumeration of legal words.
export function supportTrials(){
  let cases=0,necessary=0,substitution=0,shift=0,rebinding=0,uncertain=0,revocations=0;
  for(let links=0;links<64;links++)for(let stop=-1;stop<3;stop++)
    for(let block=-1;block<3;block++)for(const also of [-1,0,1,2]){
      let bit=0;
      const sources=Array.from({length:4},(_,i)=>Array.from({length:i},(_,k)=>[k,links&(1<<bit++)]).filter(t=>t[1]).map(t=>t[0]));
      const opts=(s,item)=>!sources[item].length?[null]:
        sources[item].filter(j=>s.includes(j)&&!(j===block&&stop>=0&&s.includes(stop)));
      const ok=s=>s.includes(3)&&(also<0||s.includes(also));
      const paths=[];
      function visit(word,s){
        if(ok(s)){paths.push(word);return}
        for(let i=0;i<4;i++)if(!s.includes(i))for(const support of opts(s,i))
          visit([...word,{item:i,support}],[...s,i]);
      }
      visit([],[]);
      const base=paths.find(p=>p.length===4&&p.every((t,i)=>t.item===i));
      if(!base)continue;
      const problem={accept:ok,options:opts};
      const actual=supportOrders(base,problem);
      assert(actual.complete);cases++;
      if(stop>=0&&block>=0&&sources.some(a=>a.includes(block)))revocations++;
      for(const {role:{item,kind},status}of actual.contrasts){
        const avoids=paths.some(p=>kind==='omit'?!p.some(t=>t.item===item):
          kind==='shift'?p[item]?.item!==item:!p.some(t=>t.item===item&&t.support===base[item].support));
        assert.equal(status,avoids?'avoidable':'required in model');
        if(kind==='omit'){
          if(!avoids)necessary++;
          else if(actual.omissions[item].blocked!=null)substitution++;
        }
        if(avoids&&kind==='rebind')rebinding++;
        if(avoids&&kind==='shift')shift++;
      }
      const incomplete=supportOrders(base,{...problem,limit:2});
      assert(!incomplete.complete&&!incomplete.contrasts);uncertain++;
    }
  return {cases,necessary,substitution,shift,rebinding,uncertain,revocations};
}
