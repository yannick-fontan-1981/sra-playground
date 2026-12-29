// Compile only the source spans needed by the anonymous call counter.
// The pilot never receives the distillation register, test names, reference
// data or attribution of addresses to a teaching task.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import ts from 'typescript';
import {createHash} from 'node:crypto';

const path='scripts/unified/family-spans.json';
const read=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
export const digest=x=>createHash('sha256').update(x).digest('hex');
export function bindings(){
  const data=JSON.parse(read('docs/unified/distillation/codex-questions.json'));
  const functions=Array.from(new Set(Object.values(data).flatMap(t=>[t.M.entry,t.P.entry]))).sort();
  const pairs=Object.entries(data).map(([id,v])=>({id,...Object.fromEntries(['M','P'].map(side=>[side,
    {slot:functions.indexOf(v[side].entry),axes:v[side].axes}]))}));
  return {functions,pairs};
}
export function spans(text,part,targets){
  const src=ts.createSourceFile(part,text,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
  const found=new Set(),edits=[];
  function insert(name,fn){
    const index=targets.get(name);
    if(index==null||!fn?.body)return;
    assert(!found.has(name),'ambiguous function '+part+' '+name);
    found.add(name);
    const at=fn.body.getStart(src);
    if(ts.isBlock(fn.body))edits.push([at+1,index]);
    else edits.push([at,index,fn.body.end]);
  }
  function visit(node){
    if(ts.isFunctionDeclaration(node))insert(node.name?.text,node);
    if(ts.isVariableStatement(node))for(const variable of node.declarationList.declarations){
      const fn=variable.initializer;
      if(fn&&(ts.isArrowFunction(fn)||ts.isFunctionExpression(fn)))insert(variable.name.getText(src),fn);
    }
    if(ts.isClassDeclaration(node))for(const member of node.members){
      if(ts.isConstructorDeclaration(member))insert(node.name?.text,member);
      else if(ts.isMethodDeclaration(member))insert(member.name.getText(src),member);
    }
    ts.forEachChild(node,visit);
  }
  visit(src);
  assert.deepEqual(found,new Set(targets.keys()),'incomplete function coverage for '+part);
  return {fingerprint:digest(text),edits:edits.sort((a,b)=>b[0]-a[0])};
}
export function compile(){
  const {functions}=bindings();
  const targets=new Map();
  for(const [i,k]of functions.entries()){
    assert.match(k,/^factors\/[a-z-]+#\w+$/);
    const [file,name]=k.split('#');
    if(!targets.has(file))targets.set(file,new Map());
    targets.get(file).set(name,i);
  }
  const records={};
  for(const [file,required]of targets)records[file]=spans(read('src/gsa/'+file+'.mjs'),file,required);
  return {count:functions.length,schema:digest(JSON.stringify(functions)),records};
}
export function check(){
  const compiled=compile();
  assert.deepEqual(compiled,JSON.parse(read(path)));
  return compiled;
}
if(import.meta.main){
  const save=process.argv[2]==='--save';
  const symbols=save?compile():check();
  if(save)writeFileSync(path,'{\n"count":'+symbols.count+',\n"schema":'+JSON.stringify(symbols.schema)+
    ',\n"records":{\n'+Object.entries(symbols.records).map(([file,r])=>JSON.stringify(file)+':'+JSON.stringify(r)).join(',\n')+'\n}}\n');
  console.log(symbols.count,Object.keys(symbols.records).length,symbols.schema);
}
