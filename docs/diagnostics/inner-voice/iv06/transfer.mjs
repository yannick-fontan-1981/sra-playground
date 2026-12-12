// Isolated evaluation: a fresh process imports no source-game module.
// The decision layer only sees derived local facts and an optional literal.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const file=s=>new URL(s,import.meta.url);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const seal='f5be9b97dc7ec8dc202b4f4d9bc70e2a642e59d1d82282c0ad79d7bc25acff73';
function observe(grid){
  if(!grid.length||!grid.every(r=>r.length===grid[0].length))return null;
  const counts=new Map();
  for(const c of grid.flat())counts.set(c,1+(counts.get(c)||0));
  const bg=[...counts].find(([,n])=>n*2>grid.length*grid[0].length)?.[0];
  if(bg===undefined)return null;
  const seen=new Set(), parts=[];
  for(const [y,row] of grid.entries())for(const [x,c] of row.entries()){
    if(c===bg||seen.has(x+','+y))continue;
    const pixels=[],q=[[x,y]];
    while(q.length){
      const [u,v]=q.pop(),k=u+','+v;
      if(seen.has(k)||grid[v]?.[u]===undefined||grid[v][u]===bg)continue;
      if(grid[v][u]!==c)return null;
      seen.add(k);pixels.push([u-x,v-y]);q.push([u+1,v],[u-1,v],[u,v-1],[u,v+1]);
    }
    parts.push({c,shape:JSON.stringify(pixels.sort())});
  }
  if(parts.length!==2||parts[0].shape!==parts[1].shape)return null;
  return {tied:parts[0].c===parts[1].c,shape:parts[0].shape};
}

function decide({history,view,options},literal){
  const current=observe(view),positive=new Map(),negative=new Set();
  let empty=true;
  const inScope=context=>literal&&typeof context[literal.key]==='boolean'&&context[literal.key]===literal.value;
  const defer=()=>({decision:'defer',next:options[0],empty});
  const suspend=()=>({decision:'suspend',next:null,empty});
  if(!current||options.length!==2||new Set(options).size!==2)return suspend();
  for(const [i,r] of history.entries()){
    const b=observe(r.before),a=observe(r.after);
    if(!a||!b||a.shape!==b.shape||a.shape!==current.shape||!options.includes(r.command))return suspend();
    if(b.tied&&inScope({empty,tied:b.tied,candidate:true})){
      if(a.tied)negative.add(r.command);
      else if(!positive.has(r.command))positive.set(r.command,i+1);
    }
    if(!b.tied&&!a.tied)empty=false;
  }
  if(positive.size>1||[...positive.keys()].some(k=>negative.has(k)))return suspend();
  if(!current.tied||!inScope({empty,tied:current.tied,candidate:true})||!positive.size)return defer();
  const [[choice,source]]=positive;
  return {decision:'prefer',next:choice,source,empty};
}
if(process.argv[2]==='--isolated'){
  const {inputs,literal}=JSON.parse(readFileSync(0));
  const start=performance.now(),rows=inputs.map(input=>decide(input,literal));
  process.stdout.write(JSON.stringify({rows,ms:performance.now()-start}));
}else{
  const data=readFileSync(file('reserve.json'));
  assert.equal(hash(data),seal);
  const trials=JSON.parse(data),rules=JSON.parse(readFileSync(file('prsm-rule.json')));
  const inputs=trials.map(({history,view,options})=>({history,view,options}));
  const reports={};
  for(const [name,literal] of Object.entries({base:null,observation:rules.full,...rules,
      broad:{key:'candidate',value:true},opposite:{key:'empty',value:false},restore:rules.full,mute:rules.full,rollback:null})){
    const child=spawnSync(process.execPath,[fileURLToPath(import.meta.url),'--isolated'],
      {input:JSON.stringify({inputs,literal}),encoding:'utf8'});
    assert.equal(child.status,0,child.stderr);
    const {rows,ms}=JSON.parse(child.stdout);
    const observed=rows.map((r,i)=>{
      const {id,family,expect,next,outcomes,view,options}=trials[i];
      const ticket=name==='observation'?reports.base.observed[i].ticket:r.next;
      const effect=ticket===null?null:observe(outcomes[ticket]);
      const changed=ticket!==null&&ticket!==options[0];
      return {id,family,...r,ticket,changed,correct:r.decision===expect&&r.next===next,
        split:effect&&observe(view)?.tied&&!effect.tied,spent:ticket===null?0:1};
    });
    reports[name]={ms,observed};
  }
  const {full}=reports;
  const twins=[];
  for(const [i,x] of inputs.entries())for(let j=0;j<i;j++){
    const y=inputs[j];
    if(x.history.length===y.history.length&&JSON.stringify([x.view,x.options])===JSON.stringify([y.view,y.options])
      &&trials[i].next&&trials[j].next&&trials[i].next!==trials[j].next)
      twins.push([trials[j].id,trials[i].id]);
  }
  const compact={seal,twins,arms:{}};
  for(const [name,{observed:rows,ms}] of Object.entries(reports)){
    const detail=rows=>({count:rows.length,errors:rows.filter(r=>!r.correct).map(r=>r.id),
      changes:rows.filter(r=>r.changed).length,preferences:rows.filter(r=>r.decision==='prefer').length,
      stops:rows.filter(r=>r.ticket===null).length,splits:rows.filter(r=>r.split).length,
      moves:rows.reduce((s,r)=>s+r.spent,0)});
    const summary={...detail(rows),families:Object.fromEntries([...new Set(rows.map(r=>r.family))]
      .map(f=>[f,detail(rows.filter(r=>r.family===f))]))};
    compact.arms[name]=summary;
    console.log(name,ms.toFixed(2),summary.errors.length,summary.changes,summary.splits);
    assert.ok(ms<2000);
  }
  compact.rows=full.observed;
  const dest=file('transfer.json');
  if(process.argv.includes('--write'))writeFileSync(dest,JSON.stringify(compact,null,1)+'\n');
  else assert.deepEqual(compact,JSON.parse(readFileSync(dest)));
  for(const k of ['base','proofRemoved','negativeRemoved','positiveRemoved','rollback'])
    assert.deepEqual(reports[k].observed,reports.base.observed);
  for(const k of ['restore','mute'])assert.deepEqual(reports[k].observed,full.observed);
  console.log('Opposing final actions with equal probe counts and identical views',twins.length);
}
