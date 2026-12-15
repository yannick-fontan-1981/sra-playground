import { frontier, describe } from './frontier.mjs';
const rows = [];
for await (const view of frontier()) rows.push(describe(view));
console.log(JSON.stringify(rows, null, 2));
