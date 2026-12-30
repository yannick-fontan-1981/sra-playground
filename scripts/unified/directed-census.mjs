// Codex-side census. Read only admitted HID sources, never a panel failure.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {corpus} from './expansion-coverage.mjs';
import {exercises} from './widening-examples.mjs';
import {investigate} from './widening-inquiry.mjs';
import {dual,alternate,combinations,reachable} from '../../src/gsa/factors/dual-composition.mjs';

const read=path=>JSON.parse(readFileSync('docs/unified/distillation/'+path+'.json','utf8'));
const hash=t=>createHash('sha256').update(JSON.stringify(t)).digest('hex');

export function lessons(){
  const index=corpus(),historical=exercises();
  const extra=read('extension-contrasts');
  const add=extra.map(({origin,proof,from,to,formula,method,test,values,law,expected,variation,contrast})=>{
    const [code,number]=origin.split('/');
    const record=read('admissions/'+code).links.find(t=>t.index===Number(number));
    const {values:other=values,...update}=variation;
    const {relation,model,principle,limit}=record;
    assert.equal(proof,hash([origin,model,principle]));
    const refs=['model','principle'].map(kind=>({kind,files:record[kind+'Files']}));
    return {origin,source:{code,relation,refs,record:proof,alternative:limit},model,principle,
      description:test,contract:{from,to,formula,method},
      samples:[{values,law},{values:other,law:{...law,...update}}],expected:[expected,contrast]};
  });
  const catalogue=historical.concat(add);
  assert.equal(catalogue.length,index.length);
  return catalogue.map((r,i)=>{
    const row=index[i];
    assert.equal(r.origin,row.origin);
    assert.equal(hash([r.origin,r.model,r.principle]),row.contract);
    return {...r,id:row.id,initial:row.initial};
  });
}
export function assemble(lessons){
  const nodes=lessons.flatMap(row=>{
    const units=dual(row,investigate);
    assert(units,'Cannot resolve '+row.id);
    assert.deepEqual(units[0].steps.map(t=>t.write),row.expected);
    return units;
  });
  return nodes;
}

export function census(book=lessons()){
  const nodes=assemble(book),id=i=>book[i>>1].id+nodes[i].kind;
  const origin=i=>book[i>>1].source.code;
  const cases=combinations(nodes,(r,a,b)=>{
    r.trials=alternate(a,b,book[r.j>>1],investigate,r.mask);
    assert(r.trials.length>0);
  });
  const rows=cases.pairs.map(({i,j,...r})=>({from:id(i),to:id(j),...r}));
  const n=nodes.length,stats={};
  for(const [name,domain] of [['initial',i=>book[i>>1].initial],['all',()=>true]]){
    const labels=nodes.map((_,i)=>i).filter(domain);
    const inScope=cases.pairs.filter(t=>domain(t.i)&&domain(t.j));
    const oriented={};
    for(const a of ['M','P'])for(const b of ['M','P']){
      const selected=inScope.filter(t=>nodes[t.i].kind===a&&nodes[t.j].kind===b);
      const tally=f=>selected.filter(f).length;
      oriented[a+b]={tested:(labels.length/2)**2,direct:selected.length,
        materialChange:tally(t=>t.trials.some(x=>x.changed)),
        changeAcrossCards:tally(t=>(t.i>>1)!==(t.j>>1)&&t.trials.some(x=>x.changed)),
        twoWitnesses:tally(t=>t.trials.some(x=>x.changed&&x.witnessed)),
        betweenGames:tally(t=>origin(t.i)!==origin(t.j)),
        sameCard:tally(t=>t.i===t.j)};
    }
    const edges=cases.edges.map(v=>v.filter(t=>domain(t.j)));
    const reached=new Set();
    let longest=0;
    for(const i of labels)for(const k of [0,1]){
      const {depth,cycle}=reachable(edges,i,k);
      if(cycle){reached.add(i*n+i);longest=Math.max(longest,cycle.length-1)}
      for(const [val,length] of depth){
        const j=val>>1;
        if(!length)continue;
        reached.add(i*n+j);
        longest=Math.max(longest,length);
      }
    }
    const indirect=[...reached].filter(t=>!edges[Math.floor(t/n)].some(s=>s.j===t%n)).length;
    const count=labels.length**2;
    stats[name]={nodes:labels.length,pairings:count,diagonal:labels.length,
      direct:inScope.length,indirect,unlinked:count-indirect-inScope.length,longest,oriented};
  }
  return {schema:1,scope:'Two finite input projections per unit. Numeric agreement does not establish shared real referents.',
    registry:hash(book),summary:cases.summary,stats,nodes:nodes.map((v,i)=>({id:id(i),...v})),rows};
}
if(import.meta.main){
  const [mode,name]=process.argv.slice(2);
  let book=lessons();
  if(mode==='--check'){
    assert.match(name,/^U\d+[a-z]*$/);
    const prev=JSON.parse(gunzipSync(readFileSync('docs/unified/evidence/'+name+'-directions.json.gz')));
    assert(prev.nodes.length>0&&prev.nodes.length%2===0&&prev.nodes.length<=book.length*2);
    book=book.slice(0,prev.nodes.length/2);
    assert.deepEqual(prev.nodes.map(t=>t.id),book.flatMap(t=>[t.id+'M',t.id+'P']));
  }
  const result=census(book);
  console.log(JSON.stringify(result.stats));
  if(mode){
    assert.match(name,/^U\d+[a-z]*$/);
    const path='docs/unified/evidence/'+name+'-directions.json.gz';
    if(mode==='--save')writeFileSync(path,gzipSync(JSON.stringify(result)),{flag:'wx'});
    else if(mode==='--check')assert.equal(hash(JSON.parse(gunzipSync(readFileSync(path)))),hash(result));
    else throw Error('Use --save or --check');
  }
}
