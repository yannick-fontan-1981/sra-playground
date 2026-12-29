// Examine supported *effects* of paid inputs before asking which
// dictionary to use in play. Only approved successful histories and
// their verified public interventions enter this development study.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,evidence,read,save} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {decode,inspect} from './distill-records.mjs';
import {move,scan} from '../../src/gsa/factors/scene.mjs';
import {channels,identifyControls,views,moments} from '../../src/gsa/factors/control-contrast.mjs';

const arms={singleShape:[['shape'],false],singleMass:[['mass'],false],
  pairedShape:[['shape'],true],pairedPose:[['pose'],true],pairedMass:[['mass'],true],
  pairedExtent:[['extent'],true],compact:[['mass','extent'],true],
  solitary:[views,false],combined:[views,true]};
const row=()=>({trials:0,offered:0,named:0,right:0,wrong:0,implied:0,correct:0,
  ambiguous:0,unstable:0,constant:0,distinct:0,partial:0,complete:0,sources:0});
export function * experiments(item){
  const {trace,audit,source}=item;inspect(source,trace);
  for(const [i,t]of trace.events.entries()){
    if(typeof t.d==='string')continue;
    const {before,after,forks}=audit.rows[i];
    const offered=new Map(),next=trace.events[i+1];
    const add=(d,result,frame)=>{
      if(!frame||!move(d)||result.state!=='NOT_FINISHED'||result.won!==before.won)return;
      assert(!offered.has(d));offered.set(d,frame);
    };
    add(t.d,after,next?.frame);
    for(const fork of forks){
      assert.equal(fork.restored,before.hash);
      add(fork.command.action,fork.result,fork.frame);
    }
    if(offered.size<2)continue;
    const s=scan(decode(t.frame,t.w)),base=moments(s);
    const data=[];
    for(const [d,frame]of offered){
      const n=scan(decode(frame,t.w));
      data.push({d,effects:channels(s,n,base)});
    }
    yield {data,complete:before.menu.filter(move).length===4};
  }
}
function assess(m,trial,effects,truth){
  m.trials++;m.offered+=trial.length;
  const {direct,implied}=effects;
  let wrong=0;
  for(const [k,d]of direct){
    m.named++;
    if(truth(k)===d)m.right++;
    else{m.wrong++;wrong++}
  }
  if(implied){m.implied++;m.correct+=+(truth(implied[0])===implied[1])}
  for(const k of ['ambiguous','unstable','constant','partial','distinct','sources'])m[k]+=effects[k];
  m.complete+=+(direct.size===trial.length&&wrong===0);
}
export function experiment(items){
  const results={},groups={},proofs=[];
  const ct={contexts:0,universes:0,episodes:0,full:0,partial:0,answers:0};
  // Rename controls before inference. All evaluation labels stay here.
  const permutation=[0,3,1,4,2],truth=k=>permutation[k];
  for(const item of items){
    let activated=false;
    ct.episodes+=item.trace.events.filter(t=>t.credit).length;proofs.push(item.trace.proof);
    for(const {data,complete}of experiments(item)){
      activated=true;ct.contexts++;ct.answers+=data.length;
      const pool=complete?'full':'partial';ct[pool]++;
      const records=data.map(({d,effects})=>({control:permutation.indexOf(d),effects}));
      const local=groups[pool]??={};
      for(const [label,[kinds,different]]of Object.entries(arms)){
        const out=identifyControls(records,kinds,{different});
        assess(results[label]??=row(),records,out,truth);
        assess(local[label]??=row(),records,out,truth);
      }
    }
    ct.universes+=+activated;
  }
  return {scope:'Paid interventions from approved development trajectories. Physical direction is a convention being tested, not a game goal.',
    input:digest(proofs),ct,results,groups};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=experiment(approved());
  assert.equal(r.input,read(evidence+'U379a-exposure.json').input);
  const file=evidence+'U381a-controls.json';
  if(process.argv.includes('--save'))save(file,r);else assert.deepEqual(read(file),r);
  console.log(JSON.stringify(r.ct));
  for(const [k,m]of Object.entries(r.results))console.log(k,m.named,m.right,m.wrong,m.complete,m.implied,m.correct);
}
