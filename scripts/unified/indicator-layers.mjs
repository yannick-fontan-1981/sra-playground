// Use the previously exposed experiments. Keep the signs learned from
// the source worlds fixed. Public inputs are built inside play().
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {play,fingerprint} from './indicator-study.mjs';
import {read,save,settings,caseAt,lanes,compact} from './indicator-transfer.mjs';
import {members,paired} from './indicator-report.mjs';

const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
const clean=x=>JSON.parse(JSON.stringify(x));
const omit=({stamps,...rest})=>clean(rest);
export function arrangements(data,w,p){
  const given=settings(data,w,p);
  const plus={...given.use,layers:true};
  return {original:given.use,use:plus,direct:{...given.direct,layers:true},
    noEdge:{...plus,noEnclosedEdge:true},noInterior:{...plus,noSharedCue:true},
    noControl:{...plus,noSharedTarget:true},noProof:{...plus,withdraw:['world.shapes.hollow']},
    cold:{layers:true},reverse:{...given.reverse,layers:true},simple:{...given.fastest,layers:true}};
}
function compare(t,old){
  assert.deepEqual(omit(t.original),omit(old.use));
  assert.deepEqual(t.direct.commands,t.use.commands);
  assert.deepEqual(t.direct.samples,t.use.samples);
  assert.deepEqual(t.noProof.commands,t.original.commands);
  assert.equal(t.noProof.credit,t.original.credit);
  assert.deepEqual(t.cold.commands[0],t.use.commands[0]);
  for(const arm of Object.values(t))assert(arm.peak<=32);
}
function examine(data,w,i){
  const out=[];
  for(const p of [1,-1]){
    const runs=arrangements(data,w,p);
    for(const lane of lanes(w)){
      const few=[];
      for(const cause of [0,1]){
        const m=caseAt(w,lane,p,cause);
        const old=data.results[i].find(t=>t.p===p&&t.lane===lane.name&&t.cause===cause);
        const order=Object.keys(runs).sort((a,b)=>fingerprint([w.id,lane.name,p,cause,a])
          .localeCompare(fingerprint([w.id,lane.name,p,cause,b])));
        const arms={};
        let proofs;
        for(const arm of order){
          const r=play(m,runs[arm],true);
          arms[arm]=compact(r);
          if(arm==='use')proofs=r.log[0].before.offer.binding?.dual;
        }
        compare(arms,old.arms);
        few.push({p,lane:lane.name,cause,arms,proofs});
      }
      for(const k of Object.keys(runs)){
        const [a,b]=few.map(t=>t.arms[k]);
        assert(Number(a.credit)+Number(b.credit)<=lane.ceiling);
        assert.deepEqual(a.commands[0],b.commands[0]);
      }
      out.push(...few);
    }
  }
  return out;
}
export function sample(data,w,lane,p,cause,key){
  const settings=arrangements(data,w,p);
  const m=caseAt(w,lanes(w).find(t=>t.name===lane),p,cause);
  const i=data.population.findIndex(t=>t.id===w.id);
  const arm=data.results[i].find(t=>t.p===p&&t.lane===lane&&t.cause===cause).arms[key];
  const result=play(m,settings[key],true);
  assert.deepEqual(omit(arm),omit(compact(result)));
  return result.log;
}
export function verify(data,before){
  assert.equal(data.reference,before.sha);
  assert.equal(fingerprint(data.population),fingerprint(before.population));
  assert.equal(fingerprint(data.sources),fingerprint(before.sources));
  for(const [i,group]of data.results.entries()){
    const rows=before.results[i];
    assert.equal(group.length,20);
    for(const {arms,p,cause,lane}of group){
      const old=rows.find(t=>t.lane===lane&&p===t.p&&cause===t.cause);
      compare(arms,old.arms);
    }
  }
  for(const {name}of lanes(data.population[0])){
    const rows=members(data,name),base=paired(rows,'original');
    console.log(name,base.base,base.wins,base.gain,base.loss,base.commands);
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,file,place,k,n]=process.argv.slice(2),base=read(file);
  const sha=git('rev-parse','HEAD'),path=i=>place+'/'+i+'.json.gz';
  if(op==='worker'){
    assert.equal(git('status','--porcelain','--','src/gsa','scripts/unified'),'');
    assert(+n>0&&+k>=0&&+k<+n);
    for(let i=+k;i<base.population.length;i+=+n){
      const w=base.population[i],results=examine(base,w,i);
      save(path(i),{sha,id:w.id,results});
      console.log(w.id,results.length);
    }
  }else if(op==='join'){
    const results=base.population.map((w,i)=>{
      const response=read(path(i));
      assert.equal(response.id,w.id);
      assert.equal(response.sha,sha);
      return response.results;
    });
    const data={...base,sha,reference:base.sha,results};
    verify(data,base);
    save(k,data);
  }else{
    assert.equal(op,'check');
    verify(read(place),base);
  }
}
