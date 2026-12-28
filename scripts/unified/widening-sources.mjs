// Formation hors ligne. La clé d'une source est celle de la revue, jamais
// un identifiant disponible lors de la décision. Les unités exclues restent
// dans le dossier d'origine et ne servent pas de connaissances acquises.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {digest,read,evidence} from './harness.mjs';
import {successes} from './admitted-games.mjs';

const directory='docs/unified/distillation/';
const item=n=>read(directory+n+'.json');
export function reviewEntries(code,kind){
  assert(successes.includes(code));
  if(kind==='guided'){
    const raw=readFileSync(directory+'hid/'+code+'.jsonl','utf8').trim().split(/\r?\n/).map(JSON.parse);
    return raw.filter(t=>t.type==='revision'&&t.definition).map(t=>({rule:t.rule,...t.definition}));
  }
  if(kind==='case')return item('cases/'+code).reviews;
  assert.equal(kind,'graduate');
  return [item('graduates/'+code)];
}
export function sources(){
  const {rows}=read(evidence+'U215c-lineage.json.gz');
  const changes=read(evidence+'U211-progress.json').changes;
  const reviews=item('common-review');
  assert.deepEqual(rows.map(t=>t.code).sort(),successes);
  const list=[];
  for(const {code,units,rules} of rows){
    const {kind,links}=reviews[code];
    const entries=reviewEntries(code,kind);
    assert.equal(entries.length,links.length);
    for(const row of links){
      const {index,relation,record}=row;
      const source=entries[index-1];
      assert.equal(digest(source),record);
      assert.equal(source.rule??source.law??'synthesis',relation);
      const pair=units.filter(t=>t.index===index);
      if(!pair.length){
        assert(row.model==='excluded'&&row.principle==='excluded');
        continue;
      }
      assert.deepEqual(pair.map(v=>v.kind),['model','principle']);
      const associations=rules.filter(t=>t.references.some(r=>r.index===index));
      assert(associations.length);
      const model=source.world??source.proposal;
      const principle=source.principle;
      assert(model&&principle);
      const refs=pair.map(({kind,files,revision})=>{
        const ref=[code,index,kind].join('/');
        const change=changes.find(t=>t.ref===ref);
        assert.equal(!!change,revision);
        return {ref,kind,files,...change&&{correction:change.reason,checks:change.observed}};
      });
      list.push({code,index,record,relation,model,principle,alternative:source.rival??source.exception,
        test:source.test??source.second,reason:row.reason,associations:associations.map(t=>t.name),refs});
    }
  }
  assert.equal(new Set(list.map(t=>t.record)).size,list.length);
  assert.equal(list.length,207);
  return list;
}
export function curricula(programs=item('widening')){
  const known=sources();
  const labels=new Map(programs.map(t=>[t.origin,t]));
  assert.equal(programs.length,labels.size);
  assert.equal(labels.size,known.length);
  return known.map(source=>{
    const label=source.code+'/'+source.index;
    const spec=labels.get(label);
    assert(spec,'Missing reviewed pair '+label);
    const {origin,proof,from,to,formula,method,model,principle}=spec;
    assert.equal(proof,source.record,origin);
    for(const tag of [from,to,formula,method])assert(/^[a-z]+$/.test(tag));
    for(const line of [model,principle])assert(line.trim().length>20);
    return {source,origin,model,principle,contract:{from,to,formula,method}};
  });
}
if(import.meta.main){
  const list=curricula();
  const size=f=>new Set(list.map(({contract:c})=>f(c))).size;
  console.log({pairs:list.length,units:list.flatMap(t=>t.source.refs).length,
    formulas:size(c=>c.formula),methods:size(c=>c.method),combinations:size(c=>c.formula+'/'+c.method),
    contracts:size(c=>digest(c)),source:digest(list)});
}
