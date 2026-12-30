// Counterfactual valuations only. Nothing here accepts a transition or writes
// into an episode. The only stable input is the compiled dictionary.
import {record} from './catalogue.mjs';
import {applyForm, normalize} from './contracts.mjs';

export function bounds(atlas, settings, extra=[]) {
  record(settings, [], ['limit','withdraw',...extra]);
  const {limit=32,withdraw=[]}=settings;
  if (!Number.isInteger(limit)||limit<0||limit>32||
      !Array.isArray(withdraw)||!withdraw.every(id=>atlas.find('id',id).length))
    throw Error('Invalid search budget or withdrawal');
  return {limit,withdrawn:new Set(withdraw)};
}

export function evaluateCases(atlas, goal, rows, settings={}) {
  const {limit,withdrawn}=bounds(atlas,settings,['reuse']);
  const {reuse=true}=settings;
  if (typeof reuse!=='boolean'||!Array.isArray(rows)||!rows.length||rows.length>32)
    throw Error('Invalid hypothetical cases');
  atlas.properties(goal);
  const results=[],calls=[],cache=new Map(),producers=new Map();
  const cost={branches:0,attempts:0,shared:0,reads:0,lookups:0,links:0,actions:0};
  const protectedTerm=k=>k.startsWith('rights.')||k.startsWith('public.');
  const rules=k=>{
    if (!producers.has(k)) {
      cost.lookups++;
      producers.set(k,atlas.find('effect',k).filter(f=>!withdrawn.has(f.id)));
    }
    return producers.get(k);
  };
  for (const row of rows) {
    record(row,[],Object.keys(row));
    if (Object.keys(row).length>128) throw Error('Too many bindings');
    const facts=new Map();
    for (const [k,v] of Object.entries(row)) {
      if (protectedTerm(k)||k===goal||atlas.find('effect',k).length)
        throw Error('Only free hypothetical premises may be supplied');
      facts.set(k,normalize(atlas.properties(k).type,v));
    }
    const memo=new Map(),stack=new Set(),proof=[];
    function remember(node) {
      node.index=proof.length;
      proof.push(node);
      memo.set(node.term,node);
      return node;
    }
    function solve(term) {
      if (memo.has(term)) return memo.get(term);
      if (facts.has(term)) {
        cost.reads++;
        return remember({term,status:'found',source:'hypothesis',value:facts.get(term)});
      }
      if (stack.has(term)) return {term,status:'cycle',index:null};
      if (stack.size>=32) return {term,status:'budget',index:null};
      const list=rules(term);
      if (!list.length) return remember({term,status:'missing'});
      // This variant only factors unambiguous programs. The episode resolver
      // handles competing interpretations and independent explicit support.
      if (list.length!==1) return remember({term,status:'ambiguous'});
      const f=list[0],parents=[],args=[];
      stack.add(term);
      const done=data=>{
        stack.delete(term);
        return remember({term,id:f.id,parents,...data});
      };
      for (const k of [...f.guards,...f.inputs]) {
        const node=solve(k);
        cost.links++;
        parents.push(node.index);
        if (node.status!=='found') return done({status:node.status,reason:k});
        if (f.guards.includes(k)) {
          if (!node.value) return done({status:'incompatible',reason:k});
        } else args.push(node.value);
      }
      // Only invocations with all guards true, the same operator and identical
      // canonical arguments share a value. Each case keeps its own parent links.
      const key=JSON.stringify([f.id,args]);
      cost.attempts++;
      let call=reuse?cache.get(key):undefined;
      if (call===undefined) {
        if (cost.branches>=limit) return done({status:'budget',reason:'bindings'});
        cost.branches++;
        let result;
        try {
          result=applyForm(f,args);
        } catch (e) {
          if (e.message!=='Invalid value for '+f.effect.type) throw e;
          result={status:'inapplicable',reason:'result-domain'};
        }
        call=calls.push({id:f.id,...result})-1;
        if (reuse) cache.set(key,call);
      } else cost.shared++;
      return done({...calls[call],call});
    }
    const node=solve(goal);
    results.push({answer:node,proof});
    if (node.status!=='found') return {simulation:true,status:node.status,results,calls,cost};
  }
  return {simulation:true,status:'found',results,calls,cost};
}
