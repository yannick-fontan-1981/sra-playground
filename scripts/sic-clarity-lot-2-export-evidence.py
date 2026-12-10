"""Reconstruct source-bound evidence from existing receipts. No game or text producer runs."""
import base64, gzip, hashlib, html, json, os, re, struct, sys, zlib
from pathlib import Path
key, input_arg, output_arg = sys.argv[1:]
request = json.loads(Path("docs/diagnostics/sic-clarity-lot-2/evidence-export-request.json").read_text())
spec = next(s for s in request["sources"] if s["key"] == key)
source, out = Path(input_arg), Path(output_arg)
out.mkdir(parents=True, exist_ok=True)
report = json.loads((source / "report.json").read_text())
assert report["sourceSha"] == spec["sourceSha"]
reviewed = json.loads((source / "review-rows.json").read_text())
by_key = {(r["game"], r["sequence"]): r for r in reviewed}
palette_names = {"black":(0,0,0),"white":(255,255,255),"red":(255,0,0),"green":(0,128,0),
 "blue":(0,0,255),"yellow":(255,255,0),"cyan":(0,255,255),"magenta":(255,0,255),
 "gray":(128,128,128),"grey":(128,128,128),"orange":(255,165,0),"purple":(128,0,128),
 "pink":(255,192,203),"brown":(165,42,42),"transparent":(0,0,0)}
def rgb(raw):
    assert isinstance(raw,str), ("Non-string palette color",raw)
    if raw.startswith("#"):
        s=raw[1:]
        if len(s) in (3,4): s="".join(c*2 for c in s)
        assert len(s) in (6,8), raw
        vals=tuple(int(s[i:i+2],16) for i in (0,2,4))
        if len(s)==8:
            a=int(s[6:8],16)/255; vals=tuple(round(v*a) for v in vals)
        return vals
    m=re.fullmatch(r"rgba?\(([\d., %]+)\)",raw)
    if m:
        v=[p.strip() for p in m.group(1).split(",")]
        colors=tuple(round(float(x[:-1])*2.55) if x.endswith("%") else round(float(x)) for x in v[:3])
        if len(v)==4: colors=tuple(round(x*float(v[3])) for x in colors)
        return colors
    assert raw.lower() in palette_names, ("Unknown color",raw)
    return palette_names[raw.lower()]
def chunk(kind,data):
    return struct.pack(">I",len(data))+kind+data+struct.pack(">I",zlib.crc32(kind+data)&0xffffffff)
def png(width,height,pixels):
    raw=b"".join(b"\0"+bytes(pixels[y*width*3:(y+1)*width*3]) for y in range(height))
    return b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",width,height,8,2,0,0,0))+chunk(b"IDAT",zlib.compress(raw,9))+chunk(b"IEND",b"")
def board_png(frame,palette):
    if not frame: return None
    h,w=len(frame),max(map(len,frame)); data=bytearray(w*h*3)
    colors=[rgb(x) for x in palette]
    for y,row in enumerate(frame):
        for x,value in enumerate(row):
            assert 0<=value<len(colors),(value,len(colors))
            i=(y*w+x)*3; data[i:i+3]=bytes(colors[value])
    return png(w,h,data)
