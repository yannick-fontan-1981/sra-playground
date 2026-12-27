// Change only the controls. Compare the same episode with and without
// a learner of categorical addresses. The dictionary never crosses to
// the policy, which sees only the rendered pixels.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {alphabet,spellings,relabel} from './setting-alphabets.mjs';
import {run,stats,source} from './glyph-settings.mjs';
import {dispatcher} from '../hid/native.mjs';
import {evidence,read,digest,save} from './harness.mjs';
import {scan,contains} from '../../src/gsa/factors/scene.mjs';
import {panels} from '../../src/gsa/factors/setting-panels.mjs';

export function designs(terms){
  const rows=spellings(terms);
  const alien=rows.filter(t=>t.kind==='arbitrary');
  const falseFriends=rows.filter(t=>t.kind==='familiar'&&digest(t.to)!==digest(terms.keys));
  const collisions=terms.keys.concat(terms.novel).map(key=>({to:terms.keys.map(()=>key)}));
  return [alien,falseFriends,collisions].flatMap((group,i)=>group.map(({to})=>
    ({family:['unrelated','misleading','collision'][i],kind:'arbitrary',to})));
}

// The substitution may not touch the terrain, palette, role arguments,
// selector rims, command coordinates or observations outside the marks.
export function lens(terms,d){
  const show=relabel(terms,d);
  return {kind:d.family,render(packet){
    const out=show.render(packet);
    if(out===packet)return out;
    const before=packet.frame,after=out.frame;
    const [q]=panels(scan(before));
    const labels=q.cards.flatMap(x=>x.tiles.filter(t=>!t.solid&&t.ink!=null));
    for(let y=0;y<before.length;y++)for(let x=0;x<before[y].length;x++){
      if(after[y][x]===before[y][x])continue;
      const t=labels.find(t=>contains([t.x+1,t.y+1,t.r-1,t.b-1],[x,y]));
      assert(t);
      assert([t.ink,q.paper].includes(after[y][x]));
      assert([t.ink,q.paper].includes(before[y][x]));
    }
    return out;
  }};
}

const commands=row=>digest(row.readings.map(t=>t.command));
async function study(){
  const terms=alphabet();
  const ref=read(evidence+'U194a-native.json.gz').rows[0];
  const engine=dispatcher(source.seed);
  const rows=[];
  try{
    for(const d of designs(terms)){
      const display=lens(terms,d);
      for(const aliases of d.family==='collision'?[true]:[false,true]){
        const raw=[],presented=[];
        const observe=async req=>{
          const p=await engine.send(req);
          const view=display.render(p);
          raw.push(digest(p.frame));
          presented.push(digest(view.frame));
          return view;
        };
        const out=await run({send:observe},{aliases});
        assert.notEqual(raw[0],presented[0]);
        const dict=out.readings.map(r=>r.proof.dictionary).filter(Boolean);
        const same=commands(ref)===commands(out);
        if(aliases&&d.family!=='collision'){
          assert(dict.length);
          assert.equal(new Set(dict.map(q=>digest(q.links))).size,1);
        }
        const prior=rows.at(-1);
        if(aliases&&d.family!=='collision'){
          assert.equal(digest(d),digest(prior.design));
          assert.equal(prior.presented[0],presented[0]);
          assert.equal(prior.raw[0],raw[0]);
        }
        rows.push({design:d,aliases,same,raw,presented,...out});
        console.log(d.family,aliases,out.won,out.steps,out.accurate,same,dict.length);
      }
    }
  }finally{engine.close()}
  const totals=Object.entries(Object.groupBy(rows,r=>r.design.family+'-'+r.aliases))
    .map(([name,r])=>({name,...stats(r),same:r.filter(t=>t.same).length}));
  return {source:source.hash,terms,rows,totals};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode]=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const file=evidence+'U195a-operators.json.gz';
  const data=await study();
  if(mode==='--write')save(file,data);
  else assert.equal(digest(data),digest(read(file)));
  console.log(JSON.stringify(data.totals));
}
