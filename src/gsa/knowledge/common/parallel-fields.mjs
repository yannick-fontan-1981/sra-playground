// Discover an editable sequence associated with an inventory and a
// separate public readout. Both axes and both anchor ends are possible.
// The candidate roles are tested by the very first displacement.
import {by} from '../../factors/scene.mjs';

const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const values=a=>a.map(t=>t.color);
const uniform=a=>new Set(values(a)).size===1;
const centers=a=>a.map(t=>t.p);
function strand(rows,axis){
  const list=rows.toSorted((a,b)=>a.p[axis]-b.p[axis]);
  const step=list[1].p[axis]-list[0].p[axis];
  if(!step||!list.every((t,i)=>t.p[axis]===list[0].p[axis]+i*step))return;
  return {list,step,offset:list[0].p[1-axis],blank:uniform(list)};
}
export function infer(scene,menu,g){
  if(!menu.includes(6)||menu.filter(t=>t!==6&&t!==7).length!==1||
     !g.spend('inspected',3*scene.objects.length))return;
  let found;
  for(const [shape,peers]of scene.shapes){
    if(peers.length<6||!peers[0].rectangular)continue;
    for(const axis of [0,1]){
      if(!g.spend('inspected',peers.length*4))return;
      const rows=[...by(peers,t=>t.p[1-axis]).values()].filter(a=>a.length>=2)
        .map(a=>strand(a,axis)).filter(Boolean);
      const blanks=rows.filter(a=>a.blank);
      for(const stock of rows.filter(a=>!a.blank)){
        if(!g.spend('comparisons',stock.list.length+blanks.length*blanks.length))return;
        const supply=values(stock.list);
        if(supply.length>32||new Set(supply).size!==supply.length)continue;
        const matching=blanks.filter(a=>a.step===stock.step&&a.list.length<=supply.length&&
          !supply.includes(a.list[0].color));
        for(const input of matching)for(const target of matching){
          if(input.list.length!==target.list.length||input.list[0].color===target.list[0].color||
             (input.offset-stock.offset)*(target.offset-input.offset)<=0)continue;
          if(!g.spend('links',3*input.list.length))return;
          if(!same(centers(input.list).map(p=>p[axis]),centers(target.list).map(p=>p[axis])))continue;
          const reverse=stock.list[0].p[axis]!==input.list[0].p[axis];
          if(reverse&&stock.list.at(-1).p[axis]!==input.list.at(-1).p[axis])continue;
          if(found)return;
          const order=a=>reverse?a.list.toReversed():a.list;
          const source=centers(order(stock)),slots=centers(order(input)),indicator=centers(order(target));
          const direction=Math.sign(input.offset-target.offset);
          // The region for a future receipt must initially be blank.
          const surrounding=scene.label(indicator[0].map((v,i)=>i===axis?v:v+
            direction*(1+Math.ceil((axis?peers[0].a:peers[0].b)/2))));
          if(!surrounding||surrounding.rectangular)continue;
          const bank=values(order(stock));
          found={mode:'allocations',features:['parallel-fields','replaceable-contents',
            'separate-readout','common-slots','repeatable-input'],
            submit:menu.find(t=>t!==6&&t!==7),axis,shape,source,slots,indicator,
            padding:surrounding.color,empty:input.list[0].color,unknown:target.list[0].color,
            symbols:bank,available:bank.slice(),width:slots.length,entered:[],evidence:[],
            report:{relation:'registration',readings:slots.map(()=>0),requirements:slots.map(()=>1),
              witnesses:slots,maintain:false}};
        }
      }
    }
  }
  if(!g.stats.cuts.length)return found;
}
function read(scene,sites,shape){
  return sites.map(p=>{
    const o=scene.label(p);
    return o?.shape===shape&&same(o.p,p)?o.color:null;
  });
}
export function panel(scene,x,g){
  if(!g.spend('inspected',4*(x.source.length+x.width*2)))return;
  const supply=read(scene,x.source,x.shape),entry=read(scene,x.slots,x.shape),
    display=read(scene,x.indicator,x.shape);
  const available=supply.filter(v=>v!=null),entered=entry.filter(v=>v!==x.empty);
  const locations=supply.flatMap((v,i)=>v===null?[]:[i]);
  const reverse=x.renewable==null&&entered.length===1&&entry.at(-1)!==x.empty;
  if(!available.every(t=>x.symbols.includes(t))||!entered.every(t=>x.symbols.includes(t))||
    display.some(v=>v!==x.unknown&&!x.symbols.includes(v))||
    !reverse&&!same(entered,entry.slice(0,entered.length)))
    return;
  return {entered,available,locations,display,reverse};
}

// A receipt is a *new* co-aligned echo of the submitted proposal.
// Read the surrounding witness perpendicular to the row so neighboring
// annotations cannot bleed into one another. Missing echoes are unknown.
export function receipt(before,after,x,proposal,display,g){
  const peers=after.shapes.get(x.shape)??[],axis=x.axis,across=1-axis;
  let shown;
  const low=Math.min(x.slots[0][across],x.indicator[0][across]);
  const high=Math.max(x.slots[0][across],x.indicator[0][across]);
  if(!g.spend('inspected',3*peers.length))return;
  for(const t of peers){
    const z=t.p[across];
    if(t.p[axis]!==x.slots[0][axis]||z<=low||z>=high||
      before.label(t.p)?.shape===x.shape)continue;
    if(!g.spend('comparisons',9*x.width))return;
    const series=x.slots.map(p=>after.label(p.map((v,j)=>j===axis?v:z)));
    if(!series.every((u,i)=>u?.shape===x.shape&&u.p[axis]===x.slots[i][axis]&&
       u.color===proposal[i]))continue;
    if(shown)return;
    const marks=series.map(t=>{
      const a=axis?after.label([t.x-1,t.p[1]]):after.label([t.p[0],t.y-1]);
      const b=axis?after.label([t.r+1,t.p[1]]):after.label([t.p[0],t.s+1]);
      return a&&b&&a.color===b.color?a.color:null;
    });
    const readings=marks.map((m,i)=>display[i]===proposal[i]?'here':m==null?null:
      m===x.padding?'absent':'elsewhere');
    if(display.some((t,i)=>t!==x.unknown&&t!==proposal[i]&&t!==x.previous?.[i]))return;
    shown={sites:centers(series),marks,readings};
  }
  return shown;
}
