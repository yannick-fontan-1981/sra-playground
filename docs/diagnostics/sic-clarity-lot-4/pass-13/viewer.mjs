// Extend the ordinary P11 driver without passing a trace or any test data to the page.
// Capture all 60 rows, including the frame before the first action and the links
// back to the first half of a transfer. Still click each button and verify focus.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const [input, output] = process.argv.slice(2);
let code = readFileSync(input,'utf8');
function replace(anchor,after) {
  assert.equal(code.split(anchor).length,2,anchor);
  code=code.replace(anchor,()=>after);
}
replace(code.match(/^const focus=.*$/m)[0],
  'const focus={HANO:Array.from({length:60},(_,i)=>i+1),GRIL:[48,62],SERI:[36,37,50]};');
replace('if(!m) return [];',`
      if(game==='HANO'){
        const plan=/^See where this plan began · action (\\d+)$/.exec(link.label);
        if(plan){
          assert.equal(n%2,0);
          assert.equal(Number(plan[1]),n-1);
          return [{...link,i,from:n,target:n-1,targetLevel:entry.level,listed:false,plan:true}];
        }
        assert.ok(m,link.label);
      }
      if(!m) return [];`);
replace('listed:expected.includes(target)',`listed:expected.includes(game==='HANO' && m[4] ? target-1 : target)`);
replace('assert.ok(links.some(link=>link.listed)',`if(game==='HANO'){
      assert.deepEqual(expected,[2*Math.floor((n-1)/2)]);
      assert.equal(links.length,n%2?1:3);
      assert.equal(links.filter(l=>l.listed).length,1);
    }
    assert.ok(links.some(link=>link.listed)`);
writeFileSync(output,code);
