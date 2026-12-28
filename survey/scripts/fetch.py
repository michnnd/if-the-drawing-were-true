# auto-screen by metadata, download plausible files in search order (1 per 1.3 s), make numbered contact sheets
import json,re,os,sys,time,html,urllib.request,io
from PIL import Image,ImageDraw
Image.MAX_IMAGE_PIXELS=None
strip=lambda s:re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',s or ''))).strip()
def auto(t,i,lic):
    if i['mime'] not in('image/png','image/jpeg','image/svg+xml'): return 'format '+i['mime']
    if i['mime']!='image/svg+xml' and i['width']<400: return 'narrower than 400 px'
    if not re.match(r'(Public domain|CC0|CC BY(-SA)? |PD)',lic,re.I): return 'licence: '+(lic or 'none given')
    if re.search(r'calendar',t,re.I): return 'calendar, not an Earth-Moon diagram'
    if re.search(r'\bmap\b|visibility|eclipse chart',t,re.I): return 'map or chart'
def std(i):
    # small originals: ask for a standard thumbnail step (960 or 500 px) instead of the original, as Wikimedia requests
    u=i['thumburl'].split('?')[0]
    if '/thumb/' in u or i['width']<=500: return u
    w=960 if i['width']>960 else 500
    b=u.replace('/commons/','/commons/thumb/'); n=u.rsplit('/',1)[1]
    return f'{b}/{w}px-{n}'
ONLY=[]
def run(term,maxn):
    f='work/search_'+term.replace(' ','_')+'.json'
    P=sorted(json.load(open(f))['query']['pages'].values(),key=lambda p:p['index'])
    sf='work/screen_'+term.replace(' ','_')+'.json'; S=[];n=0
    for p in P:
        i=p['imageinfo'][0];m=i['extmetadata'];g=lambda x:strip(m.get(x,{}).get('value'))
        r=dict(term=term,rank=p['index'],title=p['title'],page_url=i['descriptionurl'],mime=i['mime'],ow=i['width'],author=g('Artist'),licence=g('LicenseShortName'),licence_url=g('LicenseUrl'),desc=g('ImageDescription')[:500],pageid=p['pageid'])
        r['auto']=auto(p['title'],i,r['licence'])
        if not r['auto'] and n<maxn and (not ONLY or p['index'] in ONLY or os.path.exists(f"raw/{p['pageid']}.png")):
            n+=1; r['file']=f"raw/{p['pageid']}.png"
            if not os.path.exists(r['file']):
                for a in range(2):
                    try:
                        b=urllib.request.urlopen(urllib.request.Request(std(i),headers={'User-Agent':'diagram-survey/1.0'}),timeout=40).read();break
                    except Exception as e: print(r['title'],str(e)[:40],flush=True);b=None;time.sleep(int(getattr(e,'headers',{}).get('Retry-After') or 20) if a<2 else 1)
                time.sleep(3)
                if not b: r['file']=None; S.append(r); continue
                im=Image.open(io.BytesIO(b)); im=im.convert('RGBA'); bg=Image.new('RGBA',im.size,'white'); bg.alpha_composite(im); im=bg.convert('RGB')
                if im.width>1000: im=im.resize((1000,round(im.height*1000/im.width)),Image.LANCZOS)
                im.save(r['file'])
        S.append(r)
    json.dump(S,open(sf,'w'),indent=1,ensure_ascii=False)
    L=[r for r in S if r.get('file')]
    C=5;W=300;H=250
    sh=Image.new('RGB',(C*W,((len(L)+C-1)//C)*H),'#888');d=ImageDraw.Draw(sh)
    for k,r in enumerate(L):
        im=Image.open(r['file']);im.thumbnail((W-6,H-24));x,y=k%C*W,k//C*H
        sh.paste(im,(x+3,y+20) if a<2 else 1);d.text((x+4,y+4),f"#{r['rank']} {r['title'][5:45]}",fill='white')
    sh.save('work/sheet_'+term.replace(' ','_')+'.png');print(term,len(L),flush=True)
# usage: fetch.py N term[=rank,rank,...] ...
for a in sys.argv[2:]:
    t,_,o=a.partition('='); ONLY=[int(x) for x in o.split(',')] if o else []
    run(t,int(sys.argv[1]))
