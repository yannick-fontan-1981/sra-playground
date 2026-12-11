import {panelComparison} from '../src/sic/panel-comparison.ts';
import {createComparisonReading} from '../src/sic/comparison-reading.ts';
import {createIndirectReading} from '../src/sic/indirect-reading.ts';
import {contactComparison} from '../src/sic/contact-comparison.ts';
import {createPlanLinks} from '../src/sic/plan-links.ts';
export function createReaders(){
  const links=createPlanLinks();
  return [panelComparison,createComparisonReading(),createIndirectReading(),async x=>{
    // Prefer the uniquely identified actor and marker. The less specific
    // comparison also covers missing observations and multiple peers.
    const general=links(x), exact=await contactComparison(x);
    return {...general,...exact};
  }];
}
