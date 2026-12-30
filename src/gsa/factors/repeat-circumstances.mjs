// Is an observed response reproducible one step further? Preserve the
// role of a command, not its coordinates, pigment or orientation.
import {displacements,sameCommand,key,move,unit,at} from './scene.mjs';

export const channel=c=>c.p?'point':move(c.d)?'move':'press';
const names=n=>n===0?'none':n===1?'one':'several';
const band=n=>!n?'none':n===1?'one':n<=4?'few':'many';
const read=(s,[x,y])=>s.rows[y]?.[x];
const physical=({x,y,mask})=>mask.map(([i,j])=>[x+i,y+j]);
function front(before,after,{old,now,d},sign){
  const ahead=[d[0]*sign,d[1]*sign];
  // Compare the two responses on the entering front of the translated
  // shape. An opposite vector imagines a return.
  const occupied=new Set(physical(now).map(key));
  const arriving=physical(now).filter(p=>!occupied.has(key(at(p,ahead))));
  const terrain=arriving.map(p=>read(before,p));
  const expected=arriving.map(p=>read(after,at(p,ahead)));
  const outside=expected.some(v=>v===undefined);
  const match=terrain.filter((v,i)=>v===expected[i]).length;
  const mask=new Set(physical(old).map(key));
  const source=physical(old).filter(p=>!occupied.has(key(p))).map(p=>read(after,p));
  const facts=[];
  const add=(k,v)=>{if(v)facts.push(k)};
  add('blocked by margin',outside);
  add('same terrain',!!arriving.length&&match===arriving.length);
  add('mixed terrain',!!match&&match!==arriving.length);
  add('different terrain',!!arriving.length&&!match);
  add('same as bearer',expected.includes(old.color));
  add('already visited',arriving.some(p=>mask.has(key(at(p,ahead)))));
  add('same as exposed',source.length&&expected.every(v=>source.includes(v)));
  add('different composition',new Set(expected).size!==new Set(terrain).size);
  return facts;
}
export function circumstances(before,c,after,{previous,run=0,menu=[]}={}){
  if(!before||!after||!c||before.w!==after.w||before.h!==after.h)return;
  const facts=['channel/'+channel(c)],motion=displacements(before,after).pairs;
  const add=(prefix,...cond)=>{if(!cond.length||cond[0])facts.push(prefix)};
  const repeating=!!previous&&sameCommand(c,previous);
  add('history/continuing',repeating);
  add('history/series',repeating&&run>=2);
  add('history/switch',previous&&channel(previous)!==channel(c));
  add('history/opening',!previous);
  add('response/still offered',menu.includes(c.d));
  const vectors=new Set(motion.map(t=>key(t.d)));
  add('response/bearers/'+names(motion.length));add('response/directions/'+names(vectors.size));
  let changes=0;
  for(let j=0;j<before.h;j++)for(let i=0;i<before.w;i++)if(before.rows[j][i]!==after.rows[j][i])changes++;
  add('response/difference/'+band(changes));
  if(c.p){
    const former=before.label(c.p),newer=after.label(c.p);
    if(former&&newer){
      add('response/click changed',former.color!==newer.color);
      add('response/click shape',former.shape!==newer.shape);
      add('response/click singleton',former.copies===1);
      add('response/click persists',former.signature===newer.signature);
    }
  }
  const counts=new Map();
  for(const pair of motion){
    if(move(c.d)){
      const [x,y]=unit[c.d],project=x*pair.d[0]+y*pair.d[1];
      add('response/' + (project>0?'follows':project<0?'opposes':'orthogonal'));
    }
    add('response/unique motion',pair.old.copies===1);
    for(const [prefix,sign]of [['continue',1],['reverse',-1]]){
      for(const name of front(before,after,pair,sign)){
        const k=prefix+'/'+name;counts.set(k,(counts.get(k)??0)+1);
      }
    }
  }
  for(const [k,n]of counts){add(k);add(k+'/every',n===motion.length)}
  return [...new Set(facts)].sort();
}
