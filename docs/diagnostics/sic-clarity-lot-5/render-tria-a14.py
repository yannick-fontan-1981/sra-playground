"""Render public pixel matrices. Python 3, Pillow 13.0.0, DejaVu Sans.
python3 render-tria-a14.py artifact-16372366772.zip [output.png]
"""
from pathlib import Path
import hashlib, json, sys, zipfile
from PIL import Image, ImageDraw, ImageFont

if not __debug__:
    raise RuntimeError("Checks must be enabled")
path = Path(sys.argv[1])
dest = Path(sys.argv[2] if len(sys.argv)>2 else 'tria-a14.png')
proof = json.loads(Path(__file__).with_name('tria-a14.json').read_text())
sha = lambda b: hashlib.sha256(b).hexdigest()
assert sha(path.read_bytes()) == proof['archiveSha256']
boards = []
with zipfile.ZipFile(path) as z:
    for n, command in [(12,3), (13,4), (14,4)]:
        loc = proof['locators'][f'{n}-executed']
        with z.open(loc['file']) as stream:
            stream.seek(loc['offset'])
            raw = stream.read(loc['bytes'])
        assert sha(raw) == loc['sha256']
        row = json.loads(raw)
        assert row['sourceSha'] == proof['sourceSha'] and row['code'] == 'TRIA'
        assert (row['level'], row['sequence'], row['command']['id']) == (1,n,command)
        if not boards:
            palette = row['before']['palette']
            boards.append(row['before']['frame'])
        assert row['before']['frame'] == boards[-1]
        assert palette == row['before']['palette'] == row['after']['palette']
        boards.append(row['after']['frame'])
assert boards[0] == boards[2] and boards[3] != boards[2]
assert (palette[9],palette[0]) == ('#1E93FF','#FFFFFF')

out = Image.new('RGB',(1480,968),'#101722')
pen = ImageDraw.Draw(out)
white, muted, gold, blue = '#F0F6FF', '#B6C6D8', '#F5CC78', '#7BCDFF'
def label(x,y,s,size=20,color=white,bold=False,center=False):
    font = ImageFont.truetype('DejaVuSans' + ('-Bold' if bold else '') + '.ttf',size)
    pen.text((x,y),s,font=font,fill=color,anchor='mt' if center else 'lt')

label(40,30,'TRIA    /    LEVEL 1    /    A12–A14',18,blue,True)
label(40,65,'Where did Right take the blue mark?',38,white,True)
label(40,125,'Follow the white center on row 24. Left sets up the first trial. After the board returns to its starting state, SIC tries Right alone.',20,muted)
for i,(board,title,desc,col,low) in enumerate(zip(boards,
        ['Before A12','A12   Left','A13   Right after Left','A14   Right alone'],
        ['Starting board','Preparation','Starting board restored','Second trial'],[29,26,29,32],[8,4,8,12])):
    x = 40 + 360*i
    label(x,183,title,23,gold if i>=2 else white,True)
    label(x,218,desc,18,muted)
    def raster(x0,y0,w,h,scale,top):
        im = Image.new('RGB',(w,h))
        im.putdata([tuple(bytes.fromhex(palette[ink][1:])) for line in board[y0:y0+h] for ink in line[x0:x0+w]])
        out.paste(im.resize((w*scale,h*scale), Image.Resampling.NEAREST),(x+(320-w*scale)//2,top))
    raster(0,0,64,64,5,251)
    for row,center,origin,y in [(24,col,21,636),(58,low,0,807)]:
        assert [line[center-2:center+1] for line in board[row-2:row+1]] == [[9]*3,[9,0,9],[9]*3]
        label(x,y-42,f'Row {row}    ·    column {center}',19,blue if row==24 else muted,True)
        raster(origin,row-3,15,5,20,y)
        tip = x+20*(center-origin)
        pen.polygon([(tip-6,y-15),(tip+6,y-15),(tip,y-5)],fill=gold)
pen.line([(40,759),(1440,759)],fill='#32465D',width=1)
label(40,930,'Row 24     Both Right moves covered three columns. Their starting positions differed.',19,white,True)
label(1215,933,'Source  '+proof['sourceSha'][:8],17,muted)
out.save(dest)
print(dest, sha(dest.read_bytes()))
