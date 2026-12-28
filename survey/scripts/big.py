# big contact sheets with a 100 px grid for reading rough circle positions
import json,sys
from PIL import Image,ImageDraw
A=json.load(open('work/accept.json'))
for t in sys.argv[1:]:
    S={r['rank']:r for r in json.load(open('work/screen_'+t.replace(' ','_')+'.json'))}
    ims=[]
    for k in A[t]:
        im=Image.open(S[k]['file']).convert('RGB');s=1
        d=ImageDraw.Draw(im)
        for x in range(0,im.width,100): d.line((x,0,x,im.height),fill=(255,0,255));d.text((x+2,2),str(x),fill=(255,0,0))
        for y in range(0,im.height,100): d.line((0,y,im.width,y),fill=(255,0,255));d.text((2,y+2),str(y),fill=(255,0,0))
        im.thumbnail((760,760));ims.append((k,im))
    x=0;W=1560;rows=[];y=0;h=0
    pos=[]
    for k,im in ims:
        if x+im.width>W: x=0;y+=h+20;h=0
        pos.append((x,y));x+=im.width+20;h=max(h,im.height)
    sh=Image.new('RGB',(W,y+h),'#555')
    for (p,(k,im)) in zip(pos,ims): sh.paste(im,p);ImageDraw.Draw(sh).text((p[0]+40,p[1]+14),f'#{k} {S[k]["title"]} w{Image.open(S[k]["file"]).size}',fill=(0,200,0))
    sh.save('work/big_'+t.replace(' ','_')+'.png')
