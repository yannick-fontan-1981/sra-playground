// Examiner interventions at a public credit, never a proposal source.
import assert from 'node:assert/strict';

// The examiner sees presence and attribution, not a transferable solution.
function conditions(c){
  const t=c.restriction;
  return {episode:t!=null&&t.episode===c.episode&&t.episode!=null,
    gate:!!(t?.old&&t?.now&&t?.crossed),actor:t?.acceptsActor??null,
    observed:t?.conversions?.filter(x=>x.entered&&x.used).length??0,
    conversions:t?.conversions?.length??0};
}
export function describeCarry(a,digest,which){
  const c=a.continuity??{};
  return {properties:Object.keys(c).filter(k=>c[k]!=null).sort(),
    entry:Object.keys(c.entry??{}).filter(k=>c.entry[k]!=null).sort(),
    tiles:c.floor?.length??0,entryTiles:c.entry?.floor?.length??0,
    ...which?.part==='links'&&{conditions:conditions(c)},
    evidence:a.evidence.size,credits:a.credits.size,continuity:digest(c)};
}

export function carry(a,fresh,config){
  const links=config.part==='links';
  const dimensions=links?['conversion','gate','terrain']:[];
  assert.deepEqual(Object.keys(config).sort(),['mode','part',...dimensions].sort());
  for(const k of dimensions)assert.equal(typeof config[k],'boolean');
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
  if(links){
    delete c.entry;
    if(!config.terrain)c.floor=[];
    const t=c.restriction;
    if(t){
      const conversions=config.conversion?t.conversions:[];
      if(config.gate&&t.old)t.conversions=conversions;
      else if(conversions.length)c.restriction={episode:t.episode,conversions};
      else delete c.restriction;
    }
    b.continuity=c;
  }
  else if(part==='entry')b.continuity=c.entry?{entry:c.entry}:{};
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