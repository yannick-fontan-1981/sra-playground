// A cold-process check on open fixtures, with the actual current graph
// in its return. Never accepted by the frozen U788 launcher.
import {readFileSync} from 'node:fs';
import {preview,attempt} from './passage-reader.mjs';
const graph=await preview();
const {inputs,arm,tier}=JSON.parse(readFileSync(0,'utf8'));
const results=inputs.map(packet=>attempt(graph,packet,arm,tier));
process.stdout.write(JSON.stringify({fingerprint:graph.fingerprint,results}));