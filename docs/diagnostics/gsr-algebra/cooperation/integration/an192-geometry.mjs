// Native control via node --import. Keep AN168b and the new perception.
// Always minimize the longest gap when eligible, without any AN192 donor.
import { KnowledgeTree } from '../../../../../src/gsa/knowledge-tree.mjs';
KnowledgeTree.prototype.echo = () => undefined;
KnowledgeTree.prototype.bridge = () => ({ control: 'always-spread' });
