// One row per environment throughout. Each column represents one complete
// chronological policy run, never a sum of best play from different agents.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFileSync,writeFileSync } from 'node:fs';
import { baseline,compare,sum,save,read,initial,digest,evidence,lab } from './harness.mjs';
import { checked,armSummary } from './campaign.mjs';

const milestones=['U11','U15','U19','U23','U26','U27','U31','U35','U39','U43',
  'U47','U51','U55','U55c','U55e','U55g','U55i','U55k','U56b','U57b','U57e','U58g','U59f','U59j'];
function historical(){
  const raw=readFileSync(lab+'AN753-SYNC-HID13.csv','utf8').replaceAll('\r\n','\n').trim();
  const [head,...data]=raw.split('\n');
  assert.deepEqual(head.split(',').slice(0,6),['jeu','niveaux','socle','composition','hid13','ensemble']);
  const rows=data.map(line=>{
    const [code,...v]=line.split(','),a=v.map(Number);
    const b=baseline.find(t=>t.code===code);
    assert.equal(a[0],b.levels);
    assert.equal(a[4],b.won);
    assert.equal(a[8],b.steps.length);
    assert.match(code,/^[A-Z0-9]+$/);
    assert(a.every(Number.isSafeInteger));
    return {code,levels:a[0],scores:a.slice(1,5),steps:a.slice(5,9)};
  });
  assert.equal(new Set(rows.map(q=>q.code)).size,baseline.length);
  for(const [i,arm]of ['base','solo','hid','joint'].entries()){
    const result={games:rows.length,complete:rows.filter(q=>q.scores[i]===q.levels).length,
      levels:sum(rows,r=>r.scores[i]),steps:sum(rows,r=>r.steps[i])};
    assert.deepEqual(result,initial.totals[arm]);
  }
  return {rows,totals:initial.totals,binding:digest(raw)};
}
const overview=({gains,losses,newWins,lostWins,shared,changedPaths})=>
  ({gains,losses,newWins,lostWins,shared,changedPaths:changedPaths.length});

export function history(extra=[]){
  const labels=[...milestones,...extra];
  assert.equal(labels.length,new Set(labels).size);
  const source=historical();
  const records=new Map(source.rows.map(t=>[t.code,{...t,history:[]}]));
  const campaigns=[];
  let before=baseline;
  for(const id of labels){
    assert.match(id,/^U\d+[A-Za-z0-9]*$/);
    const q=checked(id+'-native');
    assert.equal(q.set,'all');
    assert.equal(q.view,'native');
    const full=compare(baseline,q.rows);
    const previous=compare(before,q.rows);
    for(const r of q.rows){
      const row=records.get(r.code);
      row.history.push([r.won,r.steps.length,r.cpuUs]);
      const base=baseline.find(t=>t.code===r.code);
      const common=Math.min(base.won,r.won);
      row.common={levels:common,old:sum(base.cost.slice(0,common)),now:sum(r.cost.slice(0,common))};
      row.outcome={state:r.state,reason:r.reason,cost:r.cost,hash:r.hash,physical:r.physical};
    }
    campaigns.push({...armSummary(q),againstStart:overview(full),againstPrevious:overview(previous)});
    before=q.rows;
  }
  const rows=[...records.values()];
  const counts={solved:[],progress:[],untouched:[],better:[],worse:[],wins:[],lost:[],longer:[],shorter:[]};
  for(const r of rows){
    const [won]=r.history.at(-1);
    const initial=r.scores[3];
    counts[won===r.levels?'solved':won>0?'progress':'untouched'].push(r.code);
    if(won>initial)counts.better.push(r.code);
    if(won<initial)counts.worse.push(r.code);
    if(won===r.levels&&won>initial)counts.wins.push(r.code);
    if(initial===r.levels&&won<initial)counts.lost.push(r.code);
    if(r.common.now>r.common.old)counts.longer.push(r.code);
    if(r.common.now<r.common.old)counts.shorter.push(r.code);
  }
  const best=campaigns.at(-1);
  const ordered=xs=>xs.slice().sort();
  assert.deepEqual(ordered(counts.wins),ordered(best.againstStart.newWins));
  assert.deepEqual(ordered(counts.better),ordered(best.againstStart.gains));
  assert.deepEqual(ordered(counts.worse),ordered(best.againstStart.losses));
  assert.equal(counts.solved.length,best.totals.finished);
  assert.equal(sum(rows,r=>r.common.old),best.againstStart.shared.from);
  assert.equal(sum(rows,r=>r.common.now),best.againstStart.shared.to);
  const changes=rows.filter(r=>r.history.some(([n])=>n>r.history.at(-1)[0])).map(r=>({
    code:r.code,current:r.history.at(-1)[0],prior:r.history.flatMap(([n],i)=>
      n>r.history.at(-1)[0]?[[labels[i],n]]:[])}));
  return {labels,reference:source.totals,binding:source.binding,campaigns,counts,lowerThanEarlier:changes,rows};
}
export function table(report){
  const header=['jeu','niveaux','HID12','composition','HID13','AN753',...report.labels,
    'gain_niveaux','gain_jeu','gestes_AN753','gestes_fin','communs','gestes_communs_AN753',
    'gestes_communs_fin','cpu_fin_ms'];
  const cells=report.rows.map(r=>{
    const [won,steps,cpu]=r.history.at(-1);
    const a=r.scores[3];
    return [r.code,r.levels,...r.scores,...r.history.map(([n])=>n),won-a,+(won===r.levels)-Number(a===r.levels),
      r.steps[3],steps,r.common.levels,r.common.old,r.common.now,Math.round(cpu/1000)];
  });
  assert(cells.every(x=>x.length===header.length&&x.slice(1).every(Number.isSafeInteger)));
  return [header,...cells].map(row=>row.join(',')).join('\n')+'\n';
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const flags=process.argv.slice(2);
  const result=history(flags.filter(x=>!x.startsWith('--')));
  const csv=table(result);
  const out=evidence+result.labels.at(-1)+'-history';
  if(flags.includes('--write')){
    save(out+'.json',result);
    writeFileSync(out+'.csv',csv);
  }
  assert.deepEqual(read(out+'.json'),JSON.parse(JSON.stringify(result)));
  assert.equal(readFileSync(out+'.csv','utf8').replaceAll('\r\n','\n'),csv);
  for(const t of result.campaigns)console.log(t.label,t.totals.finished,t.totals.won,t.againstPrevious.losses.join('/'));
  console.log(result.campaigns.at(-1).againstStart,result.lowerThanEarlier);
}