def add_board(canvas,width,frame,palette,left,top,size=192):
    if not frame: return
    h,w=len(frame),max(map(len,frame)); assert max(w,h)<=size,(w,h)
    scale=max(1,size//max(w,h)); left+=(size-w*scale)//2;top+=(size-h*scale)//2
    colors=[bytes(rgb(x)) for x in palette]
    for y,row in enumerate(frame):
        for x,value in enumerate(row):
            color=colors[value]
            for dy in range(scale):
                p=((top+y*scale+dy)*width+left+x*scale)*3
                canvas[p:p+scale*3]=color*scale
font={
 "0":["111","101","101","101","111"],"1":["010","110","010","010","111"],
 "2":["111","001","111","100","111"],"3":["111","001","111","001","111"],
 "4":["101","101","111","001","001"],"5":["111","100","111","001","111"],
 "6":["111","100","111","101","111"],"7":["111","001","010","010","010"],
 "8":["111","101","111","101","111"],"9":["111","101","111","001","111"],
 "A":["010","101","111","101","101"],"L":["100","100","100","100","111"],
 "F":["111","100","110","100","100"],"B":["110","101","110","101","110"],
 "R":["110","101","110","101","101"],"P":["110","101","110","100","100"],
 "Q":["111","101","101","111","001"]," ":["000"]*5}
def label(canvas,width,text,x,y):
    for ch in text:
        for dy,row in enumerate(font[ch]):
            for dx,on in enumerate(row):
                if on=="1":
                    for sy in range(2):
                        p=((y+dy*2+sy)*width+x+dx*2)*3
                        canvas[p:p+6]=b"\xee\xee\xee"*2
        x+=8
def contact_sheet(game,rows,tag):
    width,height=800,24+len(rows)*220
    canvas=bytearray(b"\x15\x18\x22"*(width*height))
    for j,col in enumerate(["B","R","P","Q"]): label(canvas,width,col,j*200+8,5)
    details=[]
    for i,r in enumerate(rows):
        y=24+i*220; label(canvas,width,"A"+str(r["sequence"])+" L"+str(r["level"]),8,y)
        palette=r["publicBefore"]["palette"]; proof=(r.get("summary") or {}).get("proof") or {}
        frames=[r["publicBefore"]["frame"],r["publicAfter"]["frame"],proof.get("before"),proof.get("after")]
        for j,frame in enumerate(frames): add_board(canvas,width,frame,palette,j*200+4,y+18)
        details.append({"sequence":r["sequence"],"level":r["level"],"afterLevel":r["publicAfter"].get("level"),
            "proofLabel":proof.get("label"),"proofPresent":bool(proof.get("before") and proof.get("after")),
            "animationFrames":len(r["publicAfter"].get("frames") or [])})
    data=png(width,height,canvas); name=game+"-"+tag+".png";(out/name).write_bytes(data)
    print("SIC_LOT2_PNG "+json.dumps({"game":game,"sourceSha":spec["sourceSha"],"file":name,
        "columns":["B:publicBefore","R:publicAfter","P:proofBefore","Q:proofAfter"],"actions":details,
        "pngSha256":hashlib.sha256(data).hexdigest(),"pngBase64":base64.b64encode(data).decode()},separators=(",",":")),flush=True)
def animation_sheets(game,row):
    frames=row["publicAfter"].get("frames") or []
    if not frames: return
    palette=row["publicBefore"]["palette"]
    for start in range(0,len(frames),8):
        part=frames[start:start+8];width,height=800,((len(part)+3)//4)*220
        canvas=bytearray(b"\x15\x18\x22"*(width*height))
        for i,frame in enumerate(part):
            if isinstance(frame,dict): frame=frame.get("frame")
            x,y=(i%4)*200,(i//4)*220
            label(canvas,width,"A"+str(row["sequence"])+" F"+str(start+i),x+8,y+4)
            add_board(canvas,width,frame,palette,x+4,y+20)
        data=png(width,height,canvas); name=game+"-A"+str(row["sequence"])+"-animation-"+str(start)+".png";(out/name).write_bytes(data)
        print("SIC_LOT2_ANIMATION_PNG "+json.dumps({"game":game,"sourceSha":spec["sourceSha"],"sequence":row["sequence"],
            "level":row["level"],"file":name,"frameIndexes":list(range(start,start+len(part))),"totalFrames":len(frames),
            "pngSha256":hashlib.sha256(data).hexdigest(),"pngBase64":base64.b64encode(data).decode()},separators=(",",":")),flush=True)
def figure(frame,palette,title):
    data=board_png(frame,palette)
    if data is None: return "<figure><p>Image unavailable</p><figcaption>"+html.escape(title)+"</figcaption></figure>"
    return '<figure><img src="data:image/png;base64,'+base64.b64encode(data).decode()+'"><figcaption>'+html.escape(title)+'</figcaption></figure>'
gallery=None
if spec.get("rebuildGallery"):
    gallery=(out/"review.html").open("w")
    gallery.write('<!doctype html><html lang="en"><meta charset="utf-8"><title>SIC retained evidence recovery</title><style>body{font:16px system-ui;background:#111827;color:#eee;margin:2rem}a{color:#7dd3fc}.boards{display:flex;gap:1rem}img{width:256px;height:256px;object-fit:contain;image-rendering:pixelated}table{border-collapse:collapse;width:100%;table-layout:fixed}td,th{border:1px solid #475569;padding:1rem;vertical-align:top;white-space:pre-wrap}.legacy{color:#fbbf24}pre{white-space:pre-wrap;overflow-wrap:anywhere}section{margin:3rem 0}</style>')
    gallery.write("<h1>Recovered source-bound evidence</h1><p>Native source "+spec["sourceSha"]+". Run "+str(spec["runId"])+". Texts and frames are read from retained receipts; no game, renderer, or admission is rerun. B/public before, R/public return, P/Q retained proof. Observed alternatives are exclusive.</p><nav>")
    for r in reviewed: gallery.write('<a href="#'+r["game"]+'-'+str(r["sequence"])+'">'+r["game"]+' A'+str(r["sequence"])+'</a> ')
    gallery.write("</nav>")
counts={}
for game,sel in spec["games"].items():
    selected=[]; found=set(); count=0
    path=source/game/"native.jsonl.audit.jsonl.gz"
    with gzip.open(path,"rt") as lines:
        for line in lines:
            r=json.loads(line)
            if r.get("kind")!="action": continue
            count+=1; seq=r["sequence"];record=by_key[(game,seq)]
            for key2,part in [("beforeSha256","publicBefore"),("afterSha256","publicAfter")]:
                encoded=json.dumps(r[part]["frame"],separators=(",",":"),ensure_ascii=False).encode()
                assert hashlib.sha256(encoded).hexdigest()==record["proof"][key2]
            if seq in sel["actions"]:
                selected.append(r); found.add(seq)
                if len(selected)==4:contact_sheet(game,selected,"A"+str(selected[0]["sequence"])+"-"+str(selected[-1]["sequence"]));selected=[]
            if seq in sel.get("animations",[]): animation_sheets(game,r)
            if gallery:
                palette=r["publicBefore"]["palette"];proof=(r.get("summary") or {}).get("proof") or {}
                gallery.write('<section id="'+game+'-'+str(seq)+'"><h2>'+game+' L'+str(r["level"])+' A'+str(seq)+'</h2><div class="boards">'+figure(r["publicBefore"]["frame"],palette,"Before")+figure(r["publicAfter"]["frame"],palette,"Public return; level "+str(r["publicAfter"].get("level")))+"</div>")
                gallery.write('<h3>'+html.escape(proof.get("label") or "Retained proof")+'</h3><div class="boards">'+figure(proof.get("before"),palette,"Proof before")+figure(proof.get("after"),palette,"Proof after or completion animation")+"</div><table><tr><th>Field</th><th>Prewritten explanation</th><th>Composed candidates</th></tr>")
                for field in ["why","check","observed"]:
                    value=record["composed"][field]
                    if isinstance(value,list):value="\n\n".join("Alternative "+str(i+1)+": "+v for i,v in enumerate(value))
                    gallery.write("<tr><th>"+field+'</th><td class="legacy">'+html.escape(record["inherited"][field] or "")+"</td><td>"+html.escape(value or "")+"</td></tr>")
                gallery.write("</table><details><summary>Source facts and references</summary><pre>"+html.escape(json.dumps(record,ensure_ascii=False,indent=2))+"</pre></details></section>")
    if selected:contact_sheet(game,selected,"A"+str(selected[0]["sequence"])+"-"+str(selected[-1]["sequence"]))
    assert found==set(sel["actions"]),(game,found,set(sel["actions"]))
    assert count==sum(r["game"]==game for r in reviewed)
    counts[game]=count
if gallery:gallery.write("</html>");gallery.close()
files=[]
for p in sorted(out.rglob("*")):
    if p.is_file():files.append({"path":str(p.relative_to(out)),"bytes":p.stat().st_size,"sha256":hashlib.sha256(p.read_bytes()).hexdigest()})
manifest={"schema":"sic.clarity-lot-2-evidence-recovery.v1","source":spec,"exporterSha":os.environ.get("GITHUB_SHA"),
    "nativeReplayPerformed":False,"originalWordingRecomposed":False,"admissionsChanged":False,"validatedActionFrames":counts,"files":files}
(out/"export-manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")
print("SIC_LOT2_EVIDENCE_EXPORT "+json.dumps({k:v for k,v in manifest.items() if k!="files"},separators=(",",":")),flush=True)
