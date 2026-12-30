// Offline factorial probes. The five partitions are facts about a rectangle
// of four points. Inferring a global law from one rectangle would be unsound.
import {fileURLToPath} from 'node:url';
import {applyForm,domains,normalize} from '../../../src/gsa/knowledge/atlas/contracts.mjs';
import {readAtlas} from './files.mjs';
import {banks} from './distinguish.mjs';
import {supplements} from './rectangles.mjs';

const key=JSON.stringify;
const sequence=new Set(['seq','bits','line','path','windows','arcs','grid','matrix','rows','sets']);
const labels=['corner','parity','gate','cancel','distinct','reversal','exchange','order','duplicate'];
export function rectangle(codes) {
  const [a,b,c,d]=codes;
  if (a===b&&c===d||a===c&&b===d) return; // insensitive to one factor
  if (a===d&&b===c) return 'parity';
  const n=new Set(codes).size;
  if (n===2) return 'corner';
  if (n===4) return 'distinct';
  return a===d||b===c?'cancel':'gate';
}

function choices(form,inputs,column) {
  const t=form.roles[column].type,m=new Map();
  const add=x=>{
    if(!domains[t](x))return;
    const v=normalize(t,x);
    m.set(key(v),v);
  };
  for (const row of inputs) add(row[column]);
  for (const row of inputs) {
    const v=row[column];
    if (sequence.has(t)&&v.length) {
      add(v.toReversed());add([...v,v[0]]);
      add(v.slice(1));
    }
    if (typeof v==='number') {add(v+1);add(v-1)}
  }
  for(const x of banks[t]) add(x);
  return [...m.values()].slice(0,18);
}

const reversed=(a,b,c,d)=>typeof a==='number'&&
  (a>b&&c<d||a<b&&c>d)&&Math.min(Math.abs(a-b),Math.abs(c-d))>
    1e-10*Math.max(1,Math.abs(a),Math.abs(b),Math.abs(c),Math.abs(d));

export function examine(f,fixtures) {
  const witnesses={},pairs=[],good=fixtures.filter(row=>row.at(-1)!==null).map(row=>row.slice(0,-1));
  const candidates=f.roles.map((_,i)=>choices(f,good,i));
  let calls=0,valid=0,squares=0,nonconstant=0;
  const evaluate=args=>{
    calls++;
    const r=applyForm(f,args);
    if(r.status!=='found')return;
    valid++;
    return {code:key(r.value),value:r.value};
  };
  for (let i=0;i<f.roles.length;i++) {
    const role=f.roles[i],name=role.role,t=role.type;
    if (sequence.has(t)) for(const base of good) {
      for(const v of candidates[i]) {
        if(v.length<1) continue;
        const a=base.with(i,v),one=evaluate(a);
        if(!one)continue;
        for(const [op,w] of [['order',v.toReversed()],['duplicate',[...v,v[0]]]]) {
          if(witnesses[op]||!domains[t](w))continue;
          const b=a.with(i,w),two=evaluate(b);
          if(two&&one.code!==two.code) witnesses[op]={role:name,args:a,replacement:w,values:[one.value,two.value]};
        }
      }
    }
    for (let j=i+1;j<f.roles.length;j++) {
      const significant=new Set();
      let anyRectangle=false;
      for (const base of good) {
        const grid=candidates[i].map(x=>candidates[j].map(y=>evaluate(base.with(i,x).with(j,y))));
        for(let x=0;x<grid.length;x++) for(let y=0;y<grid[x].length;y++) {
          const r=grid[x][y];
          if(!r) continue;
          if(!witnesses.exchange&&t===f.roles[j].type) {
            const u=candidates[i].findIndex(a=>key(a)===key(candidates[j][y]));
            const v=candidates[j].findIndex(b=>key(b)===key(candidates[i][x]));
            const alt=grid[u]?.[v];
            if(alt&&alt.code!==r.code) witnesses.exchange={
              roles:[name,f.roles[j].role],args:base.with(i,candidates[i][x]).with(j,candidates[j][y]),
              values:[r.value,alt.value]};
          }
          for(let u=x+1;u<grid.length;u++) {
            if(!grid[u][y]) continue;
            for(let v=y+1;v<grid[x].length;v++) {
              if (!grid[x][v]||!grid[u][v])continue;
              anyRectangle=true;squares++;
              const b=grid[x][v],c=grid[u][y],d=grid[u][v];
              const kind=rectangle([r.code,b.code,c.code,d.code]);
              if(!kind)continue;
              nonconstant++;
              const keep=op=>{
                significant.add(op);
                if(!witnesses[op])witnesses[op]={roles:[name,f.roles[j].role],
                  args:base.with(i,candidates[i][x]).with(j,candidates[j][y]),
                  replacements:[candidates[i][u],candidates[j][v]],
                  values:[r.value,b.value,c.value,d.value]};
              };
              keep(kind);
              if(reversed(r.value,b.value,c.value,d.value)||reversed(r.value,c.value,b.value,d.value))keep('reversal');
            }
          }
        }
      }
      for(const [id,a,m,n,u,v,expected] of supplements) {
        if(id!==f.id||m!==i||n!==j)continue;
        const values=[a,a.with(j,v),a.with(i,u),a.with(i,u).with(j,v)].map(input=>evaluate(input)?.value);
        const kind=rectangle(values.map(x=>key(x)));
        if(!kind||key(values)!==key(expected))throw Error('Bad supplemental experiment '+id);
        squares++;nonconstant++;anyRectangle=true;
        const types=[kind];
        if(reversed(...values)||reversed(values[0],values[2],values[1],values[3]))types.push('reversal');
        for(const op of types){
          significant.add(op);
          witnesses[op]??={roles:[name,f.roles[j].role],args:a,replacements:[u,v],values};
        }
      }
      pairs.push({roles:[name,f.roles[j].role],anyRectangle,observed:[...significant]});
    }
  }
  return {id:f.id,family:f.family,calls,valid,squares,nonconstant,pairs,witnesses};
}

export function aggregate(rows) {
  const sum=k=>rows.reduce((n,r)=>n+r[k],0),pairs=rows.flatMap(r=>r.pairs);
  const active=rows.filter(r=>r.nonconstant>0);
  return {forms:rows.length,calls:sum('calls'),successful:sum('valid'),rectangles:sum('squares'),
    bothEffective:sum('nonconstant'),multiple:rows.filter(r=>r.pairs.length).length,
    withInteractionTest:active.length,rolePairs:pairs.length,withRectangle:pairs.filter(p=>p.anyRectangle).length,
    withBoth:pairs.filter(p=>p.observed.length).length,
    combined:active.filter(row=>['corner','parity','gate','cancel','reversal'].some(k=>row.witnesses[k])).length,
    formsWithWitness:Object.fromEntries(labels.map(k=>[k,rows.filter(r=>r.witnesses[k]).length]))};
}

export async function interactions(filter) {
  const {forms,probes}=await readAtlas();
  const items=filter?forms.filter(f=>f.id===filter||f.topic===filter||f.family===filter):forms;
  if(!items.length)throw Error('Unknown logical operation');
  return items.map(f=>examine(f,probes.get(f.id)));
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const rows=await interactions(process.argv[2]);
  if(rows.length===1)console.log(JSON.stringify(rows[0],null,2));
  else console.log(JSON.stringify({all:aggregate(rows),...Object.fromEntries(
    [...new Set(rows.map(r=>r.family))].map(k=>[k,aggregate(rows.filter(r=>r.family===k))]))},null,2));
}
