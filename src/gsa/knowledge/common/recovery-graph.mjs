// Reverse propagation on a graph of public observations. Each label
// describes a possible terminal effect, never a future answer. A label
// can be shared by many sites and by several possible starting points.
export function createRecourseGraph(){
  const previous=new Map(),next=new Map(),uses=new Map();
  function edge(from,to,op){
    if(!previous.has(to))previous.set(to,[]);
    previous.get(to).push(from);
    if(!next.has(from))next.set(from,[]);
    next.get(from).push({to,op});
  }
  function add(node,label,op){
    if(!uses.has(node))uses.set(node,new Map());
    uses.get(node).set(label,op);
  }
  function distances(meter){
    if(!uses.size)return {complete:true,table:new Map(),expanded:0,arcs:0};
    if(!meter.pay('searches'))return {complete:false};
    const table=new Map(),queue=[];
    function put(node,label,length){
      if(!table.has(node))table.set(node,new Map());
      const row=table.get(node);
      if(row.has(label))return true;
      if(!meter.book(row.size+1))return false;
      row.set(label,length);
      queue.push({node,label,length});
      return true;
    }
    for(const [node,list]of uses)for(const label of list.keys())
      if(!put(node,label,1))return {complete:false};
    let arcs=0;
    for(let i=0;i<queue.length;i++){
      meter.used.peakQueue=Math.max(meter.used.peakQueue,queue.length-i);
      const {node,label,length}=queue[i];
      if(!meter.pay('expansions'))return {complete:false};
      for(const from of previous.get(node)??[]){
        if(!meter.pay('edges'))return {complete:false};
        arcs++;
        if(!put(from,label,length+1))return {complete:false};
      }
    }
    return {complete:true,table,expanded:queue.length,arcs};
  }
  // Forward menu order is deterministic. At equal distance, following
  // the first decreasing edge recovers the first shortest path.
  function path(table,node,label,meter){
    let remaining=table.get(node)?.get(label);
    if(!remaining)return;
    const ops=[];
    while(remaining>1){
      const edge=(next.get(node)??[]).find(e=>{
        meter.used.comparisons++;
        return table.get(e.to)?.get(label)===remaining-1;
      });
      if(!edge)throw Error('Unreachable continuation claim');
      node=edge.to;
      ops.push(edge.op);
      remaining--;
    }
    const last=uses.get(node)?.get(label);
    if(last===undefined)throw Error('Missing terminal operation');
    ops.push(last);
    return ops;
  }
  return {edge,add,distances,path};
}
