// Node 24. Test the planner on decoded public scenes without exporting its internals in production.
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const hooks=registerHooks({load(url,ctx,next){
  const out=next(url,ctx);
  if(url.endsWith('/observed-actor-composition.ts')){
    out.source=String(out.source)+'\nexport {prepareSeparatedAccess,prepareReflectedExchange,relayPose,sameRelayPose,projectedSubjectOutline};';
  }
  return out;
}});
const {prepareSeparatedAccess,prepareReflectedExchange,relayPose,sameRelayPose,projectedSubjectOutline}=
  await import('../../../../src/sic/observed-actor-composition.ts');
hooks.deregister();

function fixture(name,variant){
  const {scene:s,history:h,rows,types}=JSON.parse(readFileSync(new URL('./vue-'+name+'.json',import.meta.url)));
  const o={observation_ref:'test',palette:[]};
  const support=h.transfer?.support;
  if(support){
    o.palette[9]=support.medium;
    o.palette[13]=support.subject[0];
    o.palette[5]=support.subject[4];
    o.palette[10]=support.pattern[0];
  }
  s.tiles=new Map(rows.flatMap((row,y)=>row.map((n,x)=>[[x,y].join(','),structuredClone(types[n])])));
  if(variant){
    // Transpose the visible terrain, translate it and change both controls and pigments.
    // Extend one bank by one walkable cell.
    const spur=[...s.tiles].find(([id,t])=>{
      const [x,y]=id.split(',').map(Number);
      const adjacent=[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].map(p=>s.tiles.get(p.join(',')));
      return t.uniform && !t.passable && adjacent.every(Boolean) &&
        adjacent.filter(a=>a.uniform && a.passable).length===1 &&
        adjacent.filter(a=>a.uniform && !a.passable).length===3;
    });
    assert.ok(spur);
    s.tiles.set(spur[0],structuredClone(types.find(t=>t.uniform&&t.passable)));
    const axis=([x,y])=>[y,x];
    const pos=id=>axis(id.split(',').map(Number)).map(v=>v+2).join(',');
    const ink=n=>(n+3)%16;
    const glyph=p=>p.map((_,i)=>ink(p[(i%3)*3+Math.floor(i/3)]));
    const command=a=>({ACTION1:'ACTION3',ACTION3:'ACTION1',ACTION2:'ACTION4',ACTION4:'ACTION2'})[a]??a;
    const palette=[];
    o.palette.forEach((c,i)=>palette[ink(i)]=c);
    o.palette=palette;
    for(const a of [...s.actors,s.active]){a.ink=ink(a.ink);a.cell=pos(a.cell);if(a.marker!=null)a.marker=ink(a.marker);}
    s.goals=s.goals.map(pos);
    h.shape.inks=h.shape.inks.map(ink);
    h.shape.floor=ink(h.shape.floor);
    h.shape.backing=ink(h.shape.backing);
    for(const r of Object.values(h.roles)){
      if(r.transpose)r.transpose.pattern=glyph(r.transpose.pattern);
      if(r.effects)r.effects=Object.fromEntries(Object.entries(r.effects).map(([a,v])=>[command(a),v]));
    }
    for(const d of [...h.directions,...Object.values(h.roles).flatMap(r=>r.controls??[])]){
      d.axis=axis(d.axis);
      d.action=command(d.action);
    }
    h.roles=Object.fromEntries(Object.entries(h.roles).map(([n,r])=>[ink(Number(n)),r]));
    s.tiles=new Map([...s.tiles].map(([id,t])=>[pos(id),{...t,pixels:glyph(t.pixels),mirror:t.mirror?.map(axis)}]));
  }
  return {s,h,o};
}

for(const [name,prepare] of [['10-6',prepareSeparatedAccess],['11-4',prepareReflectedExchange]]){
  for(const variant of [false,true]){
    const {s,h,o}=fixture(name,variant);
    await prepare(s,h,o,150);
    assert.ok(h.relay?.length,name+' missing plan');
    assert.ok(h.relayField.relationEvidence.some(r=>r.includes(':epoch:1:')));
    const pose=relayPose(s,h);
    assert.ok(sameRelayPose(pose,h.relay[0].before));
    assert.ok(h.relayField.goals.every(c=>h.relay.at(-1).after.actors.includes(c)));
    s.actors[0].cell=s.goals[0];
    assert.ok(!sameRelayPose(relayPose(s,h),pose));
    if(h.transfer?.support){
      const [cell]=h.relayField.water;
      const medium=h.relayField.waterInks[cell];
      const step={before:{subjects:[1]},after:{subjects:[]},projected:[cell],action:h.trigger};
      const id=[cell%64,Math.floor(cell/64)].join(',');
      const tile={pixels:Array(9).fill(23),object:true};
      s.tiles.set(id,tile);
      tile.pixels[4]=medium;
      assert.ok(projectedSubjectOutline(s,h,step,cell));
      tile.pixels[4]=22;
      assert.ok(!projectedSubjectOutline(s,h,step,cell));
    }
    console.log(name,variant?'transformed':'original',h.relay.length,'projected commands');
  }
  for(const mode of ['absent','ambiguous','short']){
    const {s,h,o}=fixture(name,false);
    const roles=Object.values(h.roles);
    if(mode==='absent'){
      if(h.transfer)delete h.transfer.support;
      else for(const r of roles)delete r.transpose;
    }
    if(mode==='ambiguous'){
      const role=h.transfer?'verifiedPush':'transpose';
      roles.find(r=>!r[role])[role]=roles.find(r=>r[role])[role];
    }
    await prepare(s,h,o,mode==='short'?1:150);
    assert.equal(h.relay,undefined,mode);
  }
}
