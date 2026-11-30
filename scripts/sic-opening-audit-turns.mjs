
import { registerHooks } from 'node:module';
const marker = '/scripts/check-sic-chronological.mjs';
registerHooks({load(url, context, next) {
  const loaded=next(url,context);
  if (!new URL(url).pathname.endsWith(marker)) return loaded;
  let source=String(loaded.source);
  const replace=(needle,text)=>{
    if (source.split(needle).length!==2) throw new Error('Missing audit insertion: '+needle);
    source=source.replace(needle,()=>text);
  };
  replace('  const recoveries = { reset: 0, undo: 0 };',`  const recoveries = { reset: 0, undo: 0 };
  const audit = [], auditInitial = [], proposalKinds = new Map();
  const publicDigest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0,20);
  const safe = (value, depth=0) => {
    if (value === null || typeof value === 'number' || typeof value === 'boolean') return value;
    if (typeof value === 'string') return value.slice(0,180);
    if (depth>1) return undefined;
    if (Array.isArray(value)) return value.length<=12 ? value.map(v=>safe(v,depth+1)) : undefined;
    if (typeof value === 'object') return Object.fromEntries(Object.entries(value).slice(0,16).map(([k,v])=>[k,safe(v,depth+1)]).filter(([k,v])=>v!==undefined));
  };
  const sceneInfo = frame => {
    const rows = frame.length, cols = frame[0].length, seen = new Set(), output = [];
    for (let y=0;y<rows;y++) for(let x=0;x<cols;x++){
      const key=y*cols+x;
      if(seen.has(key)) continue;
      const color=frame[y][x], q=[[x,y]];
      let l=x,r=x,t=y,b=y; seen.add(key);
      for (let i=0;i<q.length;i++){
        const [u,v]=q[i]; l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v);
        for(const [a,c] of [[u-1,v],[u+1,v],[u,v-1],[u,v+1]]){
          const k=c*cols+a;
          if(c<0||c>=rows||a<0||a>=cols||seen.has(k)||frame[c][a]!==color) continue;
          seen.add(k);q.push([a,c]);
        }
      }
      output.push([color,q.length,l,t,r,b]);
    }
    return output.sort((a,b)=>b[1]-a[1]).slice(0,44);
  };`);
  replace("      if (captureRivals) recordRivals(previous, action, board, effects.length + 1);",`      if (captureRivals) recordRivals(previous, action, board, effects.length + 1);
      const auditTurn=effects.length+1, proposal=agent.snapshot.proposal, situation=proposal?.sicSituationCard;
      const same=publicDigest(previous.frame)===publicDigest(board.frame);
      const proofFields=Object.fromEntries(Object.entries(plan??{}).filter(([k])=>!['frame','frames','world','board','grid','graph','state','evidence'].includes(k)).map(([k,v])=>[k,safe(v)]));
      const sourceCard=Object.fromEntries(Object.entries(situation??{}).filter(([k])=>!['frame','frames','world','board','grid','graph','state','evidence'].includes(k)).map(([k,v])=>[k,safe(v)]));
      if (auditTurn===1) auditInitial.push({shape:sceneInfo(previous.frame), available:previous.availableActions, boardKeys:Object.keys(previous), snapshotKeys:Object.keys(agent.snapshot), proposalKeys:Object.keys(proposal??{})});
      audit.push([auditTurn,previous.level,action.id,action.data??null,publicDigest(previous.frame),publicDigest(board.frame),publicDigest(board.frames),board.frames.length,same,plan?.family??null,plan?.strategy??null,proofFields,sourceCard]);`);
  replace('trace:trajectory.digest(\'hex\')};',"      audit, auditInitial, trace:trajectory.digest('hex')};");
  return {...loaded,source};
}});
