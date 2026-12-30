import { GAME_CATALOG, SOURCE_REPOSITORY, type GameCatalogEntry } from './catalog.ts';

// This list belongs only to the interactive picker. It never changes the
// evaluation roster, the reference gallery or the engine's admissions.
export type PlaygroundEntry = Omit<GameCatalogEntry, 'group'> & {
  group: GameCatalogEntry['group'] | 'experimental';
};
const path='experiments/sic-g03-r04/arc3-v3/engine.mjs';
const signalPath='src/games/signal/round.ts';
const signal=(code:string,name:string,description:string):PlaygroundEntry=>({
  code,id:code.toLowerCase()+'-signal-v1',name,description,group:'experimental',family:'signal',levels:6,
  availability:'playable',sourcePath:signalPath,sourceUrl:SOURCE_REPOSITORY+'/blob/main/'+signalPath
});
export const EXPERIMENTAL_GAMES: readonly PlaygroundEntry[] = [
  {
    code: 'PICO', id: 'pico-v1', name: 'PicoKosmos', group: 'experimental',
    family: 'sokoban', levels: 20, availability: 'playable',
    description: 'Twenty original Sokoban puzzles by Aymeric du Peloux · http://membres.lycos.fr/nabokos',
    sourcePath: 'src/games/pico/backend.ts',
    sourceUrl: SOURCE_REPOSITORY + '/blob/feat/gsa-world-models/src/games/pico/backend.ts',
  },
  {
    code: 'HDDM', id: 'hddm-v1', name: 'Handles & Dimensions', group: 'experimental',
    family: 'dimensions', levels: 8, availability: 'playable',
    description: 'Eight puzzles combining directional handles, shared loads, pressure plates and exchanges.',
    sourcePath: 'src/games/hddm/backend.ts',
    sourceUrl: SOURCE_REPOSITORY + '/blob/main/src/games/hddm/backend.ts',
  },
  {
    code: 'DIM6', id: 'dim6-v1', name: 'Dimensions VI', group: 'experimental',
    family: 'dimensions', levels: 8, availability: 'playable',
    description: 'Eight Sokoban puzzles with pressure plates, conditional doors, exclusive floors and living supports.',
    sourcePath: 'src/games/dim6/backend.ts',
    sourceUrl: SOURCE_REPOSITORY + '/blob/main/src/games/dim6/backend.ts',
  },
  {
    code: 'DIM5', id: 'dim5-v1', name: 'Dimensions V', group: 'experimental',
    family: 'dimensions', levels: 6, availability: 'playable',
    description: 'Six compact Sokoban puzzles with traction, balanced exclusive floors and linked exchange gates.',
    sourcePath: 'src/games/dim5/backend.ts',
    sourceUrl: SOURCE_REPOSITORY + '/blob/main/src/games/dim5/backend.ts',
  },
  {
    code: 'DIM4', id: 'dim4-v2', name: 'Dimensions IV', group: 'experimental',
    family: 'dimensions', levels: 6, availability: 'playable',
    description: 'Six dense Sokoban puzzles with balanced exclusive floors and interlocking supports.',
    sourcePath: 'src/games/dim4/backend.ts',
    sourceUrl: SOURCE_REPOSITORY + '/blob/main/src/games/dim4/backend.ts',
  },
  {
    code: 'DIM3', id: 'dim3-v1', name: 'Dimensions III', group: 'experimental',
    family: 'dimensions', levels: 8, availability: 'playable',
    description: 'Eight compact Sokoban puzzles with separate floors and living supports.',
    sourcePath: 'src/games/dim3/backend.ts',
    sourceUrl: SOURCE_REPOSITORY + '/blob/main/src/games/dim3/backend.ts',
  },
  {
    code: 'DIM2', id: 'dim2-v1', name: 'Dimensions II', group: 'experimental',
    family: 'dimensions', levels: 8, availability: 'playable',
    description: 'Eight Sokoban warehouses with changing color roles and mixed cargo goals.',
    sourcePath: 'src/games/dim2/backend.ts',
    sourceUrl: SOURCE_REPOSITORY + '/blob/main/src/games/dim2/backend.ts',
  },
  {
    code: 'DIMS', id: 'dims-v2', name: 'Dimensions', group: 'experimental',
    family: 'dimensions', levels: 9, availability: 'playable',
    description: 'Nine puzzles where colored spaces change roles between dimensions.',
    sourcePath: 'src/games/dims/backend.ts',
    sourceUrl: SOURCE_REPOSITORY + '/blob/main/src/games/dims/backend.ts',
  },
  {
    code: 'HDL3', id: 'hdl3-v3', name: 'Handle Interlock', group: 'experimental',
    family: 'handles', levels: 8, availability: 'playable',
    description: 'Eight cooperative puzzles with interlocking pieces and shape-changing stations.',
    sourcePath: 'src/games/hdl3/backend.ts',
    sourceUrl: SOURCE_REPOSITORY + '/blob/main/src/games/hdl3/backend.ts',
  },
  {
    code: 'HDL2', id: 'hdl2-v1', name: 'Handle Labyrinth', group: 'experimental',
    family: 'handles', levels: 8, availability: 'playable',
    description: 'Cooperative crate labyrinths with linked gates and exchange stations.',
    sourcePath: 'src/games/hdl2/backend.ts',
    sourceUrl: SOURCE_REPOSITORY + '/blob/main/src/games/hdl2/backend.ts',
  },
  {
    code: 'HDLE', id: 'hdle-v4', name: 'Handle', group: 'experimental',
    family: 'handles', levels: 8, availability: 'playable',
    description: 'A cooperative crate puzzle in eight rooms.',
    sourcePath: 'src/games/hdle/backend.ts',
    sourceUrl: SOURCE_REPOSITORY + '/blob/main/src/games/hdle/backend.ts',
  },
  signal('RLAI','Les Relais','Allumez tous les relais avant de vider la batterie.'),
  signal('RSRV','La Réserve','Remplissez les trois cuves sans dépasser leurs capacités.'),
{
  code: 'PRSM', id: 'prsm-arc3-v3', name: 'Prismes', group: 'experimental',
  family: 'prismes', levels: 6, availability: 'playable',
  description: 'A visual circuit puzzle in six levels.',
  sourcePath: path, sourceUrl: SOURCE_REPOSITORY + '/blob/5fa920c9ec60e446a5e78e0c7768ea0d073ae2ca/' + path,
}];
export const PLAYGROUND_GAMES: readonly PlaygroundEntry[] = [...GAME_CATALOG, ...EXPERIMENTAL_GAMES];
export function getPlaygroundGame(code: string): PlaygroundEntry | undefined {
  const key = code.trim().toUpperCase();
  return PLAYGROUND_GAMES.find(entry => entry.code === key);
}
