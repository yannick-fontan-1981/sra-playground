/** Two distinct appearances observed across a measured change at one site. */
export type PhaseWitness = {
  control: number;
  site: number;
  evidence: string;
  active: string;
  inactive: string;
  activeAfter: boolean;
};

export function measurePhaseWitness(control: number, site: number, evidence: string,
  before: string, after: string, activeAfter: boolean): PhaseWitness | undefined {
  if (!evidence || !before || !after || before === after) return;
  return { control, site, evidence, activeAfter, active: activeAfter ? after : before, inactive: activeAfter ? before : after };
}

export function readPhaseWitness(witness: PhaseWitness | undefined, control: number, site: number,
  evidence: string | undefined, appearance: string): boolean | undefined {
  if (!witness || !evidence || witness.evidence !== evidence || witness.control !== control
    || witness.site !== site || witness.active === witness.inactive) return;
  if (appearance === witness.active) return true;
  if (appearance === witness.inactive) return false;
}

export type PhaseReadMode = 'features' | 'active' | 'both';

export type PhaseResumePolicy = {
  before: PhaseReadMode; after: PhaseReadMode; capture: 'activation' | 'both';
};

export const measuredPhasePolicy: Readonly<PhaseResumePolicy> = Object.freeze({
  before: 'both', after: 'both', capture: 'both',
});

export function compareMeasuredPhase(witness: PhaseWitness | undefined, control: number, site: number,
  evidence: string | undefined, appearance: string, expected: boolean, fallback: () => boolean,
  mode: PhaseReadMode = 'both'): boolean {
  const phase = mode === 'features' ? undefined : readPhaseWitness(witness, control, site, evidence, appearance);
  if (phase === true || phase === false && mode === 'both') return phase === expected;
  return fallback();
}

export function platformGlyph(tile:{pixels:number[];preview:boolean}|undefined,pitch:number,medium:number,accent:number,previousFrame?:number){
  if(!tile||tile.preview||tile.pixels[Math.floor(tile.pixels.length/2)]!==accent)return;
  const corners=[0,pitch-1,pitch*(pitch-1),pitch*pitch-1],frame=tile.pixels[0]!;
  if(frame===medium||corners.some(index=>tile.pixels[index]!==frame))return;
  const mid=Math.floor(tile.pixels.length/2);
  const sides=tile.pixels.filter((_,index)=>index!==mid&&!corners.includes(index));
  if(sides.every(color=>color===medium))return {frame,accent,active:false};
  if((frame!==accent||frame===previousFrame)&&sides.every(color=>color===frame))return {frame,accent,active:true};
}

