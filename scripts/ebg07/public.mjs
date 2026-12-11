import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
export const hash = frame => createHash('sha256').update(Buffer.from(frame.flat())).digest('hex');
export function host() {
  const process = spawn('python', ['-B',fileURLToPath(new URL('public.py',import.meta.url))],
    {stdio:['pipe','pipe','inherit']});
  const responses=createInterface({input:process.stdout})[Symbol.asyncIterator]();
  return {
    async send(request){
      process.stdin.write(JSON.stringify(request)+'\n');
      const {value,done}=await responses.next();
      if (done) throw Error('Public host closed');
      const state=JSON.parse(value);
      if (state.error) throw Error(state.error);
      return state;
    },
    close(){process.stdin.end();}
  };
}

// Only a public input is supplied. No trajectory to a contact and no target is attached.
// A one-step forecast is used to let the regular observer reconcile the movement.
export function walk(current,rows,input) {
  const {scene,path,vectors}=current;
  const {size,floor}=scene.body;
  const d=vectors[input], at=path.at(-1);
  if (!d || current.stopped || current.paths.length || current.node || current.pending.length ||
      current.route.length || current.pendingPulse) return null;
  const to=[at[0]+d[0],at[1]+d[1]];
  const blocked=[scene.goal,...scene.nodes.map(n=>n.position),...(scene.transfer?[scene.transfer.contact,...scene.transfer.frames]:[])];
  if (blocked.some(p=>String(p)===String(to))) return null;
  for(let y=0;y<size[1];y++) for(let x=0;x<size[0];x++)
    if(rows[to[1]+y]?.[to[0]+x]!==floor)return null;
  return {recording:{...current,route:[{input,position:to}]},command:{action_ref:input,data:{}},
    intent:'move',expected:to,destination:to};
}
