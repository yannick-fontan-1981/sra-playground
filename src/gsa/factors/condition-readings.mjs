// Derive trials from two consecutive PUBLIC readings. Unseen switches
// may not be scored as silent. Opposite doors can share one enabling
// condition: compare their changes, not the polarity of their marks.
import {held,visibleCondition} from './processes.mjs';
import {conditionFamily,assess,stationaryAgreement} from './condition-branches.mjs';
import {encoded} from './collections.mjs';

const secondary=['crates','mirrors','threats'];
export function subjects(s){
  const material=secondary.filter(k=>s[k].length);
  if(!material.length)return {any:undefined};
  const result={any:undefined,active:['agents'],material:secondary};
  if(material.length>1)for(const name of material)result[name]=[name];
  return result;
}
export function counts(c,s,who){
  const result={};
  for(const [name,participants]of Object.entries(who))
    result[name]=held(s,{plates:c.plates,participants});
  return result;
}
const previous=(g,s,c)=>new Map(c.linked.flatMap(t=>{
  const seen=visibleCondition(g,s,{cells:g.cells},t);
  return seen==null?[]:[[t.i,seen]];
}));
export function followCondition(g,c,before,reading,record){
  const {map,state}=reading;
  const key=c.plates.join(',');
  if(record&&record.key!==key)record=undefined;
  if(!record){
    const who=subjects(before);
    record={who,key,k:c.plates.length,rows:[],last:g.base===before?previous(g,before,c):new Map(),
      prefix:[counts(c,before,who)],unique:new Set()};
  }
  const now=new Map(),observed=new Set();
  for(const t of c.linked){
    const effect=visibleCondition(g,state,map,t);
    if(effect==null)continue;
    now.set(t.i,effect);
    if(record.last.has(t.i))observed.add(effect!==record.last.get(t.i));
  }
  const value=counts(c,state,record.who);
  const history=record.prefix.concat(value);
  const changed=observed.size===1?[...observed][0]:undefined;
  const row={history,changed};
  record.prefix=history.slice(-2);record.last=now;
  const id=encoded([history,changed??null]);
  const fresh=changed!=null&&!record.unique.has(id);
  if(fresh){record.rows.push(row);record.unique.add(id)}
  return {record,row,fresh,clash:observed.size>1};
}
export function inferCondition(record,op='constant',settings={}){
  // JSON drops undefined values. The unrestricted subject exists even
  // after serialising an anonymised transcript for independent replay.
  const options={op,subjects:Object.keys({any:undefined,...record.who}),...settings};
  const scope=conditionFamily(record.k,options);
  const review=assess(scope,record.rows);
  const binding=stationaryAgreement(scope,review);
  return {scope,review,binding};
}
