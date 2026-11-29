import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';
import { trainPhasePolicies } from './sic-phase-training.mjs';
import { seededDraw } from './p07-access/generator.mjs';
import { relaySingleSteps } from '../src/sic/observed-relay-plan.ts';
import { handoffWorld, scheduleHandoff, retainedHandoff, resumeHandoff, searchHandoff, handoffEvents } from '../src/sic/relay-handoff-search.ts';

const budgets={states:80,actions:11,width:6};
const labels=['a','b','c','d'];
function scene(seed,family){
  const draw=seededDraw(seed);
  // Distinct layouts for development, crossing a plate-controlled gap, and two offset rooms.
  const layouts={yard:['.....','....#','.....','.##..'],bridge:['...~...','...~...','##...##'],bay:['...###','......','.#....','....#.']};
  const rows=layouts[family], turn=draw(4), shift=4+draw(12)+64*(4+draw(12));
  const axis=[1,64,-1,-64], x=axis[turn], y=axis[(turn+1)%4],floor=new Set(),water=new Set();
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
    const type=rows[j][i],cell=shift+i*x+j*y;
    if(type==='.')floor.add(cell);
    if(type==='~')water.add(cell);
  }
  const cells=[...floor];
  for(let i=cells.length-1;i>0;i--){const j=draw(i+1);[cells[i],cells[j]]=[cells[j],cells[i]];}
  const actions=[...labels];for(let i=3;i>0;i--){const j=draw(i+1);[actions[i],actions[j]]=[actions[j],actions[i]];}
  const move=[x,-x,y,-y].map((axis,i)=>({action:actions[i],axis}));
  const initial={actors:cells.slice(0,2),loads:cells.slice(2,4),reflectors:[cells[4]],supports:[]};
  const plate=family==='bridge'?cells[0]:cells[5];
  const model={floor,water,goals:[],plate,gates:[],arms:[[x,-y]],controls:[move,move],capacity:[1,0],activeActor:0,
    exchanges:[undefined,{actor:'measured-peer',cargo:'measured-load',bent:'measured-reflection'}],
    trigger:'reflect',nearestReflection:true,platforms:[...water].map(cell=>({cell,control:plate,activeWhenPressed:true}))};
  // Construct a reachable destination with a physical witness. The search receives only its endpoints.
  let s=initial,active=0,cost=0,best, seen=new Set([JSON.stringify(initial)]);
  while(cost<budgets.actions){
    const choices=relaySingleSteps(model,s).filter(step=>cost+1+Number(step.actor!==active)<=budgets.actions&&!seen.has(JSON.stringify(step.after)));
    if(!choices.length)break;
    const step=choices[draw(choices.length)];cost+=1+Number(step.actor!==active);s=step.after;active=step.actor;
    seen.add(JSON.stringify(s));
    if(s.actors.every(a=>!initial.actors.includes(a)))best=s.actors;
  }
  if(!best)return;
  model.goals=best.slice();return {world:handoffWorld(model,initial),model};
}
function evaluate(programs, family, seed, count, mode, audit=false, mine=false){
  const search=mode==='schedule'?scheduleHandoff:mode==='retained'?retainedHandoff:mode==='portfolio'?resumeHandoff:searchHandoff;
  const limit={...budgets,states:['schedule','retained','portfolio'].includes(mode)?80:40};
  const rows=programs.map(program=>({program,wins:0,actions:0,expanded:0,costs:[],first:[],violations:0}));
  let made=0,attempt=0;
  while(made<count){
    if(attempt>count*1500)throw Error('insufficient reachable scenes');
    const input=scene((seed+Math.imul(++attempt,2654435761))>>>0,family);
    if(!input)continue;
    // Mine the development stream only. Alternate failures with successful but costly episodes.
    if(mine){
      const probe=search(input.world,[],limit);
      if(made%2===0?probe.solved:!probe.solved||probe.expanded<16)continue;
    }
    for(const row of rows){
      const result=search(input.world,row.program,limit);
      const path=result.steps;let active=input.model.activeActor;
      let cost=0,state=input.world.initial;
      for(const step of path){cost+=1+Number(active!==step.actor);active=step.actor;
        if(audit){
          const ticks=relaySingleSteps(input.model,state).filter(e=>e.actor===step.actor&&e.action===step.action);
          if(!ticks.some(e=>JSON.stringify(e.after)===JSON.stringify(step.after)))throw Error('Illegal physical replay');
          state=step.after;
        }
      }
      if(cost>budgets.actions||result.expanded>limit.states)throw Error('Budget exceeded');
      if(audit&&result.solved&&!input.model.goals.every(g=>state.actors.includes(g)))throw Error('False terminal');
      row.wins+=Number(result.solved);row.actions+=cost;row.expanded+=result.expanded;
      row.costs.push(result.solved?cost:null);row.first.push(path[0]?path[0].actor+path[0].action:'stop');
    }
    made++;
  }
  return rows;
}
function compare(base,row){
  let gained=0,lost=0,sharedCost=0;
  for(const [i,c] of row.costs.entries()){
    const b=base.costs[i];
    if(b===null&&c!==null)gained++;
    if(b!==null&&c===null)lost++;
    if(b!==null&&c!==null)sharedCost+=c-b;
  }
  return {gained,lost,sharedCost};
}
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const brief=(base,row)=>({program:row.program,wins:row.wins,expanded:row.expanded,actions:row.actions,...compare(base,row)});
function ordered(rows, screen=false){
  const base=rows[0];
  return rows.map(row=>brief(base,row)).sort((a,b)=>(screen?0:a.lost-b.lost)||b.wins-a.wins||a.sharedCost-b.sharedCost||a.expanded-b.expanded);
}
export function grow(programs){return programs.flatMap(prefix=>handoffEvents.filter(e=>!prefix.includes(e)).map(e=>[...prefix,e]));}
export function varyJunctions(parents){
  const variants=new Map();
  for(const seq of parents)for(let i=0;i<seq.length;i++)for(const event of handoffEvents){
    if(seq[i]===event)continue;
    for(const op of ['|','&']){
      const program=seq.slice();program[i]=[seq[i],event].sort().join(op);
      variants.set(program.join(' '),program);
    }
  }
  return [...variants.values()];
}
export function train(seed=498371,reserve=1000,mode='portfolio',catalogue){
  if(!['initial','mined','portfolio','retained','schedule'].includes(mode)||!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff||!Number.isSafeInteger(reserve)||reserve<1)throw Error('Invalid curriculum');
  const mined=mode!=='initial'&&mode!=='schedule',screen=mode==='schedule'?128:mined?16:12;
  const dev=seed>>>0, ranking=(seed^0xa13f09)>>>0;
  let generation=[[]], enrolled=1, parents=[], plateau=false;
  const rounds=[], signatures=new Set(), decisions=new Set();
  function tournament(pool,name){
    if(catalogue)for(const program of pool)catalogue.add(mode==='schedule'?'schedule/commute':JSON.stringify(program));
    const rows=evaluate([[],...pool], 'yard',dev,screen,mode,false,mined);
    for(const row of rows){signatures.add(hash([row.costs,row.first,row.expanded]));decisions.add(hash([row.costs,row.first]));}
    const ranked=ordered(rows,mined).filter(x=>x.program.length);
    parents.push(...ranked.slice(0,16).map(x=>x.program));
    const best=ranked[0];
    plateau=rounds.length>0&&best.wins<=Math.max(...rounds.map(r=>r.best.wins));
    rounds.push({grammar:name,variants:pool.length,best,plateau});
    enrolled+=pool.length;
  }
  if(mode==='schedule')tournament([['peer']], 'reorder-certified-independent-actions');
  else for(let depth=1;depth<=5;depth++){generation=grow(generation);tournament(generation,'ordered-'+depth);}
  if(plateau){tournament(varyJunctions(parents.slice(-32)),'conjunction-or-alternative');}
  const unique=[...new Map(parents.map(p=>[p.join(' '),p])).values()];
  const selection=mode==='schedule'?512:128;
  const ranked=ordered(evaluate([[],...unique],'yard',ranking,selection,mode,false,mined));
  const selected=ranked[0].program;
  const training=ranked.slice(0,8);
  const transfer={};
  for(const [family,offset] of [['bridge',17681],['bay',77321]]){
    const [base,winner]=evaluate([[],selected],family,(seed+offset)>>>0,reserve,mode,true);
    transfer[family]={trials:reserve,base:brief(base,base),winner:brief(base,winner),
      traces:hash([base.costs,winner.costs,base.first,winner.first])};
  }
  const accepted=Object.values(transfer).every(f=>f.winner.lost===0&&(f.winner.gained>0||f.winner.sharedCost<0));
  return {mode,accepted,seed,budgets:{...budgets,states:['schedule','retained','portfolio'].includes(mode)?80:40},screen,selection,attempted:enrolled,distinctSignatures:signatures.size,decisionSignatures:decisions.size,
    rounds,selected,training,transfer};
}
/** Fresh transfer streams are used once per cycle. A failed gate can advance the
 * grammar/schedule, but its withheld examples are never used to rank programs. */
