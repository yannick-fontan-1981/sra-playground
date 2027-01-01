// The same family of marks can name classes of examples, a label to
// assign, or merely background decoration. A palette alone implies no goal.
const inner=(a,b)=>a.x>b.x&&a.r<b.r&&a.y>b.y&&a.s<b.s;
const apart=(a,b)=>a.r<b.x||b.r<a.x||a.s<b.y||b.s<a.y;
const distinct=a=>new Set(a).size;
function add(groups,key,t){
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(t);
}
export function possibleLabels(scene,menu,g){
  if(!menu.includes(6)||!g.spend('inspected',scene.objects.length*3))return [];
  const groups=new Map(),out=[];
  for(const t of scene.objects){
    if(!t.rectangular||!t.neighbors.size||!t.margin)continue;
    const neighbors=[...t.neighbors].map(i=>scene.all[i].color);
    if(distinct(neighbors)!==1)continue;
    for(const a of [0,1])add(groups,[a,t.shape,t.p[1-a]].join('/'),{t,axis:a,edge:neighbors[0]});
  }
  for(const list of groups.values()){
    if(list.length<2||distinct(list.map(e=>e.t.color))!==list.length)continue;
    const {axis}=list[0];
    list.sort((a,b)=>a.t.p[axis]-b.t.p[axis]);
    const labels=list.map(q=>q.t.color);
    if(!g.spend('links',scene.all.length+list.length*list.length))return [];
    const used=new Set(scene.all.filter(t=>!t.rectangular&&t.area>=list[0].t.area).map(t=>t.color));
    if(!labels.some(x=>used.has(x))&&distinct(list.map(t=>t.edge))<2)continue;
    out.push({list,labels,axis});
  }
  return out;
}

// Read independent rows where both the samples and the new word can
// be segmented using appearance and alignment. Relative scale can vary.
function vocabulary(scene,fields,g){
  const terms=new Map();
  if(!g.spend('links',scene.objects.length*fields.length))return [];
  for(const t of scene.objects){
    if(!t.rectangular)continue;
    const f=fields.find(q=>inner(t,q));
    if(!f)continue;
    add(terms,t.shape,{t,f});
  }
  const descriptions=[];
  for(const items of terms.values()){
    const colors=new Set(items.map(v=>v.t.color));
    if(colors.size<2||distinct(items.map(t=>t.f.color))!==fields.length)continue;
    for(const axis of [0,1]){
      if(!g.spend('comparisons',items.length*2))return [];
      const lines=new Map();
      for(const a of items)add(lines,[a.f.i,a.t.p[1-axis]].join('/'),a);
      const rows=[...lines.values()];
      if(!rows.some(r=>r.length>1))continue;
      // Within a family every example starts at one edge of the text.
      // Alignment distinguishes the stream from transposed columns.
      const groups=new Map();
      for(const r of rows){
        r.sort((a,b)=>a.t.p[axis]-b.t.p[axis]);
        add(groups,r[0].f,r);
      }
      if([...groups.values()].some(v=>v.length<2||
        distinct(v.map(q=>q[0].t.p[axis]))>1&&distinct(v.map(q=>q.at(-1).t.p[axis]))>1))continue;
      const records=rows.map(r=>({label:r[0].f.color,fields:{items:r.map(a=>a.t.color)}}));
      descriptions.push({axis,colors,records,shape:items[0].t});
    }
  }
  return descriptions;
}
function questions(scene,fields,labels,lex,g){
  if(!g.spend('comparisons',scene.objects.length*(2+fields.length+labels.length)))return [];
  const {axis,colors,shape}=lex;
  const groups=new Map();
  for(const t of scene.objects){
    if(!t.rectangular||!colors.has(t.color)||t.a*shape.b!==t.b*shape.a||
       !fields.every(f=>apart(t,f))||!labels.every(q=>apart(t,q.t)))continue;
    add(groups,[t.shape,t.p[1-axis]].join('/'),t);
  }
  return [...groups.values()].map(r=>{
    r.sort((a,b)=>a.p[axis]-b.p[axis]);
    return {fields:{items:r.map(t=>t.color)},points:r.map(t=>t.p),shape:r[0].shape,line:r[0].p[1-axis]};
  });
}

export function annotated(scene,palette,g){
  const fields=new Map();
  if(!g.spend('inspected',scene.all.length*2))return;
  const wanted=new Set(palette.labels);
  for(const t of scene.all){
    if(!t.rectangular&&wanted.has(t.color)&&palette.list.every(v=>apart(t,v.t)))
      add(fields,[t.a,t.b].join('/'),t);
  }
  const candidates=[];
  for(const series of fields.values()){
    if(series.length!==palette.labels.length||distinct(series.map(t=>t.color))!==series.length)continue;
    const all=vocabulary(scene,series,g);
    for(const l of all){
      const possible=questions(scene,series,palette.list,l,g);
      if(possible.length!==1||!g.spend('formed',series.length+l.records.length,1))continue;
      const query=possible[0];
      const context={axis:l.axis,field:series,alphabet:l.colors,shape:query.shape,line:query.line};
      candidates.push({type:'label',palette,context,records:l.records,queries:[query]});
    }
  }
  if(candidates.length===1&&!g.stats.cuts.length)return candidates[0];
}

export function updated(scene,x,g){
  const {context:c,palette}=x;
  if(!g.spend('inspected',scene.objects.length*2+palette.list.length))return;
  for(const q of palette.list)if(scene.label(q.t.p)?.color!==q.t.color)return;
  const current=scene.objects.filter(t=>t.shape===c.shape&&t.p[1-c.axis]===c.line&&c.alphabet.has(t.color))
    .sort((a,b)=>a.p[c.axis]-b.p[c.axis]);
  if(!current.length)return;
  return {fields:{items:current.map(t=>t.color)},points:current.map(t=>t.p),
    shape:current[0].shape,line:c.line};
}
