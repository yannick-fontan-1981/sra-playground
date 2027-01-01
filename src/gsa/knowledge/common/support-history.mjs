// Learn which visual material accepted an object and became usable
// terrain. A later frame can present that same material as the dominant
// background. Population and palette compatibility are hypotheses only.
import {terrain} from '../../factors/terrain.mjs';
import {indexWorld} from '../../factors/processes.mjs';
import {RoleDynamics} from '../../factors/role-dynamics.mjs';
import {canonical,immutable} from './knowledge.mjs';
import {applies,buildLineage} from './lineage.mjs';
import {key} from './surface-facts.mjs';
import {describe} from './reachable.mjs';

const signs=g=>canonical([g.floor,g.tones.toSorted((a,b)=>a-b)]);
const roles={effect:'support-creation',visual:'visible-material',world:'local-alternative'};
const effect='revise-a-material-assignment';
export const rule=immutable({
  key:'reconsider-consumed-material',revision:1,origin:'declared',category:'principle',
  functions:['reasoning','mobilization'],roles,effect,status:'admitted',links:[],
  conditions:{necessary:[['effect','measured',true],['visual','conflict',true],['visual','population',true],
      ['world','unique',true]],exclude:[['world','disputed',true]],sufficient:[],
    supposed:[['visual','stable',true]],unknown:[]},
  invariants:['same-mobile-inventory','same-goal-population'],
  forecast:'compatible-reception-of-an-object',failures:['palette-reassigned','ambiguous-material'],
  resources:['initial-measurement'],holds:['only-current-world'],sideEffects:['incorrect-persistence'],
  time:'until-refuted-or-incompatible',release:'new-world-or-contradiction',
  operation:{form:'constraint',effect,input:Object.values(roles),output:['alternative-material'],limit:1,
    interrupt:'incompatible-observables',terms:['predicted-consumption']},
  scope:{verified:[],assumed:['local-material-continuity'],exceptions:[],open:['multiple-substrates']},
  evidence:[],revisionRule:'suspend-only-the-contradicted-correspondence'
});
export function hypothesis(g,memory,cost,options,graph){
  const record=memory.get(g.border);
  if(!record||!g.frame||record.key===g.floor||!cost.assess(1,g.count))return;
  const others=new Set(g.cells.filter(t=>t.flat&&t.center!==g.border&&t.center!==g.floor).map(t=>t.center));
  const values={effect:{measured:record.count>=(options.corroborate?2:1)},
    visual:{conflict:record.key===g.border,population:record.signs===signs(g)},
    world:{unique:others.size===1,disputed:!!record.disputed}};
  const eligible=options.direct?applies(rule,values).status==='true':
    graph.request({effect,roles:Object.values(roles),values}).offers.length>0;
  if(!eligible||!cost.assess(1,8*g.count))return;
  const [border]=others;
  const alt=indexWorld(terrain({...g.frame,border}));
  const visible=w=>canonical([w.base.agents,w.base.crates,w.base.mirrors,w.base.threats,w.sites,w.tones]);
  if(visible(g)!==visible(alt)||alt.border!==border||!alt.water.some(Boolean))return;
  const m=new RoleDynamics(alt,{separate:true,calibrate:true}),report=describe(m);
  if(!report)return;
  return {m,report,proof:{key:g.border,alternative:border,source:record.source,
    support:record.count,adopted:!options.refuseMaterial}};
}

export function supportHistory(options={}){
  const graph=options.direct?undefined:buildLineage([rule]);
  const memory=new Map(),local=new Map();
  let source=0;
  function apply(x,cost){
    const alt=hypothesis(x.m.g,memory,cost,options,graph);
    if(!alt)return;
    x.material=alt.proof;
    if(alt.proof.adopted){x.m=alt.m;x.report=alt.report}
  }
  function observe(x,receipt,measurement,cost){
    const {actual}=measurement,{view}=receipt;
    if(!actual)return;
    const {g}=x.m;
    const effect=view.ways.find(t=>key(t.state)===key(actual));
    if(x.material?.adopted&&!effect){
      // A refusal after stepping onto an inferred support, or after
      // predicting a new support, puts this particular binding at risk.
      const binding=memory.get(x.material.key);
      const disputed=view.ways.some(t=>t.state.bridges.some(i=>g.cells[i].center===binding.key&&
        !view.from.bridges.includes(i)&&!actual.bridges.includes(i)));
      if(disputed){
        binding.disputed=true;
        measurement.disputedSupport=binding.source;
        local.delete(binding.key);
      }
    }
    if(!effect||actual.crates.length>=view.from.crates.length||
       !cost.assess(0,actual.bridges.length+g.tones.length+view.ways.length))return;
    const changes=[];
    for(const site of actual.bridges){
      if(view.from.bridges.includes(site))continue;
      const tile=g.cells[site];
      if(!g.water[site]||!tile.flat||tile.center===g.floor||tile.center===g.border)continue;
      const v={key:tile.center,signs:signs(g),source:++source};
      local.set(v.key,v);
      changes.push({site,...v});
    }
    if(changes.length)measurement.supports=changes;
  }
  function credit(){
    if(!options.localOnly)for(const [k,v]of local){
      const old=memory.get(k);
      memory.set(k,{...v,count:old?.signs===v.signs&&!old.disputed?old.count+1:1});
    }
    local.clear();
  }
  return Object.freeze({apply,observe,credit,boundary:()=>local.clear()});
}