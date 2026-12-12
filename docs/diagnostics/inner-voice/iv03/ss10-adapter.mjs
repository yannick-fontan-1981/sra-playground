import {review} from './common.mjs';
import {readControlHoldingClaim} from '../../../../src/logos-engine/v6-control-language.ts';
import {readExperimentReturn} from '../../../../src/sic/experiment-grammar.ts';

function reference(s){
  const m=/^(.*):epoch:(\d+):revision:(\d+):frame:([0-9a-f]+)$/.exec(s);
  return m&&{session:m[1],epoch:Number(m[2]),revision:Number(m[3])};
}

function step(id,tested,witness,...needs){
  return {id,tested,witness,needs:['identity',...needs]};
}

// A support can exist before anyone has used it. Also applies to a dated
// historical pair of observations without assuming any prior intention.
export function support({identity,formed,used,boundary,handled}){
  return review({premises:{identity},claims:[step('means',formed!=null,formed),
    step('use',used!=null,used),step('end',false,null)],goal:'end',boundary,handled});
}

// Public ticket -> symbolic propositions. No next ticket, geometry lookup or
// retrospective reconstruction of the planned terminal action in archives.
export function inspect(t){
  const o=t.outcome, p=t.actorPlan, a=p?.access, e=p?.experiment;
  const before=reference(t.planId?.replace(/^sic-plan:/,'')), after=reference(o?.observation_ref);
  const bound=!!(before&&after&&before.session===after.session&&o.sic_plan===t.planId&&
    t.outcomeCount===1&&o.index===t.actionIndex&&before.revision===t.decisionRevision&&
    after.revision===before.revision+t.actionIndex+1);
  const advanced=bound&&after.epoch===before.epoch+1;
  const identity=bound&&(advanced||after.epoch===before.epoch);
  const credit=advanced&&['official_boundary','official_progress'].includes(o.reason);
  const boundary=t.sealCount===1&&t.sealed===t.actionIndex+1;
  if(a){
    const build=o.reason==='reserved_support_formed', reach=o.reason==='reserved_access_reached';
    if(!build&&!reach&&p.strategy!=='test_the_reserved_crossing')return null;
    const correctRole=build?p.strategy==='build_the_reserved_crossing':p.strategy==='test_the_reserved_crossing';
    const target=!!(a.evidence&&p.evidence.includes(a.evidence)&&a.footing?.length&&a.landing?.length&&
      a.footing.join()!==a.landing.join());
    const phase=build?'build':reach?'reach':'prepare';
    const valid=!!(identity&&!advanced&&correctRole&&target&&(!t.forecast||t.forecast===phase));
    return {phase,boundary,...support({identity:valid,formed:build?o.matched:null,used:reach?o.matched:null,
      boundary,handled:valid&&o.matched===true})};
  }
  if(!e){
    if(!credit)return null;
    return {phase:'credit',boundary,...review({premises:{identity},claims:[step('end',true,credit)],
      goal:'end',boundary,handled:false})};
  }
  const r=readExperimentReturn(o.experimentReturn,o.observation_ref);
  const phase=t.forecast??r?.effect;
  const trial=!!(r&&r.experimentId===e.id&&r.effect===phase);
  const witnessed=!!(trial&&o.matched===true&&r.verdict==='supported');
  const terminal=phase==='check_destinations';
  const holds=phase==='check_holding', projected=phase==='check_transfer';
  const independent=holds&&e.holder==='reflector';
  const proof=readControlHoldingClaim(o.controlHoldingClaim,o.observation_ref);
  const verifiedHolder=!independent||!!(proof&&e.reflectorHoldsAlone===true);
  const stop=!!(holds||terminal||phase==='check_separation');
  const consistent=!!(witnessed&&r.stop===stop&&(!stop||boundary)&&terminal===credit&&
    (!holds||e.goal==='gain_access'&&e.controlHeld&&r.reason==='measured_target_effect')&&
    (!projected||e.projected>0)&&(!terminal||e.goal==='occupy_destinations'));
  const claims=[step('effect',true,trial?o.matched:null,'trial')];
  if(independent) claims.push(step('independent',true,witnessed,'trial','holder'));
  claims.push(step('end',terminal||credit,credit));
  return {phase,boundary,...review({premises:{identity,trial,holder:verifiedHolder},claims,goal:'end',boundary,
    handled:identity&&verifiedHolder&&consistent})};
}
