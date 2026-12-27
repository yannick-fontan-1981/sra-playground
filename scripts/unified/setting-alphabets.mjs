// Change the inscription on a visible operator and/or its referent.
// No coordinates, stock, transaction, click or legal menu is changed.
// Only the presentation layer uses the substitution table.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {scan,by} from '../../src/gsa/factors/scene.mjs';
import {decompose} from '../../src/gsa/factors/glyph-parts.mjs';
import {orient} from '../../src/gsa/factors/orbits.mjs';
import {panels} from '../../src/gsa/factors/setting-panels.mjs';
import {digest,evidence,read,save} from './harness.mjs';
import {run,stats,source} from './glyph-settings.mjs';

const range=n=>Array.from({length:n},(_,i)=>i);
const mask=g=>g.patch.tokens.map(x=>Number(x!=null)).join('');
const permutations=xs=>xs.length<2?[xs]:xs.flatMap(t=>
  permutations(xs.filter(x=>x!==t)).map(s=>[t,...s]));
const orbit=(tokens,a,b)=>range(8).map(i=>orient({tokens,a,b},i).tokens.join('')).sort()[0];

export function vocab(frame){
  const [q]=panels(scan(frame));
  assert(q);
  const signs=q.signs.map(t=>t.glyph);
  const {a,b}=signs[0].patch,n=a*b;
  assert(a===b&&n<=16&&signs.every(g=>g.patch.a===a&&g.patch.b===b));
  const keys=signs.map(mask);
  const existing=q.objects.filter(t=>t.glyph?.patch.a===a&&t.glyph?.patch.b===b);
  const used=new Set(existing.map(t=>orbit(mask(t.glyph).split(''),a,b)));
  const fresh=[];
  for(let i=1;i<2**n;i++){
    const bits=i.toString(2).padStart(n,'0').split('').map(Number);
    if(bits.filter(Boolean).length!==Math.ceil(n/2))continue;
    const group=orbit(bits,a,b);
    if(used.has(group))continue;
    const g=decompose(bits.flatMap((v,i)=>v?[[i%a,Math.floor(i/a),1]]:[]));
    if(g.patch.a!==a||g.patch.b!==b||g.slots[0].parts.length!==1)continue;
    used.add(group);
    fresh.push(bits.join(''));
  }
  assert(fresh.length>=keys.length);
  const shared=signs.map(g=>g.slots[0].address);
  return {a,b,keys,novel:fresh.slice(0,keys.length),shared};
}

export function spellings(terms){
  const rows=[];
  for(const [kind,from]of [['familiar',terms.keys],['novel',terms.novel]]){
    for(const to of permutations(from))rows.push({kind,to});
  }
  return rows.concat(rows.filter(t=>t.kind==='novel')
    .flatMap(t=>[{kind:'uniform',to:t.to},{kind:'arbitrary',to:t.to}]));
}
export function relabel(terms,example){
  const {a,b,keys,shared}=terms;
  const {kind,to}=example;
  return {kind,
    render(packet){
      const frame=packet.frame.map(t=>t.slice());
      const [q]=panels(scan(frame));
      if(!q)return packet;
      function redraw(g,field){
        if(!g||g.patch.a!==a||g.patch.b!==b||g.slots.length!==1)return;
        const index=keys.indexOf(mask(g));
        if(index<0)return;
        if(field&&kind==='arbitrary')return;
        const [x,y]=g.origin;
        const old=g.slots[0].address;
        const ink=field&&kind==='uniform'?shared[index]:old;
        const at=i=>[x+i%a,y+Math.floor(i/a)];
        const blank=range(a*b).filter(i=>keys[index][i]==='0').map(i=>{
          const [u,v]=at(i);return packet.frame[v][u];
        });
        const paper=[...by(blank,t=>t)].sort((l,r)=>r[1].length-l[1].length)[0][0];
        if(paper===ink||g.scale!==1)return;
        for(let i=0;i<a*b;i++){
          const [u,v]=at(i);
          if(to[index][i]==='1')frame[v][u]=ink;
          else if(keys[index][i]==='1')frame[v][u]=paper;
        }
      }
      for(const card of q.cards)for(const t of card.tiles)redraw(t.glyph,false);
      for(const t of q.objects)redraw(t.glyph,true);
      return {...packet,frame};
    }};
}
export function alphabet(){
  const opening=read(evidence+'U191r-interventions.json.gz')[0].initial.frame;
  return vocab(opening);
}
export async function probe(terms,design,options={},raw){
  const display=relabel(terms,design);
  const engine=raw??dispatcher(source.seed);
  const lens={send:async command=>display.render(await engine.send(command))};
  try{return await run(lens,options)}finally{if(!raw)engine.close()}
}

async function study(group){
  const terms=alphabet();
  const engine=dispatcher(source.seed);
  const rows=[];
  try{
    for(const d of spellings(terms)){
      const positive=group==='paired'&&['familiar','novel'].includes(d.kind);
      const contrast=group==='ink'&&['novel','uniform'].includes(d.kind);
      const other=group==='arbitrary'&&d.kind==='arbitrary';
      if(!positive&&!contrast&&!other)continue;
      const settings=positive?[{}, {opaque:true}]:contrast?[{sameInk:true}]:[{}];
      for(const options of settings){
        const trial=await probe(terms,d,options,engine);
        rows.push({design:d,options,...trial});
        console.log(d.kind,JSON.stringify(options),trial.won,trial.steps,trial.reason);
      }
    }
  }finally{engine.close()}
  return {source:source.hash,terms,rows,totals:Object.entries(Object.groupBy(rows,
    r=>r.design.kind+JSON.stringify(r.options))).map(([name,r])=>({name,...stats(r)}))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,group]=process.argv.slice(2);
  assert(['--write','--check'].includes(op)&&['paired','arbitrary','ink'].includes(group));
  const file=evidence+'U194d-'+group+'.json.gz',data=await study(group);
  if(op==='--write')save(file,data);
  else assert.equal(digest(data),digest(read(file)));
  console.log(JSON.stringify(data.totals));
}
