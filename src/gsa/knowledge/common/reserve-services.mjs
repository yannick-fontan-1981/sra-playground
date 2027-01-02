// A set of final commitments can exhaust the available suppliers.
// Decomposition authorizes a trial. Only the subsequent joint replay
// is entitled to offer its first action.
import {port,publish,derive} from './conditional-effort.mjs';
import {requirements} from './concurrent-demand.mjs';
import {components} from './walking-regions.mjs';

const phase='before committing the available participants';
const outcome=port('maintain the outstanding conditions during arrival','prospect',phase);
const balance=port('fund all pending conditions','resources',phase);
const transfer=port('bring the suppliers into reach','access',phase);
const spec={
  request:outcome,tag:'reserve-and-release',
  subject:'simultaneous availability of participants and material',
  roles:['participant','substitute','protected input','destination'],
  parent:['do not spend a reserved unit twice','check the joint result'],
  invalidate:['lost material','changed effect','new obligation'],
  conversion:'a material holder frees a participant for another destination',
  orderOfProof:'pay for concurrent obligations, test access and preserve the next participant',
  horizon:'until arrival or first inconsistent reading',
  riskOfUse:'separation can remove useful cooperation',
  definitions:[
    ['delegate',outcome,[balance,transfer],['participants-needed','different-jobs'],1,
      'allocate separate duties and test entry for the next worker','other needed positions',
      'the last worker is trapped','occupy its only exit'],
    ['reserve',balance,[],['simultaneous','tight'],1,
      'keep every supplier available for a distinct post','occupancy',
      'a consumable cannot hold an input','remove a single supplier'],
    ['reconnect',transfer,[],['stranded','influence'],1,
      'test a handoff before assigning the work','inventory',
      'temporary access is mistaken for permanent reach','remove the indirect operation'],
    ['nearby',transfer,[],['already-connected'],1,
      'use the current distribution','established local access',
      'an occupied entrance can block local work','separate the two regions'],
    ['retain',outcome,[],['joint-alternative'],3,
      'keep the joint search','ability to cooperate',
      'combinations could exhaust the search','introduce independent duties']
  ],
  direct:f=>{
    if(!f.simultaneous||!f.tight||!f['participants-needed']||!f['different-jobs'])return ['retain'];
    const kind=f.stranded&&f.influence?'reconnect':f['already-connected']?'nearby':null;
    return kind?['reserve',kind,'delegate']:['retain'];
  }
};
export const profiles=options=>publish(spec,options);

export const inventory=s=>[...s.crates,...s.mirrors,...s.threats];
export function allocation(x,g,need,cost,ledger,o={}){
  const {state:s,laws}=x;
  if(!g.conditions.length||need.task.law.sample!=null||s.agents.length<2||
    need.sites.length!==s.agents.length||laws.some(row=>row.length!==1))return;
  const claims=requirements(x,ledger.pay);
  if(!claims?.some(v=>v.allocation&&v.shortfall))return;
  const posts=[...new Set(claims.filter(v=>v.allocation).flatMap(t=>t.sites))];
  const stock=inventory(s);
  if(!ledger.pay(2*posts.length+stock.length+s.agents.length+g.count+g.gates.length))return;
  const barriers=g.wall.slice();
  for(const t of g.gates)barriers[t.i]=1;
  const reach=components({...g,wall:barriers},s,ledger.pay);
  if(!reach)return;
  const required=new Set(posts.map(k=>reach[k]).filter(k=>k>=0));
  const working=new Set(s.agents.map(k=>reach[k]).filter(k=>k>=0));
  const far=stock.filter(k=>!working.has(reach[k])&&!required.has(reach[k]));
  const rules=laws.map(v=>v[0]);
  const facts={simultaneous:claims.every(t=>t.allocation),
    tight:posts.length===stock.length&&!s.covered?.length,
    'participants-needed':s.agents.length===x.marks.length,
    'different-jobs':posts.length>1,
    stranded:!!far.length,influence:rules.some(t=>t.permute||t.area)||!!s.mirrors.length,
    'already-connected':stock.every(k=>required.has(reach[k])),
    'joint-alternative':true};
  const proof=derive(spec,facts,cost,{inquiry:o.inquiry,direct:o.directTeams,reverse:o.reverseTeams,
    inherited:o.inheritedTeams,withhold:o.withholdTeams});
  if(!proof)return;
  const selected=proof.selected.includes('delegate');
  const data={proof,posts,stock,far,selected,applied:selected&&!o.passive&&!o.unlinked,
    start:{remainingBranches:cost.available,...cost.budget},stages:[]};
  ledger.stats.cooperation=data;
  if(!data.applied)return;
  return {posts,stock,far,reach,required,rules,data};
}
