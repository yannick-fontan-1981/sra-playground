// Align anonymous observations locally. A role need not have the
// same column name in successive readings. We know the multiplicities
// of the warrant we issued, not how another subsystem grouped them.
// A complete inventory and its complementary reading bound each
// possible role separately. No ordering of the recipients is supplied.
import {describe,validateProof} from './evidence-footprint.mjs';

const index=n=>Array.from({length:n},(_,i)=>i);
function subsets(n){
  return index(8).map(k=>[0,1,2].filter(i=>k&(1<<i))).filter(a=>n==null||a.length===n);
}
function arrangements(items){
  if(items.length<2)return [items];
  return items.flatMap((a,i)=>arrangements(items.filter((_,k)=>i!==k)).map(t=>[a,...t]));
}
const role=a=>a.join('/');
function bins(rows,keys,book){
  book.debit({edges:rows.length*(keys.length+4)+1});
  const groups=new Map();
  for(const row of rows){
    const code=keys.map(i=>row[i]),k=role(code);
    const hit=groups.get(k);
    if(hit)hit.n++;
    else groups.set(k,{code,n:1});
  }
  return [...groups.values()];
}
const spectrum=counts=>counts.filter(Boolean).sort((a,b)=>a-b).join('.');
function issued(tokens,axes,demands,config,book){
  const groups=bins(tokens,axes,book);
  book.debit({tests:1,edges:groups.length**2+2*groups.length+demands.length**2});
  if(groups.some(t=>t.code.includes(null)))return;
  if(!config.ignoreSource&&spectrum(groups.map(t=>t.n))!==spectrum(demands))return;
  return {axes,groups};
}

// A missing scale removes absolute labels. Equality within the same
// report is still observable. For each visible key the multiplicities
// in one reading must be complementary to those in the other, up to
// an unknown permutation. The minimum is valid for every such pairing.
function fibres(data,visible,all,book){
  const groups=new Map();
  book.debit({edges:5*data.tokens.length+1});
  for(const bin of bins(data.raw,all,book)){
    const row=data.keys.get(role(bin.code));
    const id=role(visible.map(i=>row[i]));
    const a=groups.get(id)??[];
    a.push(bin.n);groups.set(id,a);
  }
  return groups;
}
function enumerateRaw(data,all,book){
  book.debit({edges:(all.length+2)*data.tokens.length+1});
  const keys=new Map();
  for(const [i,t]of data.tokens.entries())keys.set(role(all.map(k=>data.raw[i][k])),t);
  return {...data,keys};
}

function ledger(available,excluded,axes,width,height,config,book){
  // Without a landmark we can still merge the fibres sharing all
  // remaining marks. The worst possible exclusion of a member then
  // gives a safe lower bound. Zero usable coordinates is allowed.
  const visible=axes.filter(i=>available.axes[i]&&excluded.axes[i]);
  const actual=bins(available.tokens,visible,book),other=bins(excluded.tokens,visible,book);
  const table=new Map();
  book.debit({tests:1,edges:3*(actual.length+other.length)+4*width+2});
  for(const t of actual)table.set(role(t.code),{offered:t.n,missing:0});
  for(const t of other){
    const label=role(t.code),slot=table.get(label)??{offered:0,missing:0};
    slot.missing=t.n;table.set(label,slot);
  }
  const concealed=visible.length!==axes.length;
  const byClass=concealed&&!config.ignoreBalance&&!config.coarse;
  const partition=view=>fibres(enumerateRaw(view,axes,book),visible,axes,book);
  const p=byClass&&partition(available),q=byClass&&partition(excluded);
  let total=0;
  for(const [key,entry] of table){
    const size=(entry.offered+entry.missing)/height;
    if(!config.ignoreBalance&&(!Number.isInteger(size)||size<1||
      visible.length===axes.length&&size!==1))return;
    entry.room=config.ignoreBalance?width:size;
    entry.floor=config.ignoreBalance||config.poolUnits?entry.offered:Math.max(0,height-entry.missing);
    if(byClass){
      const a=p.get(key)??[],b=q.get(key)??[];
      if(a.length>size||b.length>size||size>width)return;
      book.debit({edges:2*size*size+5*size,tests:1});
      const left=a.concat(Array(size-a.length).fill(0));
      const right=b.concat(Array(size-b.length).fill(0));
      if(spectrum(left)!==spectrum(right.map(n=>height-n)))return;
      if(!config.poolUnits)entry.floor=Math.min(...left);
    }
    total+=size;
  }
  if(!config.ignoreBalance&&total!==width)return;
  if(config.noIdentity){
    // If even a measured label can change bearer, distinguish none.
    // Every required amount must fit the least available bearer.
    book.debit({edges:2*table.size+1});
    const floor=Math.min(...Array.from(table.values(),t=>t.floor));
    return {visible:[],table:new Map([['',{floor,room:width}]]),axes,available:available.tokens.length};
  }
  return {visible,table,axes,available:available.tokens.length};
}

