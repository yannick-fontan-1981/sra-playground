// A conservative structural check. A reference from a reachable class
// counts even when the method carrying it is used only under a guard.
// This is a routing test, not a claim about decisions or native gains.
import assert from 'node:assert/strict';
import {readdirSync,writeFileSync,readFileSync} from 'node:fs';
import {resolve,relative} from 'node:path';
import ts from 'typescript';
import {bindings} from './compile-family-spans.mjs';

export function network(){
  const src=resolve('src/gsa'),base=src+'/factors';
  const files=readdirSync(base).filter(p=>p.endsWith('.mjs')).map(p=>resolve(base,p));
  const project=ts.createProgram(files,{allowJs:true,noEmit:true,noLib:true,types:[],skipLibCheck:true,
    module:ts.ModuleKind.NodeNext,moduleResolution:ts.ModuleResolutionKind.NodeNext,target:ts.ScriptTarget.ESNext});
  const lookup=project.getTypeChecker(),symbols=new Map(),declarations=[],targets=new Map();
  const canonical=n=>{
    let t=lookup.getSymbolAtLocation(n);
    if(t&&t.flags&ts.SymbolFlags.Alias)t=lookup.getAliasedSymbol(t);
    return t;
  };
  function add(tag,decl,name){
    if(!name)return;
    const sym=canonical(name);
    if(!sym)return;
    symbols.set(sym,tag);declarations.push([tag,decl]);
  }
  for(const file of files){
    const tree=project.getSourceFile(file);assert(tree);
    const part=relative(src,file).replaceAll('\\','/').slice(0,-4);
    for(const n of tree.statements){
      if(ts.isFunctionDeclaration(n)||ts.isClassDeclaration(n)){
        const name=part+'#'+n.name?.text;
        add(name,n,n.name);
        if(ts.isClassDeclaration(n))for(const m of n.members){
          if(ts.isMethodDeclaration(m))targets.set(part+'#'+m.name.getText(tree),name);
        }
      }
      if(ts.isVariableStatement(n))for(const x of n.declarationList.declarations){
        if(ts.isIdentifier(x.name))add(part+'#'+x.name.text,x,x.name);
      }
    }
  }
  const graph=new Map();
  for(const [root,n]of declarations){
    const edges=new Set();
    function visit(t){
      if(t!==n&&ts.isFunctionDeclaration(t)&&t.name){
        targets.set(root.split('#')[0]+'#'+t.name.text,root);
      }
      if(ts.isIdentifier(t)){
        const v=ts.isShorthandPropertyAssignment(t.parent)?
          lookup.getShorthandAssignmentValueSymbol(t.parent):canonical(t);
        const dest=symbols.get(v);
        if(dest&&dest!==root)edges.add(dest);
      }
      ts.forEachChild(t,visit);
    }
    visit(n);graph.set(root,edges);
  }
  return {graph,targets};
}

export function routing(data,roots=['factors/agent#agent','factors/agent#configuration']){
  const {functions,pairs}=bindings(),{graph,targets}=data;
  const queue=roots.slice(),via=new Map(roots.map(id=>[id,[id]]));
  for(const current of queue){
    assert(graph.has(current));
    for(const next of graph.get(current))if(!via.has(next)){
      queue.push(next);via.set(next,via.get(current).concat(next));
    }
  }
  const entries=functions.map(fn=>{
    const key=graph.has(fn)?fn:targets.get(fn);
    const path=via.get(key);
    return {fn,...path&&{path},...key&&key!==fn&&{container:key}};
  });
  const pairsMissing=pairs.flatMap(t=>['M','P'].flatMap(side=>
    entries[t[side].slot].path?[]:[t.id+'.'+side]));
  const missing=entries.filter(t=>!t.path).map(t=>t.fn);
  return {scope:'Reference paths through functions and containing declarations. No evidence of runtime use.',
    functions:entries.length,reachable:entries.length-missing.length,missing,pairsMissing,entries};
}
if(import.meta.main){
  const r=routing(network());
  if(process.argv[2]){
    const [mode,tag]=process.argv.slice(2);
    assert.match(tag,/^U\d+[a-z]+$/);
    const file='docs/unified/evidence/'+tag+'-routes.json';
    const text=JSON.stringify(r,null,2)+'\n';
    if(mode==='--save')writeFileSync(file,text);
    else {assert.equal(mode,'--check');assert.equal(readFileSync(file,'utf8').replaceAll('\r\n','\n'),text)}
  }
  const {entries,...q}=r;
  console.log(q);
}
