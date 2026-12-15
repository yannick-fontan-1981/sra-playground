import { analyse } from '../rs10g/analyse.mjs';
import options from './mesure.json' with { type: 'json' };
await analyse({ ...options, directory: import.meta.url });