export function trainToPlateau(seed,reserve,maxCycles=5,catalogue) {
  if(!Number.isSafeInteger(maxCycles)||maxCycles<1||maxCycles>5)throw Error('Use one to five structural cycles');
  const rounds=[];
  for(const [index,mode] of ['initial','mined','portfolio','retained','schedule'].slice(0,maxCycles).entries()){
    const receipt=train((seed+100000*index)>>>0,reserve,mode,catalogue);
    rounds.push(receipt);
    if(receipt.accepted)break;
  }
  return {rounds,accepted:rounds.at(-1).accepted,reason:rounds.at(-1).accepted?'transfer_gate_passed':'structural_budget_exhausted'};
}
export function phasePlateau(history) {
  const last=history.at(-1),previous=history.at(-2);
  return !!(previous&&last&&last.previousFailures>0&&last.repaired===0&&last.wins<last.total
    &&JSON.stringify(last.policy)===JSON.stringify(previous.policy));
}
export function trainPastPhasePlateau(seed,reserve,maxCycles=5){
  const phaseSeed=133729,phase=trainPhasePolicies(10000,phaseSeed,11,3);
  const predecessor={seed:phaseSeed,evaluated:phase.population.length,
    previousFailures:phase.history.at(-1).previousFailures,repaired:phase.history.at(-1).repaired,
    receiptHash:createHash('sha256').update(JSON.stringify({seed:phaseSeed,...phase},null,2)+'\n').digest('hex')};
  if(!phasePlateau(phase.history))return {predecessor,rounds:[],accepted:false,reason:'phase_plateau_unconfirmed'};
  const catalogue=new Set(['[]']);
  const replay=trainToPlateau(seed,reserve,maxCycles,catalogue);
  return {predecessor,uniqueDescriptions:catalogue.size,...replay};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {values}=parseArgs({options:{out:{type:'string'},mode:{type:'string',default:'closed'},seed:{type:'string',default:'298371'},
    count:{type:'string',default:'1000'},cycles:{type:'string',default:'5'}}});
  if(!values.out)throw Error('Supply --out');
  const seed=Number(values.seed),count=Number(values.count);
  const report=values.mode==='closed'?trainPastPhasePlateau(seed,count,Number(values.cycles)):
    values.mode==='loop'?trainToPlateau(seed,count,Number(values.cycles)):train(seed,count,values.mode);
  writeFileSync(values.out,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
  console.log(JSON.stringify({accepted:report.accepted,
    modes:('reason'in report?report.rounds:[report]).map(r=>({mode:r.mode,attempted:r.attempted,selected:r.selected}))}));
}
