import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

if (process.env.SIC_REPLAY_CHILD === '1') {
  // Isolate one intervention in the child that actually runs the native service.
  const withdrawals = new Map([
    ['barrier', ['if(handoff)learnRemoteBarrier(h,before,after,step.relay,b,a);', '']],
    ['opportunity', ['const field=cargoHandoffField(scene,h,o);', 'const field=undefined;']],
    ['scheduling', ['route=commuteHandoff(world,route,80).steps;', '']],
  ]);
  const edit = withdrawals.get(process.env.SIC_HANDOFF_WITHDRAW);
  if (!edit || process.env.SIC_RESUME_PEER !== '1') {
    throw new Error('Choose one enabled handoff component');
  }

  const tree = execFileSync('git', ['rev-parse', 'HEAD:src'], { encoding: 'utf8' }).trim();
  const testedTrees = [
    'a52974c00e8d9c1762a5dac93eba3f4c3eef6f15',
    '18f6e1acb02b67c73fcc4004c25de1e9ba9b2b40',
  ];
  if (!testedTrees.includes(tree)) throw new Error('Unexpected engine tree');

  registerHooks({
    load(url, context, next) {
      const result = next(url, context);
      if (!url.endsWith('/src/sic/observed-actor-composition.ts')) return result;
      const source = readFileSync(fileURLToPath(url), 'utf8');
      const [original, replacement] = edit;
      if (source.split(original).length !== 2) throw new Error('Intervention is not unique');
      return { ...result, source: source.replace(original, replacement) };
    },
  });
}
