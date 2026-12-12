"""Reproduce the completed lab trajectory in the ordinary local manual interface."""
import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
from socket import socket
from subprocess import Popen
from time import sleep
from urllib.request import urlopen
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
PALETTE = 'ffffff cccccc 999999 777777 333333 000000 e03bca f5a9c8 ef4141 2765d3 43d9eb ffe14a f59e29 8b5a2b 50b848 9e6bdb'.split()

# The display layer paints each animation image and then the settled board.
# Read back the public canvas after each paint, forwarding all parameters intact.
MONITOR = """palette => {
  const proto = CanvasRenderingContext2D.prototype, paint = proto.putImageData;
  const decode = c => {
    const {width:w,height:h}=c.canvas;
    const rgba=c.getImageData(0,0,w,h).data;
    let line='';
    for(let k=0;k<rgba.length;k+=4){
      const id=palette.indexOf((rgba[k]<<16)+(rgba[k+1]<<8)+rgba[k+2]);
      if(id<0 || rgba[k+3]!==255)throw new Error('Unknown displayed colour');
      line+=id.toString(16);
    }
    return line;
  };
  const screenshots=[];
  proto.putImageData=function(...args){
    const ret=Reflect.apply(paint,this,args);
    if(this.canvas.id==='game-canvas') screenshots.push(decode(this));
    return ret;
  };
  window.manualReadback=()=>{
    const canvas=document.querySelector('#game-canvas');
    const status={level:Number(document.querySelector('#level-select').value),
                  message:document.querySelector('#game-feedback').textContent,
                  overlayVisible:!document.querySelector('#win-overlay').hidden,
                  label:document.querySelector('#win-title').textContent,
                  next:document.querySelector('#win-continue-label').textContent,
                  lost:!document.querySelector('#native-defeat').hidden};
    return {status,width:canvas.width,height:canvas.height,paints:screenshots.splice(0),final:decode(canvas.getContext('2d'))};
  };
}"""


