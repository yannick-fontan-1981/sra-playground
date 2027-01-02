// A name-free, episode-local association between a visible participant
// and the law that distinguished its effects from their alternatives.
// No route, level, objective, receipt of success or absolute position is
// stored as a rule. The sensor keeps a separate, unrestricted local domain.
import {applies,buildLineage} from './lineage.mjs';
import {canonical,immutable} from './knowledge.mjs';
import {key} from './surface-facts.mjs';

const roles={form:'perceptual-sign',hypotheses:'local-domain',prior:'previous-contrast'};
const effect='specialize-a-participant-effect';
export const contract=immutable({
  key:'participant-by-observed-contrast',revision:1,origin:'declared',category:'principle',
  functions:['reasoning','mobilization'],roles,effect,status:'admitted',links:[],
  conditions:{necessary:[['form','unique',true],['form','population',true],
    ['hypotheses','multiple',true],['hypotheses','contains',true],['prior','observed',true]],
    exclude:[['prior','disputed',true]],sufficient:[],supposed:[['form','stable',true]],unknown:[]},
  invariants:['same-operator-signature','unrestricted-local-observation'],
  forecast:'one-previously-measured-effect',failures:['role-reversal','same-visible-sign'],
  resources:['local-counterfactuals'],holds:['only-current-world'],sideEffects:['incidental-correlation'],
  time:'until-refuted-or-incompatible',release:'new-world-or-contradiction',
  operation:{form:'constraint',effect,input:Object.values(roles),output:['plausible-effect'],limit:1,
    interrupt:'lost-local-support',terms:['confirmed-discriminating-contrast']},
  scope:{verified:[],assumed:['stable-local-sign'],exceptions:[],open:['alternate-mechanism']},
  evidence:[],revisionRule:'suspend-only-the-contradicted-correspondence'
});

const unique=xs=>new Set(xs).size===xs.length;
const stamp=xs=>canonical(xs.toSorted((a,b)=>a-b));
const exact=(domain,id)=>domain.filter(t=>canonical(t)===id);

export function capabilities(options={},recover){
  const graph=options.direct?undefined:buildLineage([contract]);
  const records=new Map(),pending=new Map();
  const minimum=options.twice?2:1;
  let reads=0;

  // The correspondence must exist before seeing the realized command.
  function match(x,cost){
    const {g,live}=x.m,signs=g.tones;
    if(!records.size||!signs.length||live.length!==signs.length)return;
    const index=stamp(signs),distinct=unique(signs);
    if(cost.available<signs.length+4||
      !cost.assess(signs.length,signs.length**2+live.reduce((n,x)=>n+x.length+6,0)))return;
    const slots=[];
    for(const [i,shape]of signs.entries()){
      const sign=options.rotate?signs[(i+1)%signs.length]:shape;
      const past=records.get(sign);
      let linked=past&&exact(live[i],past.id).length===1;
      // The stored conclusion can concern a property with an intermittent
      // witness. Only an observed contrast in this episode can supply it.
      // The old handle never replaces the unfiltered local sensor.
      if(recover&&!linked&&past&&distinct&&sign===shape&&past.population===index&&
        !past.disputed&&past.support>=minimum&&live[i].length>1){
        const outcome=recover(x,i,JSON.parse(past.id),past.support,cost);
        if(outcome){
          (x.recoveries??=[]).push({...outcome.evidence,actor:i,source:past.source,support:past.support});
          if(outcome.offer&&canonical(outcome.offer)===past.id){
            const m=x.m;
            m.candidates[i]=m.candidates[i].concat([outcome.offer]);
            live[i]=live[i].concat([outcome.offer]);
            x.report.laws[i]=x.report.laws[i].concat([{...outcome.offer}]);
            linked=true;
          }
        }
      }
      const values={form:{unique:distinct,population:index===past?.population},
        hypotheses:{multiple:live[i].length>1,contains:!!linked},
        prior:{observed:(past?.support??0)>=minimum,disputed:!!past?.disputed}};
      const accepted=options.direct?applies(contract,values).status==='true':
        graph.request({effect,roles:Object.values(roles),values}).offers.length>0;
      if(accepted)slots.push({actor:i,sign,id:past.id,support:past.support,source:past.source});
    }
    if(slots.length)x.precedents=slots;
  }

  function guide(x,cost){
    const {precedents,report}=x;
    if(!precedents?.length||!report)return;
    if(!cost.assess(0,precedents.reduce((n,t)=>n+report.laws[t.actor].length,0)))return;
    const accepted=[];
    for(const {actor,id,support,source}of precedents){
      const local=report.laws[actor],live=exact(local,id);
      if(live.length!==1||local.length===1)continue;
      if(!options.withoutUse)report.laws[actor]=live;
      accepted.push({actor,support,source,law:id,prior:local.length,applied:!options.withoutUse});
    }
    if(accepted.length)x.focus=accepted;
  }
  function before(x,cost){
    x.focus=undefined;
    match(x,cost);
    if(x.recoveries?.length)x.distinction={...x.distinction,recoveries:x.recoveries};
    guide(x,cost);
  }

  function after(x,{ticket,view},measurement,cost){
    const actor=view.from.turn,{g,live}=x.m;
    const signs=g.tones,local=live[actor];
    const signal=signs[actor];
    const previous=x.precedents?.find(t=>t.actor===actor);
    x.focus=undefined;
    if(measurement.actual&&ticket.op>0&&ticket.op<=4&&local&&unique(signs)&&
      cost.assess(0,ticket.projections.length+local.length+signs.length)){
      const actual=key(measurement.actual);
      const narrow=!measurement.obscured?.some(q=>q.used)&&measurement.status==='confirmed'&&measurement.prior>1&&
        measurement.left===1&&local.length===1&&view.ways.length>1;
      const law=local.length===1?canonical(local[0]):null;
      const retained=law!=null&&view.ways.some(t=>key(t.state)===actual&&t.models.some(i=>
        ticket.list[i]&&canonical(ticket.list[i])===law));
      if(previous&&!exact(local,previous.id).length){
        x.precedents=x.precedents.filter(t=>t.actor!==actor);
        if(!options.rotate)records.get(signal).disputed=true;
        measurement.release={actor,law:previous.id,reason:'incompatible-effect'};
      }
      const trial=pending.get(signal);
      if(trial&&!exact(local,trial.id).length)pending.delete(signal);
      if(narrow&&retained&&key(view.from)!==actual){
        const population=stamp(signs);
        const source=++reads;
        pending.set(signal,{population,id:law,source});
        measurement.discovery={actor,law,source};
      }
    }
    if(!measurement.stop)guide(x,cost);
  }

  function credit(){
    for(const [sign,v]of pending){
      const old=records.get(sign);
      const compatible=old?.id===v.id&&old?.population===v.population&&!old.disputed;
      records.set(sign,{...v,support:compatible?old.support+1:1});
    }
    pending.clear();
    if(options.forget)records.clear();
  }
  const boundary=()=>pending.clear();
  return Object.freeze({before,after,credit,boundary});
}
