// Inverse search over a closed set of operators. Facts and their provenance
// are provided by one frame. The query language has no time travel or action.
import {applyForm,equal,normalize} from './contracts.mjs';
import {record} from './catalogue.mjs';

const MAX_BRANCHES=32;
const priority=['budget','conflict','missing','cycle','inapplicable','incompatible'];
const merge=rows=>priority.find(status=>rows.some(a=>a.status===status))??'missing';

export function query(catalogue,read,requests,settings={}){
  record(settings,[],['limit','depth','strategy','withdraw']);
  const {limit=MAX_BRANCHES,depth=MAX_BRANCHES,strategy='index',withdraw=[]}=settings;
  if(!Number.isInteger(limit)||limit<0||limit>MAX_BRANCHES||
     !Number.isInteger(depth)||depth<0||depth>MAX_BRANCHES||
     !['index','scan','local'].includes(strategy)||
     !Array.isArray(withdraw)||!withdraw.every(id=>catalogue.find('id',id).length))throw Error('Invalid query limit');
  const roots=Array.isArray(requests)?requests:[requests];
  if(!roots.length||roots.length>32)throw Error('Invalid number of goals');
  const goals=roots.map(input=>{
    if(typeof input==='string')input={term:input};
    record(input,['term'],['expected']);
    const {term}=input,info=catalogue.properties(term);
    return Object.hasOwn(input,'expected')?{term,expected:normalize(info.type,input.expected)}:{term};
  });
  const excluded=new Set(withdraw),active=new Set(),memo=new Map(),proof=[],calls=[],traced=new Set();
  const cost={branches:0,applications:0,lookups:0,considered:0,reads:0,shared:0,
    cycles:0,peakDepth:0,nodes:0,actions:0};
  const trace=(term,result)=>{
    const node={...result,term,index:proof.length};
    proof.push(node);
    return node;
  };
  function solve(term,level){
    const memoKey=strategy==='local'&&level>0?'input.'+term:term;
    if(memo.has(memoKey)){cost.shared++;return memo.get(memoKey)}
    if(active.has(term)){
      cost.cycles++;
      return trace(term,{status:'cycle',reason:'ancestor'});
    }
    traced.add(term);
    active.add(term);
    cost.peakDepth=Math.max(cost.peakDepth,active.size);
    const alternatives=[],objections=[],methods=[],facts=read(term);
    let byValue;
    const offer=(value,support)=>{
      // The dominant case is one uncontested source. Defer allocating a
      // canonical conflict index until a second candidate or denial exists.
      if(!alternatives.length){
        alternatives.push({value,supports:[support]});
        return;
      }
      byValue??=new Map([[JSON.stringify(alternatives[0].value),alternatives[0]]]);
      const k=JSON.stringify(value);
      if(!byValue.has(k)){
        const item={value,supports:[]};
        alternatives.push(item);
        byValue.set(k,item);
      }
      byValue.get(k).supports.push(support);
    };
    for(const fact of facts){
      cost.reads++;
      const evidence={ticket:fact.ticket,kind:fact.kind,at:fact.at,until:fact.until};
      if(fact.deny)objections.push({value:fact.value,...evidence});
      else offer(fact.value,evidence);
    }
    const rules=strategy==='scan'?catalogue.scan('effect',term):catalogue.find('effect',term);
    cost.lookups++;
    cost.considered+=strategy==='scan'?catalogue.size:rules.length;
    function tryRule(rule){
      const parents=[],id=rule.id;
      const report=(status,reason)=>({id,status,parents,...reason&&{reason}});
      if(excluded.has(id))return report('missing','withdrawn');
      if(level>0&&strategy==='local')return report('missing','direct-inputs-only');
      if(level>=depth||cost.branches>=limit)return report('budget',level>=depth?'depth':'branches');
      cost.branches++;
      const index=calls.length;
      calls.push({term,id,level});
      for(const key of rule.guards){
        const node=solve(key,level+1);
        parents.push(node.index);
        if(node.status!=='found')return report(node.status,key);
        if(node.value!==true)return report('incompatible',key);
      }
      // Inspect explicit evidence and free inputs before extending the search.
      const order=rule.inputs.map((key,i)=>{
        if(read(key).length)return {key,i,score:0};
        const n=strategy==='scan'?catalogue.scan('effect',key).length:catalogue.find('effect',key).length;
        cost.lookups++;
        cost.considered+=strategy==='scan'?catalogue.size:n;
        return {key,i,score:n?2:1};
      }).sort((a,b)=>a.score-b.score);
      const args=[],links=[];
      for(const {key,i} of order){
        const node=solve(key,level+1);
        parents.push(node.index);
        links[i]=node.index;
        if(node.status!=='found')return report(node.status,key);
        args[i]=node.value;
      }
      cost.applications++;
      let result;
      try{
        result=applyForm(rule,args);
      }catch(e){
        // Never turn an overflow, a malformed result or an exception into a negative fact.
        if(e.message==='Invalid value for '+rule.effect.type)return report('inapplicable','result-domain');
        throw e;
      }
      if(result.status!=='found')return report(result.status,'operator-domain');
      offer(result.value,{id,call:index,parents:parents.slice(),arguments:links});
      return report('found');
    }
    for(const rule of rules)methods.push(tryRule(rule));
    const opposed=value=>byValue?byValue.has(JSON.stringify(value)):
      alternatives.length&&equal(alternatives[0].value,value);
    let result;
    if(methods.some(m=>m.status==='budget'))result={status:'budget',reason:'unexamined-alternative'};
    else if(alternatives.length>1||objections.some(x=>opposed(x.value)))
      result={status:'conflict',reason:'contradictory-support'};
    else if(alternatives.length)result={status:'found',value:alternatives[0].value};
    else {
      const status=merge(methods);
      result={status,reason:methods.find(m=>m.status===status)?.reason??'no-evidence'};
    }
    active.delete(term);
    const node=trace(term,{...result,alternatives,objections,methods});
    // An ancestor may supply an independent answer after this branch returns.
    if(!methods.some(m=>m.status==='cycle'||m.status==='budget'))memo.set(memoKey,node);
    return node;
  }
  const answers=goals.map(({term,expected})=>{
    const node=solve(term,0);
    let {status,value,reason}=node;
    if(expected!==undefined&&(
      (status==='found'&&!equal(expected,value))||
      (status==='missing'&&node.objections.some(x=>equal(expected,x.value))))){
      status='incompatible';reason='contradicted';
    }
    return {term,status,index:node.index,...value!==undefined&&{value},...reason&&{reason}};
  });
  cost.nodes=proof.length;
  return {answers,proof,calls,dependencies:[...traced],cost};
}
