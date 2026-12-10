"""Render retained public pixels only; no inferred marks or game state."""
import base64,json,struct,sys,zlib
from pathlib import Path
item=json.load(sys.stdin)
palette=item["palette"]
frames=item["frames"]
scale=6
height=max(len(frame) for frame in frames)
widths=[max(map(len,frame)) for frame in frames]
width=sum(widths)+len(frames)-1
def rgb(ink):
    value=palette[ink] if isinstance(ink,int) and 0<=ink<len(palette) else "#000000"
    value=value.lstrip("#")
    if len(value)==3: value="".join(c*2 for c in value)
    if len(value)!=6: raise ValueError("Unsupported palette color "+value)
    return bytes(int(value[i:i+2],16) for i in (0,2,4))
raw=bytearray()
for y in range(height):
    row=bytearray()
    for i,frame in enumerate(frames):
        if i: row.extend(bytes((255,255,255))*scale)
        for x in range(widths[i]):
            row.extend(rgb(frame[y][x] if y<len(frame) and x<len(frame[y]) else 0)*scale)
    for _ in range(scale): raw.extend(b"\0"+row)
def chunk(kind,data):
    return struct.pack("!I",len(data))+kind+data+struct.pack("!I",zlib.crc32(kind+data)&0xffffffff)
png=b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack("!2I5B",width*scale,height*scale,8,2,0,0,0))+chunk(b"IDAT",zlib.compress(bytes(raw)))+chunk(b"IEND",b"")
Path(sys.argv[1]).write_bytes(png)
print(base64.b64encode(png).decode("ascii"))
