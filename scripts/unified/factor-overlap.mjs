// Structural candidate retrieval, never an equivalence proof. Preserve literal
// values, operators and property names. Record parameters separately from the
// outer name so that two local aliases do not hide the same operation.
import ts from 'typescript';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {digest,read,evidence,save} from './harness.mjs';
const fields=(t,n)=>t&&(
  ts.isPropertyAccessExpression(t)&&t.name===n||
  (ts.isPropertyAssignment(t)||ts.isBindingElement(t))&&(t.name===n||t.propertyName===n)||
  ts.isShorthandPropertyAssignment(t));
function signature(node,file,anonymous){
  const all=[],names=new Map();
  const walk=n=>{
    if(ts.isIdentifier(n)&&anonymous&&!fields(n.parent,n)){
      const id=n.text;
      if(!names.has(id))names.set(id,'#'+names.size);
      all.push(names.get(id));
    }else if(n.getChildCount(file))for(const t of n.getChildren(file))walk(t);
    else if(n.kind!==ts.SyntaxKind.SyntaxList)all.push(n.getText(file));
  };
  for(const t of node.parameters)walk(t);
  all.push('=>');walk(node.body);
  return {hash:digest(all),tokens:all.length};
}
function declared(n){
  if(ts.isFunctionDeclaration(n)||ts.isMethodDeclaration(n))return n.name?.getText();
  if(ts.isArrowFunction(n)||ts.isFunctionExpression(n)){
    if(ts.isVariableDeclaration(n.parent)||ts.isPropertyAssignment(n.parent))return n.parent.name.getText();
  }
}
export function definitions(file,raw){
  const f=ts.createSourceFile(file,raw,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
  assert.equal(f.parseDiagnostics.length,0,file);
  const result=[];
  function visit(n){
    const name=declared(n);
    if(name&&n.body){
      const local=signature(n,f,false),structural=signature(n,f,true);
      const line=1+f.getLineAndCharacterOfPosition(n.getStart(f)).line;
      result.push({file,line,name,tokens:local.tokens,local:local.hash,structural:structural.hash});
    }
    ts.forEachChild(n,visit);
  }
  visit(f);
  return result;
}
export function compare(entries,samples=[]){
  const calls=new Set(samples.flatMap(t=>Object.keys(t.calls).filter(k=>t.calls[k]>0)));
  const groups=type=>Object.entries(Object.groupBy(entries,t=>t[type]))
    .filter(([,items])=>new Set(items.map(t=>t.file)).size>1)
    .map(([hash,items])=>{
      const sites=items.map(({name,file,line})=>({file,name,line,called:calls.has(file+'/'+name)}));
      return {hash,tokens:items[0].tokens,sites};
    }).sort((a,b)=>b.tokens-a.tokens||a.hash.localeCompare(b.hash,'en'));
  const exact=groups('local'),similar=groups('structural');
  const count=xs=>xs.filter(t=>new Set(t.sites.filter(z=>z.called).map(z=>z.file)).size>1).length;
  return {definitions:entries.length,discoveries:exact.length,active:count(exact),
    candidates:similar.length,possiblyActive:count(similar),exact,similar};
}
export function survey(directory,samples=[]){
  const files=readdirSync(directory).filter(t=>t.endsWith('.mjs')).sort();
  const definitionsByFile=files.flatMap(t=>definitions(t.slice(0,-4),readFileSync(join(directory,t),'utf8')));
  return {files:files.length,...compare(definitionsByFile,samples)};
}
export function witness(tag,folder){
  const source=read(evidence+tag+'-60.json.gz');
  assert.equal(source.records.length,60);
  return source.records.map(({row})=>{
    const sample=read(join(folder,row.code+'.json.gz'));
    assert.equal(sample.code,row.code);assert.equal(sample.path,row.hash);
    assert.equal(sample.source,source.manifest.source);
    assert.equal(sample.decisions,row.audit);
    assert(sample.calls['agent/decide']>0);
    return sample;
  });
}
export function storeSurvey(directory,tag,samples){
  const path=evidence+tag;
  const result=survey(directory,samples);
  const calls=new Set(samples.flatMap(t=>Object.keys(t.calls)));
  const data={source:samples[0].source,functions:calls.size,visited:new Set([...calls].map(t=>t.split('/')[0])).size,
    ...result};
  save(path+'-calls.json.gz',samples);save(path+'-overlap.json',data);
  return data;
}
if(import.meta.main){
  const [directory='src/gsa/factors',source]=process.argv.slice(2);
  const {exact,similar,...stats}=survey(directory,source?read(source):[]);
  console.log(stats);
  for(const t of similar)console.log(t.tokens,t.sites.map(v=>v.file+'/'+v.name+'@'+v.line).join(' '));
}
