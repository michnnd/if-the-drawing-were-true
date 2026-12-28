import json,os,re,shutil,statistics as st
from PIL import Image,ImageDraw
A=json.load(open('work/accept.json'));F=json.load(open('work/fit.json'))
ORDER=["lunar phases diagram","lunar eclipse diagram","solar eclipse diagram","tides moon diagram","moon orbit diagram","earth moon system diagram","seasons earth sun diagram","earth orbit sun diagram","sun earth eclipse diagram"]
NOTE={("solar eclipse diagram",2):"in the picture: \"(Not in scale)\"",("tides moon diagram",1):"in the picture: \"Not to Scale\"",
("moon orbit diagram",6):"in the picture: sizes and angles to scale, distance not to scale",
("earth moon system diagram",2):"to scale (file title)",("earth moon system diagram",3):"to scale (file title and description)",
("earth moon system diagram",10):"claims true sizes and \"exact distance\" (description)",("earth moon system diagram",11):"\"not true to scale\" (description)",
("earth orbit sun diagram",4):"in the picture: \"Diagram not to scale\"",("sun earth eclipse diagram",2):"not to scale (file title)"}
PERSP={("lunar eclipse diagram",2),("seasons earth sun diagram",6),("seasons earth sun diagram",8),("orbit",0),("earth orbit sun diagram",3),("earth orbit sun diagram",4)}
DOUBT={("lunar phases diagram",24):"Moons drawn as an arc in the sky over the Earth; treated as an orbit",
("lunar phases diagram",26):"Earth is drawn nine times along its orbit; the leftmost Earth and its Moon were used",
("lunar eclipse diagram",2):"orbit seen from the side, distance as drawn",
("tides moon diagram",7):"Earth measured as the orange disc labelled Earth, without the pale ring around it; with the ring times_too_close would be about 24 percent higher",
("tides moon diagram",9):"Earth drawn as two concentric circles; the outer one was used. With the inner one times_too_close would be about a third lower. No author on the file page",
("solar eclipse diagram",9):"night half of the Earth is almost invisible; circle fitted to the day half",
("earth moon system diagram",2):"Moon drawn at minimum, mean and maximum distance on one line; the highlighted mean one was used",
("earth orbit sun diagram",22):"hand sketch with uneven outlines (radius good to about 10 percent); Sun not labelled, identified from the title",
("seasons earth sun diagram",6):"Sun measured as the inner disc, without the star-shaped rays"}
DUP={"lunar phases diagram":{2:1,25:1,29:26},"lunar eclipse diagram":{**{k:2 for k in(3,4,5,6,9,10,11,12,13,14,15,16,18,19,21,22,24,25,27,28)},31:20},"solar eclipse diagram":{5:2,10:2},"tides moon diagram":{4:1,5:1,6:1,8:1},"earth moon system diagram":{5:4,6:4,7:4},"seasons earth sun diagram":{3:1,7:2},"earth orbit sun diagram":{6:4,13:4,19:4,10:9,14:9,20:2}}
WHY={"lunar phases diagram":{16:"no Earth in the picture",22:"photograph of a pavement"},
"lunar eclipse diagram":{7:"shows the Earth's shadow, not the Earth",8:"shows the Earth's shadow, not the Earth",17:"shows the Earth's shadow, not the Earth",33:"no Moon disc, only its orbit",47:"data chart, no Earth",48:"data chart, no Earth"},
"solar eclipse diagram":{6:"no Earth in the picture (corona drawing)",7:"data chart"},
"tides moon diagram":{13:"second body is marked S, not identified as the Moon"},
"moon orbit diagram":{1:"Pluto, not Earth and Moon",2:"Varda, not Earth and Moon",3:"Pluto, not Earth and Moon"},
"earth moon system diagram":{1:"size table of many moons, not an Earth-Moon view",8:"size table of many moons, not an Earth-Moon view",9:"Wikimedia could not render the file (HTTP 500)"},
"seasons earth sun diagram":{2:"@",5:"@"},
"earth orbit sun diagram":{1:"no Sun in the picture",2:"no Sun in the picture",7:"narrower than 400 px",8:"@",9:"Sun cut off by the picture edge, no outline to fit",11:"@",12:"@",15:"no Sun in the picture",16:"Sun drawn as a dot under 2 px radius",17:"@",18:"same drawing as rank 17, black version",21:"no Sun disc"},
"sun earth eclipse diagram":{1:"already used under \"solar eclipse diagram\"",3:"Sun is only an arc at the picture edge, not a circle",6:"no Earth in the picture"}}
WHY["seasons earth sun diagram"].update({int(k):v for k,v in json.load(open('work/late.json')).get('s',{}).items()})
WHY["earth orbit sun diagram"].update({int(k):v for k,v in json.load(open('work/late.json')).get('o',{}).items()})
T={'moon':(60.3,.273),'sun':(23481,109.2)};out=[];log=[]
os.makedirs('images',exist_ok=True)
for t in ORDER:
    S={r['rank']:r for r in json.load(open('work/screen_'+t.replace(' ','_')+'.json'))};kind='sun' if t in ORDER[6:] else 'moon';last=max(A[t])
    for k in sorted(S):
        r=S[k]
        if k>last: break
        if k not in A[t]:
            y=r['auto'] or (f"same drawing as rank {DUP[t][k]} ({S[DUP[t][k]]['title'][5:]})" if k in DUP.get(t,{}) else WHY[t].get(k,'??'))
            log.append((t,k,r['title'][5:],r['page_url'],y));continue
        a,b=[dict(zip('xyr',[round(c[0]+.5,1),round(c[1]+.5,1),round(c[2],2)])) for c in F[t][str(k)]]
        w,h=Image.open(r['file']).size;D=((a['x']-b['x'])**2+(a['y']-b['y'])**2)**.5/a['r']
        fn=f"images/{kind}_{len([o for o in out if o['kind']==kind])+1:02d}.png";shutil.copy(r['file'],fn)
        lu=r['licence_url'] or ('https://creativecommons.org/publicdomain/mark/1.0/' if r['licence']=='Public domain' else '')
        out.append(dict(file=fn,title=r['title'][5:],page_url=r['page_url'],author=r['author'] or 'not stated on the file page',licence=r['licence'],licence_url=lu,kind=kind,w=w,h=h,a=a,b=b,scale_note=NOTE.get((t,k)),d_over_earth_radius=round(D,2),times_too_close=round(T[kind][0]/D,2),size_ratio=round(b['r']/a['r'],3),true_size_ratio=T[kind][1],perspective=(t,k) in PERSP,doubt=DOUBT.get((t,k)),search_term=t,search_rank=k))
