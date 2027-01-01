// A controlled effect of substituting one history for another. Readings
// are opaque identifiers of real equivalence classes, not the rule or
// a pair label. The generator and this scorer never enter the learner.
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

export const contracts=['literal','bag','order','support','extent','final','transitions'];
export const settings=['varied','long','opaque','indifferent'];
const binary=s=>s.map(a=>s.map(b=>Number(a===b)));
function semantics(contract,row){
  switch(contract){
    case 'literal':return row.slice();
    case 'order':return binary(row);
    case 'bag':return Object.fromEntries([...new Set(row)].map(a=>[a,row.filter(b=>b===a).length]));
    case 'support':return Object.fromEntries([...new Set(row)].map(a=>[a,true]));
    case 'extent':return row.length;
    case 'final':return row.at(-1);
    case 'transitions':return row.filter((a,i)=>i===0||a!==row[i-1]).length;
    default:throw Error('Unknown consumer');
  }
}
export const sameEffect=(law,pair)=>Number(JSON.stringify(semantics(law,pair[0]))===
  JSON.stringify(semantics(law,pair[1])));
export function sensor(game,row){
  const key=JSON.stringify([game.channel,semantics(game.hidden,row)]);
  return createHash('sha256').update(key).digest().readUIntBE(0,6);
}

export function drawTasks(seed,n=20){
  let seq=0;
  const rand=m=>createHash('sha256').update(seed+':'+seq++).digest().readUInt32BE()%m;
  function shuffle(xs){
    for(let j=xs.length-1;j>0;j--){
      const i=rand(j+1);
      [xs[i],xs[j]]=[xs[j],xs[i]];
    }
    return xs;
  }
  function rows(horizon,offset){
    const a=Array.from({length:horizon},()=>offset+rand(3));
    const perm=shuffle([...a]);
    return [a,perm,a.map(x=>x+7),a.slice(1),[...a,a.at(-1)]];
  }
  function need(p,i){
    const [a,m,q,s,t]=p;
    return [[a,q],[a,m],[q,s],[s,t],[a,t],[a,s],[m,t],[s,m]][i%8];
  }
  const cases=[];
  for(let i=0;i<n;i++)for(const setting of settings){
    const long=setting==='long',length=(long?8:3)+rand(3);
    const y=10*(1+rand(5));
    const base=[[y,y],[y,y],[y+1,y+2,y+3,y+4]];
    const agenda=rows(length,y+10);
    const requests=Array.from({length:6},(_,j)=>setting==='indifferent'?
      j%2?[base[0],base[2]]:[agenda[0],agenda[0]]:need(agenda,j));
    const readable=setting==='opaque'?base.slice(0,2):shuffle(rows(length+rand(2),y+30));
    const transfer=Array.from({length:16},(_,j)=>
      need(rows((long?7:3)+rand(4),100+j*13),j));
    const channel=seed+'-'+i+'-'+setting;
    for(const hidden of contracts){
      const game={channel,hidden,index:i,setting,readable,requests,transfer};
      // The calibration history must not identify a contract by chance.
      const history=base.map(row=>({row,visible:sensor(game,row)}));
      assert.equal(history[0].visible,history[1].visible);
      assert.notEqual(history[0].visible,history[2].visible);
      cases.push({...game,input:{history,readable,requests}});
    }
  }
  return cases;
}

// Determine which contracts remain possible using observed equalities
// only. No negative observation is inferred from an unrequested reading.
export function survivors(examples){
  return contracts.filter(k=>examples.every((a,i)=>examples.slice(i+1).every(b=>
    sameEffect(k,[a.row,b.row])===Number(a.visible===b.visible))));
}
export function answers(rules,pairs){
  return pairs.map(p=>{
    const results=new Set(rules.map(k=>sameEffect(k,p)));
    return results.size===1?[...results][0]:null;
  });
}
export const identified=(rules,pairs)=>answers(rules,pairs).every(t=>t!==null);
export function check(g,trail,transfer,arm){
  const seen=g.input.history.slice(),visited=new Set();
  const sort=xs=>[...xs].sort();
  assert(trail.length>=1&&trail.length<=5);
  for(const [i,t]of trail.entries()){
    const candidates=survivors(seen);
    assert.equal(t.read,i);
    assert.deepEqual(sort(t.rules),sort(candidates));
    assert(candidates.includes(g.hidden));
    assert.deepEqual(t.claims,answers(candidates,g.requests));
    if(t.chosen===null){
      assert.equal(i,trail.length-1);
      break;
    }
    assert(t.pending>0||i>0);
    assert(!visited.has(t.chosen));
    visited.add(t.chosen);
    if(t.enquiry?.applied){
      const trial=t.enquiry.applied;
      const added=trial.plan.map(j=>g.readable[j]);
      const expect=t.rules.map(rule=>{
        let relations=added.map(a=>seen.map(b=>sameEffect(rule,[a,b.row])).join('')).join('');
        if(added.length===2)relations+=sameEffect(rule,added);
        return relations;
      });
      assert.deepEqual(trial.possibility,expect);
    }
    const row=g.readable[t.chosen];
    if(!arm.noRevision)seen.push({row,visible:sensor(g,row)});
  }
  assert.deepEqual(transfer.rules,trail.at(-1).rules);
  assert.deepEqual(transfer.checks,answers(transfer.rules,g.transfer));
  assert(transfer.checks.every((x,j)=>x==null||x===sameEffect(g.hidden,g.transfer[j])));
}
