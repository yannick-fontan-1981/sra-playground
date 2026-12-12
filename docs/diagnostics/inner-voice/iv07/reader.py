"""Generate an offline, read-only inspection of the verified public frames."""
from pathlib import Path
import json,sys,os
p=Path(__file__).resolve().parent
load=lambda name:json.loads((p/(name+'.json')).read_text())
r=load('full')
f=load('frames')
assert len(f['frames'])==83 and len(r['rows'])==82
extra={
13:'The first piece reaches the control. Compare the centre of the passage below it.',
14:'The passage changes back as soon as the first piece leaves the control.',
16:'The first piece is still above the passage. Nine moves of the proposed route remain untested.',
27:'The second piece can occupy the right mark. The left mark is empty.',
43:'Space leaves the second piece in place. The earlier entry remains possible.',
52:'The third protected test is complete. A route for the first piece is still missing.',
53:'Only the first Up ran. Follow the brown pattern from the arrival square back to the square the purple piece left.',
54:'The ticket changed from Down to Right. Removing any of the six required observations restores Down. This is the first verified use of A53 in ranking.',
59:'The native step prediction fails again. The laboratory correctly predicts a three-square exchange. The brown pattern is now in line with the control.',
62:'The first piece is back on the control. The passage has the same appearance as at A13.',
64:'The model expected a direct approach. The available route starts with a detour, adding two moves.',
70:'The purple and red pieces trade places. The red piece is across the passage. No intermediate step inside the passage has been established.',
71:'The ticket selects the red piece. In the withdrawal run, Down swaps the two pieces straight back.',
76:'The red piece has reached the left mark. The purple piece still holds the control.',
78:'The laboratory gets the landing right. Its prediction for the pattern misses the four visible corners of the control. The passage stays open.',
79:'The original planner can now finish. The remaining four moves form a single native series.',
82:'The third animation image shows both marks occupied. The next image belongs to level 2. Credit is explicit even though the extra dialogue below cannot identify the new board.'
}
fields=[]
for n,x in enumerate(r['rows'],1):
    changed=r['initial'][n-1]['observed']!=r['triplets'][n-1]['observed']
    earliest=next((s['when'] for s in r['snapshots'] if [n,r['triplets'][n-1]['observed']] in s['changed']),None)
    if changed:assert earliest and earliest>=n
    fields.append(dict(row=x['fields'],phase=x['phase'],revision=x['revision'],command=r['ts'][n-1]['command'],
        final=r['triplets'][n-1]['observed'],enriched=earliest if changed else None,note=extra.get(n)))
