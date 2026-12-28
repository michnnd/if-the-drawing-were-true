import json,os
from PIL import Image,ImageDraw
D={o['file'][7:-4]:o for o in json.load(open('survey.json'))};out=[];tiles=[]
for k in ('moon_21','moon_17','moon_24','moon_07','sun_05','sun_03'):
    o=json.loads(json.dumps(D[k]));im=Image.open(o['file']).convert('RGB');s=min(1,900/im.width);im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    fn=f'gallery/{k}.jpg'
    for q in range(88,30,-4):
        im.save(fn,quality=q,optimize=True,progressive=True)
        if os.path.getsize(fn)<=130000: break
    sx=im.width/o['w']
    for c in 'ab':
        for j in 'xyr': o[c][j]=round(o[c][j]*sx,2)
    o['source_file']=o['file'];o.update(file=fn,w=im.width,h=im.height);out.append(o)
    print(k,im.size,os.path.getsize(fn),'q',q,o['times_too_close'],o['licence'],o['author'][:50],o['page_url'])
    t=Image.open(fn);d=ImageDraw.Draw(t)
    for c in 'ab': x,y,r=(o[c][j] for j in 'xyr');d.ellipse((x-r,y-r,x+r,y+r),outline='#f0f',width=3)
    t.thumbnail((500,500));tiles.append(t)
json.dump(out,open('gallery.json','w'),indent=1,ensure_ascii=False)
sh=Image.new('RGB',(1530,1030),'#666');[sh.paste(t,(i%3*510,i//3*515)) for i,t in enumerate(tiles)];sh.save('contact_gallery.png')
