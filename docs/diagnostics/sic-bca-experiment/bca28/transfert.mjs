import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createObservedActorComposition} from '../../../../src/sic/observed-actor-composition.ts';
import {measureNativeObservation,publicFrameHash} from '../../../../src/logos-engine/v6-native-observer.ts';
import {explainSuccess,otherSituations} from '../../../../src/sic/coherence-transfer.ts';
import {coherences,rejectedForecasts} from '../../../../src/sic/coherence-library.ts';

async function exercise(id, memory=[], negative=false,variant=false){
  const api=await import('../../../../src/games/sinking-star-ss'+id+'.ts');
  const backend=api['createSs'+id+'Backend']();
  const transfer=JSON.parse(readFileSync(new URL('roles'+id+'.json',import.meta.url)));
  const ref='test-'+id+'-'+variant+'-'+negative;
  const level=id===10?7:5;
  const start=backend.dispatch({type:'load',code:'SS'+id,level});
  // Change the layout and the controller together. The simulator still
  // receives its original input. Only the public adapter knows the inverse.
  const flipX=variant&&id===10,flipY=variant&&id===11;
  const action=n=>variant&&n<=4?5-n:n;
  const rawPalette=start.palette.map(v=>v.toUpperCase());
  const names=Object.fromEntries(transfer.verifiedRoster.colors.map((v,i)=>[v,variant?'#AC'+id+'0'+i:v]));
  const palette=rawPalette.map(v=>names[v]??v);
  transfer.roles=Object.fromEntries(Object.entries(transfer.roles).map(([color,r])=>[names[color],r]));
  transfer.verifiedRoster.colors=transfer.verifiedRoster.colors.map(c=>names[c]);
  for(const ds of [transfer.directions,...Object.values(transfer.roles).map(r=>r.controls??[])]){
    for(const d of ds){
      if(flipX)d.axis[0]*=-1;
      if(flipY)d.axis[1]*=-1;
      d.action='ACTION'+action(Number(d.action.slice(6)));
    }
  }
  const locate=({x,y})=>({x:flipX?63-x:x,y:flipY?63-y:y});
  function transform(rows){
    const image=rows.map(row=>flipX?[...row].reverse():[...row]);
    if(flipY)image.reverse();
    return image;
  }
  const family=createObservedActorComposition();
  transfer.explanations=memory;
  for(const role of Object.values(transfer.roles))role.effects={};
  family.restore({transfer});
  let revision=1;
  async function read(screen){
    const rows=transform(screen.frame);
    const packet={frame_rows:rows,frame_hash:await publicFrameHash(rows),level,levels_completed:level-1+screen.levelsCompleted,
      state:'NOT_FINISHED',palette,available_action_refs:transfer.interface.split(',')};
    return {rows,o:await measureNativeObservation(packet,revision,ref)};
  }
  let b=await read(start);
  if(id===11&&!variant&&!negative){
    // Duplicate a compatible actor in another cell. Neither binding is privileged.
    const rows=structuredClone(start.frame);
    const [pitch,mask]=JSON.parse(transfer.motif);
    const ink=palette.indexOf(transfer.verifiedRoster.colors[0]);
    const at=(x,y)=>Array.from({length:pitch**2},(_,i)=>rows[y+Math.floor(i/pitch)][x+i%pitch]);
    const cells=[];
    for(let y=2;y+pitch<=rows.length;y+=pitch)for(let x=2;x+pitch<=rows[0].length;x+=pitch)cells.push([x,y,at(x,y)]);
    const candidate=cells.find(([,,tile])=>tile[4]===ink&&mask.filter(i=>tile[i]===ink).length>=4);
    const [x,y]=cells.find(([,,tile])=>tile.every(v=>v===rows[0][0]));
    for(const i of mask)rows[y+Math.floor(i/pitch)][x+i%pitch]=candidate[2][i];
    const amb=await read({...start,frame:rows});
    const probe=createObservedActorComposition();
    probe.restore({transfer});
    const proposal=await probe.propose(amb.o,amb.rows,[],150);
    assert.ok(!proposal?.steps.some(s=>s.coherences));
    assert.ok(!probe.state().relayField?.access);
  }
  const claims=new Set(),applications=[],events=[];
  let firstPhysical;
  while(revision<=150){
    const p=await family.propose(b.o,b.rows,{},151-revision);
    assert.ok(p?.steps?.length,ref+' no proposal '+revision);
    if(revision===1){
      assert.ok(p.offer.evidence.some(r=>r.includes(':epoch:1:revision:'+(id===11?37:16)+':')));
      assert.ok(p.offer.evidence.includes(transfer.verifiedRoster.observation));
      assert.ok(!p.offer.kind.includes('calibrate'));
    }
    for(let i=0;i<p.steps.length;i++){
      const step=p.steps[i],act=step.action;
      const gate=await family.before(p,i,{frame_rows:b.rows},b.o);
      assert.ok(gate.admitted,gate.reason);
      const actionId=Number(act.action_ref.slice(6));
      if(negative&&step.relay){
        revision++;
        const still=await read(start);
        const mismatch=await family.after(p,i,b.o,still.o,b.rows,still.rows,[]);
        assert.equal(mismatch.matched,false);
        await family.record(b.o,still.o,act,b.rows,still.rows,p,i,[]);
        const h=family.state();
        assert.equal(h.disputes?.length,1);
        assert.equal(h.disputes[0].evidence,still.o.observation_ref);
        assert.equal(rejectedForecasts(h.disputes[0].scope,h.disputes).size,1);
        assert.equal(rejectedForecasts('different field',h.disputes).size,0);
        assert.equal(rejectedForecasts(h.disputes[0].scope,[{...h.disputes[0],observed:'unreadable'}]).size,0);
        const reset=family.stateAfterLevelReset(still.o,still.rows,{},'retry');
        assert.deepEqual(reset.disputes,h.disputes);
        family.restore(reset);
        const retry=await family.propose(still.o,still.rows,[],150);
        assert.ok(retry?.steps.length);
        const again=family.state().relay[0];
        assert.notEqual(again.actor,step.relay.actor);
        assert.equal(again.action,step.relay.action);
        assert.equal(family.state().transfer.triggerEvidence,transfer.triggerEvidence);
        console.log('refuted',step.relay.actor,step.relay.action,'new',again.actor,again.action);
        b=still;
        negative=false;
        break;
      }
      const result=backend.dispatch({type:'action',actionId:action(actionId),data:actionId===6?locate(act.data):act.data});
      revision++;
      const a=await read(result);
      const verdict=await family.after(p,i,b.o,a.o,b.rows,a.rows,[]);
      await family.record(b.o,a.o,act,b.rows,a.rows,p,i,[]);
      assert.ok(verdict.matched,ref+' '+(revision-1)+' '+verdict.reason);
      if(step.relay&&!firstPhysical){
        firstPhysical=step.relay;
        assert.ok(step.coherences.some(c=>c.rule==='C24'));
        assert.ok(step.relay.projected.length||step.relay.before.loads.some(c=>!step.relay.after.loads.includes(c)));
      }
      if(step.coherences)events.push({claims:step.coherences,receipt:a.o.observation_ref});
      step.coherences?.forEach(c=>claims.add(c.rule));
      applications.push(...step.applications??[]);
      if(result.levelsCompleted>start.levelsCompleted){
        const proofs=family.state().transfer.explanations;
        const fresh=proofs.filter(p=>p.source.startsWith(ref+':'));
        assert.equal(fresh.length,id===11?3:2);
        assert.ok(fresh.every(p=>p.evidence.every(r=>events.some(e=>e.receipt===r))));
        assert.ok(fresh.filter(p=>p.relation==='restore_control').every(p=>p.evidence.length===2));
        assert.deepEqual(explainSuccess(ref,events),[]);
        assert.deepEqual(otherSituations(fresh,fresh[0].source,events.map(e=>e.claims)),[]);
        const withoutHold=events.map(e=>e.claims.filter(c=>c.rule!=='C25'));
        assert.ok(!otherSituations(memory,ref,withoutHold).some(a=>a.relation==='impulse_holds_crossing'));
        const seen=new Set(fresh.map(p=>p.relation));
        for(const app of applications){
          assert.ok(seen.has(app.relation)&&memory.some(p=>p.credit===app.proof.credit));
          assert.ok(events[app.end]?.claims.some(c=>c.sites.includes(app.target)));
        }
        console.log(ref,revision-1,claims.size,[...seen],applications.length);
        return {proofs:fresh,claims,applications,firstPhysical};
      }
      b=a;
      if(verdict.seal_prefix)break;
    }
  }
  assert.fail('no credit');
}
const first=await exercise(11);
const second=await exercise(10,first.proofs);
const variant1=await exercise(11,second.proofs,false,true);
const variant2=await exercise(10,first.proofs,false,true);
const recovery=await exercise(11,second.proofs,true);
assert.deepEqual(new Set([...first.claims,...second.claims]),new Set(Object.keys(coherences)));
assert.equal(second.applications.filter(a=>a.relation==='impulse_holds_crossing').length,4);
for(const pair of [[first,variant1],[second,variant2]]){
  const [base,adapted]=pair;
  assert.ok(adapted.applications.length);
  assert.notDeepEqual(base.firstPhysical.before.actors,adapted.firstPhysical.before.actors);
  assert.deepEqual(base.claims,adapted.claims);
}
assert.notEqual(second.firstPhysical.action,variant2.firstPhysical.action);
assert.ok(recovery.applications.length);
