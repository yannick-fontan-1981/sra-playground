// Sequential, open-loop test on admitted episodes only. The predictors
// see the prior level credits and the present menu. No current answer,
// issue time or end-of-level flag is supplied before a proposal.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {observations} from './criterion-bound.mjs';
import {read,save,digest} from './harness.mjs';
import {actionRoles,timing,situation,decisions,progress,preparation,changes} from '../../src/gsa/factors/criterion-profiles.mjs';
import {tokens} from '../../src/gsa/factors/effect-criteria.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {representatives} from '../../src/gsa/factors/credited-relations.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';

const arms={role:{only:true},events:{state:false},world:{},lagged:{lag:true},
  positive:{negative:false},separate:{group:false}};
const factorial={positiveRole:{only:true,negative:false},positiveEvent:{state:false,negative:false},
  positiveLag:{lag:true,negative:false},positiveSeparate:{group:false,negative:false},
  positiveTime:{time:{negative:false}},positiveChoice:{choice:{negative:false}}};
const acquired={newState:{negative:false,relative:true},
  newTiming:{time:{negative:false,relative:true}},
  prepared:{negative:false,phase:true},preparedTiming:{time:{negative:false},phase:true},
  started:{negative:false,started:true},startedTiming:{time:{negative:false},started:true}};
const thresholds=['possible','majority','certain'];
function describe(variants){
  return Object.fromEntries(Object.keys(variants).map(k=>[k,
    {available:0,interrupted:0,unresolved:0,roles:0,contexts:0,
      ...Object.fromEntries(thresholds.map(m=>[m,{selected:0,hit:0,earlier:0,unknown:0,last:0}]))}]));
}
function keys(view){
  const cases=representatives(scan(view.view),view.menu);
  return [...new Set(cases.map(opKey))];
}

export function predict(root,pictures,variants=arms){
  const counts=describe(variants),log=[],requests=[];
  let warm=0;
  for(const {code,source,episodes} of observations(root)){
    const data=read(join(pictures,code+'.json.gz'));
    assert.equal(data.digest,source);
    assert.equal(data.digest,digest(data.examples));
    const history=[];
    for(const [k,episode] of episodes.entries()){
      if(k===0){history.push(episode);continue}
      warm++;
      const fields=episode.map(()=>undefined),choices=episode.map(()=>undefined);
      const level=k+1;
      for(const [name,opts] of Object.entries(variants)){
        const row=counts[name],role=actionRoles(history,opts.choice??opts);
        const clock=opts.only?undefined:timing(history,opts.time??opts);
        const phase=opts.phase&&preparation(history);
        if(role.log.cut||clock?.log.cut||phase&&phase.log.cut){row.interrupted++;continue}
        if(phase&&!phase.rules.length){row.unresolved++;continue}
        if(!role.rules.length||clock&&!clock.rules.length){row.unresolved++;continue}
        row.available++;
        row.roles+=role.rules.length;
        row.contexts+=clock?.rules.length??0;
        const first={};
        for(const [index,current] of episode.entries()){
          const u=opts.lag?Math.floor(index/2):index;
          const context=opts.state===false||opts.only?undefined:
            fields[u]??=situation(episode[u].measured);
          const offered=choices[index]??=current.choices.map(v=>tokens(v));
          if(opts.started&&!index&&history.every(x=>x.length>1))continue;
          if(phase&&!progress(phase,fields[0],context))continue;
          const world=(opts.time??opts).relative?changes(context,fields[0]):context;
          const answer=decisions(role,clock,offered,world);
          for(const m of thresholds){
            const i=answer[m],v=row[m];
            if(i==null)continue;
            const same=current.index===i,credit=index+1===episode.length;
            if(credit&&same)v.last++;
            if(first[m])continue;
            v.selected++;
            const labels=keys(data.examples[current.at]);
            assert.equal(labels.length,offered.length);
            const issued=labels[i];
            assert(issued);
            first[m]={offset:index,issued,same,success:same?credit:null};
            if(!same){
              requests.push({code,level,index:current.at,arm:name+'/'+m,issued});
              v.unknown++;
            }else if(credit)v.hit++;
            else v.earlier++;
          }
        }
        log.push({code,level,name,first,role:role.log,timing:clock?.log,...phase&&{phase:phase.log}});
      }
      history.push(episode);
    }
  }
  return {scope:'admitted levels only, chronological prefixes. Unplayed actions unknown until separate native tests.',
    warm,counts,requests,log};
}

export function score(prediction,native){
  assert.equal(native.requests,digest(prediction.requests));
  const results={};
  for(const [name,row] of Object.entries(prediction.counts)){
    results[name]={};
    for(const m of thresholds){
      const p=row[m],r=native.answers[name+'/'+m];
      assert.equal(p.unknown,r?.tested??0);
      results[name][m]={...p,credited:p.hit+(r?.credit??0),interventions:r?.tested??0};
    }
  }
  return results;
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [root,pictures,file,kind]=process.argv.slice(2);
  assert(!kind||['factorial','acquired'].includes(kind));
  const result=predict(root,pictures,kind==='acquired'?acquired:kind?factorial:arms);
  save(file,result);
  console.log(result.warm,result.requests.length);
  for(const [k,v] of Object.entries(result.counts))console.log(k,v.available,v.interrupted,v.unresolved,
    ...thresholds.map(m=>[v[m].selected,v[m].hit,v[m].unknown,v[m].last].join('/')));
}
