import {createTrialReading} from '../src/sic/trial-reading.ts';
import {createContrastReading} from '../src/sic/contrast-reading.ts';
import {createObligationReading} from '../src/sic/obligation-reading.ts';
import {createStrategyReading} from '../src/sic/strategy-reading.ts';
export function createReaders(){
  return [createTrialReading(),createContrastReading(),createObligationReading(),createStrategyReading()];
}