function verdict(left,right,order,test,book){
  const seen=new Map();
  book.debit({tests:1,edges:4+order.length+left.groups.length*(6+2*order.length)});
  const positions=right.visible.map(a=>order.indexOf(a));
  let held=true,missing=0;
  for(const {code,n}of left.groups){
    const k=role(positions.map(t=>code[t]));
    const slot=right.table.get(k);
    const size=1+(seen.get(k)??0);seen.set(k,size);
    if(!slot||size>slot.room)return;
    if(slot.floor<(test==='represented'?1:n))held=false;
    missing+=n;
  }
  return held&&(test!=='same'||right.available===missing);
}

export function warrantTest(packet,warrant,accept,book,memory,config={}){
  book.start();
  const stored=validateProof(memory).projection;
  const rule=config.equipped?{axes:[0,1],test:'includes'}:stored;
  const dimension=rule&&!config.anyDimension?rule.axes.length:null;
  const tests=config.literalCount?['represented']:rule&&!config.anyLaw?
    [rule.test]:['includes','same','represented'];
  const {present,absent,before,rights}=packet;
  const {a:left,b:screen}=describe({before,now:present},book);
  const opposite=describe({before:absent,now:absent},book).a;
  screen.raw=present.parts.flat();
  opposite.raw=absent.parts.flat();
  const [yes,no]=accept||config.wrongSign?[screen,opposite]:[opposite,screen];
  const options=subsets(dimension);
  book.debit({edges:8*4+options.length*3});
  const sources=[],targets=[];
  for(const a of options){
    const source=issued(left.tokens,a,warrant,config,book);
    const target=ledger(yes,no,a,warrant.length,rights.length,config,book);
    if(source)sources.push(source);
    if(target)targets.push(target);
  }
  const counts={issued:sources.length,current:targets.length,tested:0,holds:0,
    rejected:0,cases:0,hidden:0,cuts:0};
  const examples=[];
  // We need all surviving alignments to agree, not all partitions
  // of all signs. Arity buckets remove most pairs before instantiation.
  outer:for(const a of sources)for(const b of targets){
    if(a.axes.length!==b.axes.length)continue;
    if(config.sameNames&&role(a.axes)!==role(b.axes))continue;
    const orders=config.sameNames?[b.axes]:arrangements(b.axes);
    book.debit({edges:orders.length*(b.axes.length+2)});
    for(const order of orders){
      if(counts.tested===32){counts.cuts++;break outer}
      book.debit({branches:1});counts.tested++;
      for(const test of tests){
        const ok=verdict(a,b,order,test,book);
        if(ok===undefined)continue;
        counts.cases++;
        if(b.visible.length<b.axes.length)counts.hidden++;
        if(ok)counts.holds++;
        else counts.rejected++;
        if(examples.length<2||!ok&&!examples.some(t=>!t.ok))
          examples.push({from:a.axes,to:order,test,ok,anchors:b.visible.length});
      }
    }
  }
  const decisive=counts.cases>0&&!counts.cuts;
  const unanimous=decisive&&!counts.rejected;
  const granted=!!(config.first?examples[0]?.ok:config.vote?
    decisive&&counts.holds>counts.rejected:unanimous);
  return {counts,examples,unanimous,granted};
}
