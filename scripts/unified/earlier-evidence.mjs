// An adverse teacher example is always drawn from the already admitted
// development set. Refuse other identities even when a path is supplied.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {digest,read,save,evidence} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {replay} from './replay.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {identifyReceiver,refresh,places,explainsDeparture} from '../../src/gsa/factors/intervention-field.mjs';

export async function review(dir,policies){
  const records={};
  let identity,version,first;
  for(const policy of policies){
    const root=join(dir,'native','counted-factored'+policy);
    const panel=read(join(root,'panel.json.gz'));
    assert.equal(panel.rows.length,1);
    const [row]=panel.rows;
    assert(successes.includes(row.code));
    identity??=row.code;version??=row.source;first??=row.opening;
    assert.equal(identity,row.code);assert.equal(row.source,version);assert.equal(first,row.opening);
    const {receipt}=read(join(root,row.code+'.json.gz'));
    const checked=read(join(root,'checked.json.gz'));
    assert.equal(checked.runs[0].hash,row.hash);assert.equal(checked.executed,row.steps.length);
    assert.equal(checked.runs[0].won,row.won);assert.equal(row.hash,digest(receipt.steps));
    const decisions=receipt.unified.decisions.map(t=>t.modeling?.question?.precondition);
    const changed=decisions.flatMap((q,i)=>q&&q.initial!==q.selected?[i]:[]);
    const entry={hash:row.hash,won:row.won,gestures:row.steps.length,changed:changed.length,
      counts:receipt.unified.knowledge.factored.prerequisites};
    if(changed.length){
      const i=changed[0],level=row.steps[i].level,prior=[];
      await replay(row,(a,b,j,t)=>{if(t.level===level&&j<=i)prior.push({before:a.frame,after:b.frame,action:t.action})});
      const trigger=prior.at(-2);
      const model=identifyReceiver(scan(trigger.before),scan(trigger.after),{d:trigger.action});
      assert(model);
      const past=prior.slice(0,-1).map(t=>scan(t.before));
      const missing=past.filter(t=>t.kinds.get(model.actor.kind)?.length!==1).length;
      const proposed=decisions[i];
      entry.first={index:i,level,previous:past.length,missing,
        invalidPrevious:past.length>1&&!refresh(past.at(-2),model),
        admitsDeparture:explainsDeparture(model,places(scan(trigger.after),model)),
        replaces:proposed.initial,by:proposed.selected,changedImage:row.steps[i].changed};
    }
    records[policy]=entry;
  }
  return {code:identity,version,opening:first,scope:'Admitted teacher only. The previous count excludes the first substituted decision. The preceding action supplies the calibration. Native checks from first public image.',records};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,...names]=process.argv.slice(2);
  const result=await review(dir,names);
  save(evidence+'U429f-stability.json',result);
  for(const [k,v]of Object.entries(result.records))console.log(k,v.won,v.gestures,v.first?.missing,v.first?.previous);
}
