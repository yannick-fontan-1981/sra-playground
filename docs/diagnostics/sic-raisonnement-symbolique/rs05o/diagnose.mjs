import { replay } from './inspect.mjs';
import { route } from './route.mjs';
const { visible: v } = replay(process.argv[2]);
const r = route(v.model, v.start, v.initial.active, 240, {
  weight: Number(process.argv[3] ?? 3),
  limit: Number(process.argv[4] ?? 40000),
});
console.log(JSON.stringify(r));
