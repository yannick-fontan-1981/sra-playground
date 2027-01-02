import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from '../harness.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {situationRoom,leased} from './situation-room.mjs';
import {fieldCases,possibleCases,signs,proofs} from './situation-cases.mjs';

const archive='docs/unified/evidence/U916b-relation.json.gz';
export const intention=[
  ['known',{}],['rename',{},'renamed'],['opposite',{reverse:true}],['direct',{direct:true}],
  ['noRole',{noIdentity:true}],['permanent',{noTime:true}],['inherited',{inherited:true}],
  ['withdraw',{withdraw:['reasoning.constraints.hall']}]
];
const series={
  known:[fieldCases,intention],
  partial:[possibleCases,[['read',{}],['direct',{direct:true}]]],
  change:[signs,[['read',{}],['blind',{noBeneficiary:true}]]],
  origin:[proofs,[['read',{}],['duplicates',{withoutOrigins:true}],['direct',{direct:true}]]]
};
function summary(rows,values){
  assert.equal(rows.length,values.length);
  const confusion={},right={},forms=new Set(),work={};
  let pressure=0,error=0,falseYes=0,falseNo=0,cut=0;
  for(const [i,{status,proxy,spent,branches,cuts,forms:used}]of values.entries()){
    const key=rows[i].expected,answer=status==='hint'?(proxy?'compatible':'insufficient'):status;
    const pair=key+'/'+answer;
    confusion[pair]=(confusion[pair]??0)+1;
    if(answer!==key){
      error++;
      falseYes+=Number(answer==='compatible');
      falseNo+=Number(answer==='insufficient');
    }else right[key]=(right[key]??0)+1;
    for(const [k,n]of Object.entries(spent))work[k]=(work[k]??0)+n;
    for(const form of used)forms.add(form);
    pressure=Math.max(pressure,branches);
    cut+=cuts;
  }
  assert(pressure<=32);
  return {cases:rows.length,error,falseYes,falseNo,right,confusion,cut,work,
    peak:pressure,forms:[...forms],seal:digest(values)};
}

export async function study(){
  const bundle=await situationRoom('situation-seat',['situated-supply','situated-evidence','situated-profiles']);
  const timings=[],trials={};
  for(const [name,[make,policies]]of Object.entries(series)){
    const rows=make(),details={};
    for(const [arm,policy,field='frame']of policies){
      const started=performance.now();
      const {result,performance:clock}=await leased(bundle,{limit:initialEffort(),policy},async reader=>{
        const result=[];
        for(let i=0;i<rows.length;i+=32){
          const batch=rows.slice(i,i+32).map(t=>t[field]);
          const {result:output}=await reader.send({frames:batch});
          result.push(...output);
        }
        return result;
      });
      assert.equal(clock.state.queries,rows.length);
      timings.push({name,arm,wallMs:performance.now()-started,...clock});
      const scores=summary(rows,result);
      if(['read','direct','rename','opposite','known'].includes(arm))assert.equal(scores.error,0);
      details[arm]={scores,values:result};
    }
    trials[name]={input:digest(rows),details};
  }
  const known=trials.known.details;
  const decision=xs=>xs.map(v=>v.status);
  assert.deepEqual(decision(known.known.values),decision(known.rename.values));
  assert.deepEqual(known.known.values,known.opposite.values);
  assert(known.withdraw.values.every(t=>t.status==='unresolved'));
  return {trials,manifest:bundle.manifest,timings};
}
export function verify({trials,manifest}){
  assert(manifest.listing.every(([path])=>path.startsWith('src/')||
    path==='scripts/unified/relational/situation-seat.mjs'));
  for(const [name,[make,policies]]of Object.entries(series)){
    const rows=make(),{input,details}=trials[name];
    assert.equal(input,digest(rows));
    for(const [arm]of policies){
      const {scores,values}=details[arm];
      assert.deepEqual(scores,summary(rows,values));
      if(['read','direct','rename','opposite','known'].includes(arm))assert.equal(scores.error,0);
    }
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  if(process.argv[2]==='--review'){
    verify(read(archive));
    console.log('checked',archive);
  }else{
    const report=JSON.parse(JSON.stringify(await study()));
    verify(report);
    if(process.argv[2]==='--write'){
      assert(!existsSync(archive));
      save(archive,report);
    }
    if(process.argv[2]!=='--dev'){
      const old=read(archive);
      assert.deepEqual(old.trials,report.trials);
      assert.deepEqual(old.manifest,report.manifest);
    }
    console.log(report.manifest.seal,digest(report.trials));
    for(const [name,{details}]of Object.entries(report.trials))for(const [arm,{scores:s}]of Object.entries(details)){
      const cpu=report.timings.find(t=>t.name===name&&t.arm===arm).cpu;
      console.log(name,arm,s.cases,s.error,s.falseYes,s.falseNo,s.peak,s.work.edges,s.work.tests,cpu);
    }
  }
}