json.dump(out,open('survey.json','w'),indent=1,ensure_ascii=False);json.dump(log,open('work/log.json','w'),ensure_ascii=False)
for kind in T:
    L=[o for o in out if o['kind']==kind];v=[o['times_too_close'] for o in L];z=[o['size_ratio'] for o in L]
    print(kind,len(L),'median',round(st.median(v),2),'min',min(v),'max',max(v),'| size med',round(st.median(z),3),min(z),max(z),'| notes',sum(bool(o['scale_note']) for o in L),'| persp-free median',round(st.median([o['times_too_close'] for o in L if not o['perspective']]),2))
    print([ (o['file'][-6:-4],o['times_too_close'],o['size_ratio']) for o in L])
    C=6;W=330;H=300;sh=Image.new('RGB',(C*W,-(-len(L)//C)*H),'#666')
    for i,o in enumerate(L):
        im=Image.open(o['file']).convert('RGB');s=min((W-8)/im.width,(H-26)/im.height);im=im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.LANCZOS);d=ImageDraw.Draw(im)
        for c,col in((o['a'],'#ff00ff'),(o['b'],'#00e000')): d.ellipse([(c['x']-c['r'])*s,(c['y']-c['r'])*s,(c['x']+c['r'])*s,(c['y']+c['r'])*s],outline=col,width=2)
        d.line((o['a']['x']*s,o['a']['y']*s,o['b']['x']*s,o['b']['y']*s),fill='#ff0000')
        x,y=i%C*W,i//C*H;sh.paste(im,(x+4,y+20));ImageDraw.Draw(sh).text((x+4,y+4),f"{o['file'][7:-4]}  x{o['times_too_close']}  {o['title'][:34]}",fill='white')
    sh.save(f'contact_{kind}.png')
print([l for l in log if '??' in l[4] or '@' in l[4]],len(log))
