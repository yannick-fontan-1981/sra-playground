// Only the public messages cross into this process. No scene generator or seed.
import { investigate, solveChallenge } from '../../../../src/sic/algebra/discovery.ts';
process.on('message',message=>{
  process.send(message.map(q=>q.law ? solveChallenge(q) : investigate(q)));
});
