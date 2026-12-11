import {createMeasurementContextReading} from '../src/sic/measurement-context-reading.ts';
import {createPathDetailReading} from '../src/sic/path-detail-reading.ts';
import {createObservationLimitReading} from '../src/sic/observation-limit-reading.ts';

export function createReaders(){
  return [createMeasurementContextReading(),createPathDetailReading(),createObservationLimitReading()];
}
