// Each assertion concerns a single calculation. It has no consumer,
// predecessor, question index or exemplar. Property implications are
// checked at query time. The application may decline any conversion.
const value=(kind,type='seq')=>({kind,type,space:'aligned-trials'});
const pairs=(meaning,phase,select='all')=>({
  ...value('pairs','edges'),meaning,phase,select
});
export const tracePort=pairs('identical','past');
export const differencePort=pairs('distinct','return','relevant');
export const disputePort=pairs('contradiction','audit');
const claim=(id,effect,requires,assumptions,exceptions,price=1)=>({
  id,effect,requires,assumptions,exceptions,price,unit:'indexed observation',
  horizon:effect.phase,order:'same population and observation order',
  authority:'calculation',invariant:'row identity',invalidates:[],
  quantifier:'pairs in measured support',expiry:'binding or window change'
});
export const measurementProperties=[
  claim('reasoning.experiment.substitution',tracePort,
    [value('initial'),value('suffix','rows'),value('interventions')],
    ['controlled','one-per-role','measured'],['missing-suffix','context-change']),
  claim('reasoning.analogy.agreement',pairs('renamable','past'),
    [value('histories','rows')],['controlled','measured'],
    ['swapped-signs','context-change']),
  claim('world.histories.equality',pairs('distinct','return','same-input'),
    [value('last'),value('continuation'),value('return')],
    ['measured','same-probe'],['later-response','changed-condition']),
  claim('mobilization.relevance.partition',pairs('distinct','return','relevant'),
    [value('return'),value('choices')],
    ['measured','same-probe','decision-relevant'],['same-decision','unsupported-return']),
  claim('reasoning.deduction.equality',disputePort,[tracePort,differencePort],
    ['controlled','same-probe','observed-return'],['unmatched-role','different-delay']),
  // A strict common order over the same trials may look like an
  // agreement. Its directed edges do not assert identity of readings.
  claim('reasoning.evidence.agreement',pairs('unanimous-order','past'),
    [value('panel','rows')],['controlled','measured'],['rank-is-not-equality'])
];

export const kindKey=p=>[p.kind,p.type,p.space,p.meaning,p.phase,p.select].join('|');
// Satisfaction is directed. Complete observations may disprove an
// extrapolation but neither predictions nor absent frames can do so.
export function connects(output,request,status){
  const deny=(reason,restore)=>({valid:false,reason,restore});
  if(output.type!==request.type||output.kind!==request.kind||output.space!==request.space)
    return deny('different-port','supply-checked-representation');
  if(output.phase!==request.phase)return deny('phase','same-observation-window');
  let conversion='identity';
  const checks=[];
  if(output.meaning!==request.meaning){
    if(output.meaning!=='renamable'||request.meaning!=='identical')
      return deny('different-invariant','preserve-required-observable');
    if(status['fixed-signs']!=='established'&&status['fixed-by-stratum']==='established'){
      checks.push('fixed-by-stratum');
      conversion='within-stratum';
    }else{
      checks.push('fixed-signs');
      conversion='fixed-symbols';
    }
  }
  if(output.select!==request.select){
    if(output.select!=='same-input'||request.select!=='relevant')
      return deny('different-population','establish-common-support');
    // Every pair with literally equal histories has the same last
    // reading. Within this obligation, same-probe makes the larger
    // comparison adequate. Filter out non-decisive pairs if known.
    checks.push('identical-past-required','same-probe');
    conversion='project-on-demand';
  }
  for(const k of checks)if(status[k]!=='established')
    return deny(k+':'+(status[k]??'unknown'),'establish-'+k);
  return {valid:true,conversion,checks};
}
