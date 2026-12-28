import os,urllib.error,json,time,urllib.request,urllib.parse,re,html
T=[("moon","lunar phases diagram"),("moon","lunar eclipse diagram"),("moon","solar eclipse diagram"),("moon","tides moon diagram"),("moon","moon orbit diagram"),("moon","earth moon system diagram"),("sun","seasons earth sun diagram"),("sun","earth orbit sun diagram"),("sun","sun earth eclipse diagram")]
def strip(s): return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',s or ''))).strip()
out=[]
for k,t in T:
    q=dict(action='query',format='json',generator='search',gsrsearch=t+' filetype:bitmap|drawing',gsrnamespace=6,gsrlimit=50,prop='imageinfo',iiprop='url|size|mime|extmetadata',iiurlwidth=1000,iiextmetadatafilter='LicenseShortName|LicenseUrl|Artist|ImageDescription|License|UsageTerms|Credit')
    r=urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(q),headers={'User-Agent':'diagram-survey/1.0'})
    cf='work/search_'+t.replace(' ','_')+'.json'
    if os.path.exists(cf): d=json.load(open(cf))
    else:
        for a in range(25):
            w=8
            try: d=json.load(urllib.request.urlopen(r,timeout=30))
            except urllib.error.HTTPError as e: d={}; w=int(e.headers.get('Retry-After') or 20); print(e.code,w,flush=True)
            time.sleep(4)
            if 'query' in d: break
            print('busy',t,a,flush=True); time.sleep(w)
        if 'query' not in d: print('GAVE UP',t,flush=True); continue
        json.dump(d,open(cf,'w'))
    P=sorted(d['query']['pages'].values(),key=lambda p:p['index'])
    n=0
    for p in P:
        if 'imageinfo' not in p: continue
        i=p['imageinfo'][0];m=i.get('extmetadata',{});g=lambda x:strip(m.get(x,{}).get('value'))
        n+=1
        out.append(dict(kind=k,term=t,rank=p['index'],title=p['title'],page_url=i['descriptionurl'],mime=i['mime'],ow=i['width'],oh=i['height'],thumb=i.get('thumburl'),orig=i['url'],author=g('Artist'),licence=g('LicenseShortName'),licence_url=g('LicenseUrl'),desc=g('ImageDescription')[:600],credit=g('Credit')[:200]))
    print(k,t,n)
json.dump(out,open('work/candidates.json','w'),indent=1,ensure_ascii=False)