data=json.dumps(dict(**f,steps=fields),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
html="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SS11 · Inner Voice IV-07</title>
<style>
*{box-sizing:border-box}body{background:#10181d;color:#eff6f5;font:16px/1.45 system-ui;margin:0}main{max-width:1180px;margin:auto;padding:clamp(14px,3vw,40px)}header,nav,.bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
small,figcaption,#index{font:600 12px/1.6 ui-monospace,monospace;text-transform:uppercase;letter-spacing:.1em;color:#9ed7ca}h1{font-size:clamp(23px,3vw,36px);letter-spacing:-.04em;margin:8px 0 18px}h2{font-size:19px;margin:0 0 10px}button,select{color:inherit;background:#203139;border:1px solid #45616b;padding:8px 12px;border-radius:6px;font:inherit;cursor:pointer}button:hover,button[aria-current=true]{background:#a0e3d4;color:#0d2824}button:focus-visible,select:focus-visible{outline:3px solid #ffe786}button:disabled{opacity:.45}input{accent-color:#88dbca;flex:1;min-width:100px}nav{justify-content:start;gap:6px;font-size:14px;margin:0 0 20px}
.grid{display:grid;grid-template-columns:1.15fr 1fr;gap:24px}section,aside{min-width:0}aside{padding:20px;background:#19262d;border-radius:10px}.boards{display:grid;grid-template-columns:1fr 1fr;gap:8px}figure{margin:0}canvas{background:#333;width:100%;display:block;image-rendering:pixelated;margin-top:5px;border-radius:5px}p{margin:5px 0 14px}#proof{border-left:3px solid #82cfbd;padding-left:14px;margin-top:20px}#text p{font-size:15px}#text b{font-size:14px}#text span{display:block;color:rgb(232,149,56)}.muted,#text .missing{color:#acc1c7;font-size:13px}#text .missing{margin-left:6px;display:inline}#control{margin:15px 0}#text button{font-size:13px;margin-left:8px;padding:4px 8px}.bar{margin-bottom:12px}
@media(max-width:800px){.grid{grid-template-columns:1fr}aside{padding:15px}.bar{gap:6px}#control button{font-size:14px}}
</style>
<main><header><small>Inner Voice / IV-07 &nbsp; · &nbsp; SS11 / Level 1</small><small>Laboratory replay</small></header>
<h1>When should I keep what I just changed?</h1>
<nav id="chapters"></nav><div class="grid"><section>
<div class="bar"><h2 id="title"></h2><select id="view" aria-label="Evidence available"><option value="before">Before the move</option><option value="after">At return</option><option value="review" selected>Review with later evidence</option></select></div>
<div class="boards"><figure><figcaption>Before</figcaption><canvas width="45" height="45" id="left"></canvas></figure>
<figure><figcaption id="rightLabel">After</figcaption><canvas width="45" height="45" id="right"></canvas></figure></div>
<div class="bar" id="control"><button id="prev">← Back</button><input aria-label="Action" type="range" min="1" max="82" value="53" id="slider"><button id="next">Next →</button></div>
<p class="muted">Cropped public frames · Use the arrow keys to step through the recording.</p>
<div id="proof"></div></section><aside><div class="bar"><small>Resolution Summary</small><span id="index"></span></div>
<p class="muted">Native explanation and laboratory dialogue. Orange marks each prewritten field.</p><div id="text"></div></aside></div></main>
<script type="application/json" id="record">DATA</script>
<script>
const data=JSON.parse(document.querySelector('#record').textContent),el=id=>document.getElementById(id);
const jump=n=>{el('slider').value=n;render()};
function btn(label,n){let b=document.createElement('button');b.textContent=label;b.onclick=()=>jump(n);return b}
for(const [n,s] of [[13,'Control'],[16,'Block'],[53,'Exchange'],[54,'Choice'],[59,'Alignment'],[70,'Crossing'],[71,'Hold'],[78,'Support'],[82,'Credit']]){
 const b=btn('A'+n+' · '+s,n);b.dataset.n=n;el('chapters').append(b)}
function board(id,n){
 const c=el(id).getContext('2d');c.clearRect(0,0,45,45);if(n===null)return;
 for(let y=0;y<45;y++)for(let x=0;x<45;x++){
 c.fillStyle='#'+data.palette[parseInt(data.frames[n][(y+11)*data.width+x+9],16)];c.fillRect(x,y,1,1)}}
function render(){
 const n=+el('slider').value,s=data.steps[n-1],view=el('view').value,post=view!=='before',final=view==='review';
 el('title').textContent='A'+n+' · '+s.command;el('index').textContent=n+' / 82';
 el('prev').disabled=n===1;el('next').disabled=n===82;
 for(let b of el('chapters').children)b.setAttribute('aria-current',+b.dataset.n===n);
 board('left',n-1);board('right',post?n:null);el('rightLabel').textContent=!post?'Hidden':n===82?'Last level 1 frame':'After';
 el('proof').replaceChildren();
 if(final&&s.note){const tag=document.createElement('small'),note=document.createElement('p');tag.textContent='Retrospective comparison';note.textContent=s.note;el('proof').append(tag,note)}
 el('text').replaceChildren();
 for(const [key,name] of Object.entries({why:'Why',check:'Check',observed:'Observed',question:'Question',answer:'Answer',revision:s.revision==='recorded'?'Recorded revision':s.revision==='proposed'?'Proposed revision':'Revision',usedAt:'Used at'})){
 const p=document.createElement('p'),label=document.createElement('b'),val=document.createElement('span');
 label.textContent=name;let text=s.row[key].text;
 const hidden=key==='usedAt'&&!final||!post&&(key==='observed'||s.phase!=='before'&&['question','answer','revision'].includes(key));
 if(key==='observed'&&final&&s.enriched){text=s.final;label.textContent+=' · enriched at A'+s.enriched}
 if(hidden||!text){val.className='missing';val.textContent=hidden?'Withheld':'No field'}else{val.textContent='Prewritten explanation · '+text}
 p.dataset.field=key;p.append(label,val);
 if(key==='usedAt'&&text&&!hidden){const target=text.match(/^A([0-9]+)/);if(target)p.append(btn('Open A'+target[1],+target[1]))}
 if(key==='why'&&n===54)p.append(btn('Evidence A53',53));
 el('text').append(p)}}
el('prev').onclick=()=>jump(+el('slider').value-1);el('next').onclick=()=>jump(+el('slider').value+1);
el('slider').oninput=el('view').onchange=render;
document.onkeydown=e=>{if(!['INPUT','SELECT'].includes(e.target.tagName)&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();jump(+el('slider').value+(e.key==='ArrowRight'?1:-1))}};
render();
</script></html>""".replace('DATA',data).replace('}} \n','}}\n')
out=p/'IV-07.html'
if '--write' in sys.argv:out.write_text(html)
assert out.read_text()==html
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for w in (390,1280):
        page=b.new_page(viewport={'width':w,'height':900})
        page.goto(out.as_uri())
        page.locator('[data-field=usedAt] button').click()
        assert page.locator('#slider').input_value()=='54'
        page.get_by_text('Evidence A53').click()
        assert page.locator('#slider').input_value()=='53'
        page.screenshot(path='/tmp/iv7-'+str(w)+'.png')
        page.evaluate("""()=>{for(let i=1;i<=82;i++) for(const v of ['before','after','review']){
          el('view').value=v;jump(i);
          if(document.documentElement.scrollWidth>innerWidth||el('text').children.length!==7)throw Error('layout '+i)
          for(const node of document.querySelectorAll('#text span:not(.missing)'))if(getComputedStyle(node).color!=='rgb(232, 149, 56)')throw Error('colour');
          const obs=document.querySelector('[data-field=observed] span').textContent;
          if(v==='before'&&obs!=='Withheld'||v==='after'&&!obs.endsWith(data.steps[i-1].row.observed.text)||v==='review'&&!obs.endsWith(data.steps[i-1].final))throw Error('time');
        }}""")
        print(w,246,'views OK')
        page.close()
    b.close()
