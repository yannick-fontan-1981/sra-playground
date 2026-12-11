import {createSequenceReading} from '../src/sic/sequence-reading.ts';
import {recordingReading} from '../src/sic/recording-reading.ts';
import {createMovementReading} from '../src/sic/movement-reading.ts';
import {createEvidenceReading} from '../src/sic/evidence-reading.ts';
import {createVisibilityReading} from '../src/sic/visibility-reading.ts';
export function createReaders(){
  return [recordingReading,createMovementReading(),createEvidenceReading(),createVisibilityReading(),createSequenceReading()];
}
