import assert from 'node:assert/strict';
import {reserve} from '../../src/gsa/factors/reservations.mjs';
import {replacement,compareReplacements,focusedView} from '../../src/gsa/factors/selection.mjs';

// A toolbar, a route filter, or a selector for disjoint inventory bins.
// Some controls require a release. Others consume the previous resource.
export function testSelections(){
  let n=0,aliases=0,unsafe=0;
  const counts={};
  for(const labels of [[1,8,5],['red','blue','green'],[[1,8],[7,4],[0,0]]])
    for(const available of [false,true])for(const edited of [false,true])
      for(const law of ['replace','lock','apply','combine'])
        for(const release of ['clear','hold','apply'])
          for(const a of [[3],[5,4,2],[4,9]])for(const b of [[3],[9,4],[5,2,4],[2,4,7],[13,16]]){
            const controls=[a,b,[13,16]].map((marks,i)=>({control:labels[i],marks}));
            const view=(marks,spent=0)=>focusedView([3-spent,4],marks);
            const current=view(a),desired=view(b),empty=view([]),prior=view([],Number(edited));
            const plan=replacement(current,labels[0],controls,available?prior:null,labels[1]);
            const union=[...new Set([...a,...b])];
            const direct=law==='replace'?desired:law==='lock'?current:law==='apply'?view(b,1):view(union);
            const first=release==='clear'?empty:release==='hold'?current:view([],1);
            const comparison=compareReplacements(plan,{direct:[direct],release:[first,desired],
              undo:available?[prior,desired]:[]});
            const equal=(u,v)=>u.length===v.length&&u.every(x=>v.includes(x));
            const alias=equal(a,b)||equal(b,[13,16]);
            const evidence=law==='replace'||(law==='combine'&&a.every(x=>b.includes(x)));
            const expected=alias?null:evidence?'direct':release==='clear'?'release':available&&!edited?'undo':null;
            assert.equal(comparison.preferred,expected);
            const key=expected??'unknown';
            counts[key]=(counts[key]??0)+1;
            if(alias)aliases++;
            if(edited&&available){
              assert.equal(comparison.results[2].status,'interaction');
              unsafe++;
            }
            n++;
          }
  let inventories=0;
  for(const x of [1,2,4])for(const y of [1,5])for(const replace of [true,false])for(const release of [true,false]){
    const empty={stock:[['a',x],['b',y]],hand:null};
    const expose=s=>s&&focusedView(s.stock.map(([c,q])=>q+Number(c===s.hand)),s.hand==null?[]:[s.hand]);
    const a=reserve(empty,'a'),z=reserve(a,'a',{release});
    const test=replacement(expose(a),'a',['a','b'].map(c=>({control:c,marks:[c]})),expose(empty));
    const result=compareReplacements(test,{direct:[expose(reserve(a,'b',{replace}))],
      release:[expose(z),z&&expose(reserve(z,'b'))],undo:[expose(empty),expose(reserve(empty,'b'))]});
    assert.equal(result.preferred,replace?'direct':release?'release':'undo');
    inventories++;
  }
  return {n,counts,aliases,unsafe,inventories};
}
