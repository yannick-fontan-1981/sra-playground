// Examiner interventions at a public credit, never a proposal source.
import assert from 'node:assert/strict';

export function describeCarry(a,digest){
  const c=a.continuity??{};
  return {properties:Object.keys(c).filter(k=>c[k]!=null).sort(),
    entry:Object.keys(c.entry??{}).filter(k=>c.entry[k]!=null).sort(),
    tiles:c.floor?.length??0,entryTiles:c.entry?.floor?.length??0,
    evidence:a.evidence.size,credits:a.credits.size,continuity:digest(c)};
}

export function carry(a,fresh,config){
  assert.deepEqual(Object.keys(config).sort(),['mode','part']);
  assert.equal(config.mode,'state');
  const {part}=config;
  if(part==='all')return a;
  if(part==='none')return fresh();
  if(part==='rest'){
    a.continuity=undefined;
    return a;
  }
  const b=fresh();
  if(part==='frame'){
    b.frame=a.frame;return b;
  }
  const c=structuredClone(a.continuity??{});
  if(part==='entry')b.continuity=c.entry?{entry:c.entry}:{};
  else if(part==='entryMotion'){
    b.continuity={entry:c.entry,tag:c.tag,d:c.d,contact:c.contact,h:c.h,k:c.k};
  }
  else if(part==='placement'){delete c.entry;b.continuity=c}
  else if(part==='withoutFloor'){
    c.floor=[];
    if(c.entry)c.entry.floor=[];
    b.continuity=c;
  }else if(part==='withoutRestriction'){
    delete c.restriction;b.continuity=c;
  }else if(part==='continuity')b.continuity=c;
  else throw Error('Unknown memory intervention');
  return b;
}