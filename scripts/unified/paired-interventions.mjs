// Compare the *same visible track* under two different legal controls
// from the same observation history. A response contrast does not by
// itself tell which track is the player or whether a move is useful.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {checked} from './campaign.mjs';
import {link} from './score-probes.mjs';
import {gridPermanence} from '../../src/sic/algebra/grid-permanence.ts';
import {displacement} from '../../src/gsa/object-field.mjs';
import {replay} from './replay.mjs';
import {inBasis} from './world-replay.mjs';

export function classify(current,alternative){
  if(current==null||alternative==null)return 'unknown';
  const moves=v=>v.some(x=>x!==0);
  if(!moves(current))return moves(alternative)?'induced':'both-still';
  if(!moves(alternative))return 'stopped';
  return alternative.join()===current.join()?'same-response':'different-motion';
}

async function measure(g,r,frames,row,attempts){
  const plan=new Map(g.planned.map(p=>[p.at,p]));
  const ds=r.unified.decisions;
  const tracker=gridPermanence();
  let extra;
  if(plan.has(ds.length)&&!ds.at(-1).receipt.credit){
    const receipt=await replay(row,(_,after,i)=>{
      if(i===ds.length-1)extra=inBasis(after.frame,ds[i].reference);
    });
    assert.equal(receipt.physical,row.physical);
  }
  const records=[];
  for(const [i,d]of ds.entries()){
    if(i===0||ds[i-1].receipt.credit)tracker.reset();
    const frame=frames[i];
    assert(d.exchange.source.endsWith(':frame:'+digest(frame).slice(0,16)));
    const left=tracker.begin(frame);
    const next=frames[i+1]??extra;
    let right;
    if(!d.receipt.credit&&next){
      assert(d.receipt.after.endsWith(':frame:'+digest(next).slice(0,16)));
      right=tracker.locate(next);
    }
    const trial=plan.get(i+1);
    if(!trial)continue;
    for(const [j,option]of trial.options.entries()){
      const entry=attempts.get(digest(option));
      assert.equal(entry.prefix,trial.prefix);
      assert(left.has(option.track));
      const actual=right?displacement(left,right,option.track)??null:null;
      const factualCredit=!!d.receipt.credit;
      const otherCredit=!!entry.credit;
      const strategy=d.strategy;
      const exploring=['frontier','repeat'].includes(strategy);
      const match=classify(actual,entry.vector);
      records.push({code:g.code,at:i+1,strategy,exploring,index:j,
        predeclared:j===0&&trial.kind==='contrast',
        current:d.exchange.command,alternative:option.command,actual,branch:entry.vector,
        model:option.vector,match,expected:option.predictions[0],observed:entry.aspects.matches,
        factualCredit,otherCredit,focused:option.focused});
    }
  }
  return records;
}

export function score(records){
  const tally=rows=>({n:rows.length,games:new Set(rows.map(t=>t.code)).size,
    classes:Object.fromEntries(Object.entries(Object.groupBy(rows,t=>t.match)).map(([k,v])=>[k,v.length])),
    original:rows.filter(t=>t.factualCredit).length,other:rows.filter(t=>t.otherCredit).length,
    reach:rows.filter(t=>t.observed===true).length});
  const retained=records.filter(t=>t.predeclared);
  const exploration=retained.filter(t=>t.exploring);
  return {all:tally(records),predeclared:tally(retained),focused:tally(retained.filter(t=>t.focused)),
    exploration:tally(exploration),predictsMovement:tally(exploration.filter(t=>t.expected===true)),
    predictsException:tally(exploration.filter(t=>t.expected===false))};
}

export async function compare(id,root){
  const plan=read(evidence+id+'-probes.json.gz'),branches=read(evidence+id+'-branches.json.gz');
  const packets=read(evidence+id+'-learning-receipts.json.gz');
  const references=read(evidence+id+'-interventions.json');
  assert.equal(digest(packets),references.receipts);
  const panel=checked(id+'-native');
  const rows=link(plan,branches,panel);
  const attempts=new Map(branches.answers.map(t=>[t.answer.offer,t.answer]));
  assert.equal(attempts.size,rows.length);
  const records=[];
  for(const [i,g]of plan.games.entries()){
    if(!g.planned.length)continue;
    const tape=read(root+'/'+g.code+'.json.gz');
    assert.equal(tape.expected,g.receipt);
    assert.equal(digest(tape.frames),references.details[i].frames);
    assert.equal(g.receipt,packets[i].sha256);
    records.push(...await measure(g,packets[i].receipt,tape.frames,panel.rows[i],attempts));
  }
  assert.equal(records.length,attempts.size);
  return {id,source:digest(branches),summary:score(records),records};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [id,root,op]=process.argv.slice(2);
  const result=await compare(id,root),file=evidence+id+'-paired-interventions.json';
  if(op==='--write')save(file,result);
  assert.deepEqual(read(file),result);
  for(const [k,t]of Object.entries(result.summary))console.log(k,t.n,t.games,t.classes,t.reach);
}
