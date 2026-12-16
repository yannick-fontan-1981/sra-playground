import { investigate, solveChallenge } from '../../../../src/sic/algebra/discovery.ts';
self.onmessage=({data})=>self.postMessage(data.law?solveChallenge(data):investigate(data));