def digest(value):
    return sha256(json.dumps(value,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()


def capture(page):
    page.locator('#game-canvas[aria-busy="false"]').wait_for()
    observation = page.evaluate('window.manualReadback()')
    w,h = observation['width'],observation['height']
    def grid(pixels):
        assert len(pixels)==w*h
        return [[int(i,16) for i in pixels[k:k+w]] for k in range(0,len(pixels),w)]
    return observation['status'], grid(observation['final']), [grid(p) for p in observation['paints']]


def actors(grid):
    def tile(x,y):
        u,v=2+3*x,2+3*y
        return [c for r in grid[v:v+3] for c in r[u:u+3]]
    def find(ink):
        return [[x,y] for x in range(20) for y in range(20) if tile(x,y).count(ink)>=4]
    motif=[[x,y] for y in range(20) for x in range(20)
           if [tile(x,y)[i] for i in (1,3,4,5,7)]==[13,13,5,13,13]]
    return dict(first=find(8),second=find(15),motif=motif,origin=tile(6,14),destination=tile(6,12),
                control=tile(9,6),passage=tile(9,9))


def run(browser,url,commands,tickets):
    errors=[]
    page=browser.new_page(viewport=dict(width=1440,height=1080),reduced_motion='reduce')
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url+'/?game=SS11#playground')
    board=page.locator('#game-canvas')
    page.locator('#game-canvas[aria-busy="false"]').wait_for()
    page.locator('#manual-tab').click()
    assert 'SS11' in page.title()
    assert page.locator('#manual-tab').get_attribute('aria-selected')=='true'
    page.evaluate(MONITOR,[int(h,16) for h in PALETTE])
    start,frame,_=capture(page)
    assert start['level']==1 and not start['overlayVisible']
    snapshots, transitions, states, counts = {}, [], [], []
    initial = previous = digest(frame)
    for n,(cmd,r) in enumerate(zip(commands,tickets,strict=True),1):
        assert n==r['n'] and r['before'].endswith(previous[:16])
        if cmd['id']==6:
            board.scroll_into_view_if_needed()
            box=board.bounding_box()
            xy=[box[a]+(cmd['data'][a]+.5)*box[d]/size for a,d,size in
                (('x','width',len(frame[0])),('y','height',len(frame)))]
            page.mouse.click(*xy)
        else:
            assert cmd['id'] in range(1,6)
            page.locator(f'#manual-panel [data-action="{cmd["id"]}"]').click()
        status,frame,painted=capture(page)
        assert painted and painted[-1]==frame, (n,status,len(painted))
        assert not status['lost'] and r['after'].endswith(digest(frame)[:16]),(n,status,digest(frame),r['after'])
        credit=status['level']>start['level']
        assert credit==r['credit'],(n,status,r['credit'])
        public_state='LEVEL_COMPLETE' if status['overlayVisible'] else 'NOT_FINISHED'
        key=digest([previous,cmd,frame,painted[:-1],public_state,int(credit)])
        assert key==r['transition'],(n,status,len(painted),key,r['transition'])
        counts.append(len(painted)-1)
        transitions.append(key)
        previous=digest(frame)
        states.append(previous)
        if n in (13,14,16,52,53,54,58,59,60,62,63,64,67,69,70,71,72,77,78,79,80,81,82):
            snapshots[n]=actors(frame)
    assert status['level']==2 and not errors
    assert 'Salle terminée' in status['message']
    assert page.locator('#level-select').input_value()=='2'
    assert snapshots[53]['second']==[[6,12]] and snapshots[54]['second']==[[7,12]]
    assert snapshots[52]['destination']==snapshots[53]['origin']==snapshots[54]['origin']
    assert snapshots[70]['first']==[[9,13]] and snapshots[70]['second']==[[9,6]]
    assert all(snapshots[i]['motif']==[[9,6]] for i in range(78,82))
    assert all(snapshots[i]['passage']==snapshots[13]['passage'] for i in (62,70,77,78,79,80,81))
    occupied=actors(painted[-3])
    assert occupied['first']==[[5,14]] and occupied['second']==[[13,14]] and occupied['motif']==[[9,6]]
    return dict(browser=browser.version,title=page.title(),mode='Manual',reducedMotion=True,
                commands=len(commands),clicks=sum(c['id']==6 for c in commands),
                issueDigest=digest(commands),initial=initial,settled=digest(states),
                frames=sum(counts),returnDigest=digest(transitions),final=states[-1],
                officialBoundary=n,manualUI=status,errors=errors,snapshots=snapshots,terminalFrames=[actors(t) for t in painted[:-1]])


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--write',action='store_true')
    args=parser.parse_args()
    data=json.loads((HERE/'commands.json').read_text())
    assert [r['n'] for r in data['ts'] if r['credit']]==[len(data['commands'])]
    with socket() as local:
        local.bind(('127.0.0.1',0))
        port=local.getsockname()[1]
    server=Popen([ROOT/'node_modules/.bin/vite','--host','127.0.0.1','--port',str(port),'--strictPort'],cwd=ROOT)
    try:
        url=f'http://127.0.0.1:{port}'
        for i in range(80):
            try:
                with urlopen(url) as r:
                    assert r.status==200
                break
            except OSError:
                if server.poll() is not None or i==79:
                    raise
                sleep(.12)
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
            result=run(browser,url,data['commands'],data['ts'])
            browser.close()
    finally:
        server.terminate()
        server.wait(timeout=10)
    out=HERE/'manual.json'
    if args.write:
        with out.open('x') as f:
            json.dump(result,f,indent=1,ensure_ascii=False)
            f.write('\n')
    else:
        expected=json.loads(out.read_text())
        assert {**json.loads(json.dumps(result)),'browser':expected['browser']}==expected
    print({k:v for k,v in result.items() if k not in ('snapshots','terminalFrames')})
