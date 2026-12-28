# refine rough circles: strongest radial colour edge along 120 rays, RANSAC circle fit; writes work/fit.json and overlay sheets
import json,sys,numpy as np
from PIL import Image,ImageDraw
R=json.load(open('work/rough.json')); 
try: FIX=json.load(open('work/manual.json'))
except FileNotFoundError: FIX={}
def circ(p):
    A=np.c_[2*p,np.ones(len(p))];s=np.linalg.lstsq(A,(p**2).sum(1),rcond=None)[0];return s[0],s[1],np.sqrt(max(s[2]+s[0]**2+s[1]**2,0))
def refine(a,x,y,r,lo=.72,hi=1.32,seed=0):
    rng=np.random.default_rng(seed);H,W=a.shape[:2];pts=[]
    m=max(3,.0*r);rad=np.arange(max(1,min(r*lo,r-m)),max(r*hi,r+m),.25)
    for t in np.arange(0,2*np.pi,np.pi/90):
        px=x+rad*np.cos(t);py=y+rad*np.sin(t);ok=(px>=0)&(py>=0)&(px<W-1)&(py<H-1)
        if ok.sum()<8: continue
        px,py=px[ok],py[ok];i=px.astype(int);j=py.astype(int);u=(px-i)[:,None];v=(py-j)[:,None]
        s=(a[j,i]*(1-u)+a[j,i+1]*u)*(1-v)+(a[j+1,i]*(1-u)+a[j+1,i+1]*u)*v
        g=np.abs(s[6:]-s[:-6]).sum(1); rr=rad[ok][3:-3]
        # keep up to 3 local peaks, outermost edges matter most
        for _ in range(3):
            k=g.argmax()
            if g[k]<18: break
            pts.append((x+rr[k]*np.cos(t),y+rr[k]*np.sin(t),t));g[max(0,k-8):k+9]=0
    P=np.array(pts)
    if len(P)<12: return x,y,r,0
    Q=P[:,:2];tol=max(.7,.018*r);best=(0,None)
    for _ in range(1500):
        c=circ(Q[rng.choice(len(Q),3,False)])
        if not(np.isfinite(c[2]) and r*lo<c[2]<r*hi and np.hypot(c[0]-x,c[1]-y)<.3*r+2): continue
        I=abs(np.hypot(Q[:,0]-c[0],Q[:,1]-c[1])-c[2])<tol; n=len(set(P[I,2]))*(1+.12*c[2]/r)
        if n>best[0]: best=(n,I)
    if best[1] is None: return x,y,r,0
    c=circ(Q[best[1]]);return *c,len(set(P[best[1],2]))/180
if __name__=='__main__':
    T=sys.argv[1:] or list(R)
    try: F=json.load(open('work/fit.json'))
    except FileNotFoundError: F={}
    for t in T:
        S={r['rank']:r for r in json.load(open('work/screen_'+t.replace(' ','_')+'.json'))};tiles=[]
        F[t]={}
        for k,v in R[t].items():
            im=Image.open(S[int(k)]['file']).convert('RGB');a=np.asarray(im,float);o=[]
            for n in (0,1):
                f=FIX.get(t,{}).get(k,{}).get('ab'[n])
                c=(*f,1) if f else refine(a,*v[3*n:3*n+3])
                o.append([round(float(z),2) for z in c])
            F[t][k]=o;print(t,k,v,o)
            for n in (0,1):
                x,y,r,_=o[n];q=r*1.5+4;z=380/(2*q)
                cr=im.transform((380,380),Image.AFFINE,(1/z,0,x-q,0,1/z,y-q),Image.BICUBIC);d=ImageDraw.Draw(cr)
                d.ellipse((190-r*z,190-r*z,190+r*z,190+r*z),outline=(255,0,255),width=2);d.text((4,4),f'{k}{"ab"[n]} r{r:.1f}',fill=(255,0,0));tiles.append(cr)
        C=4;sh=Image.new('RGB',(C*384,-(-len(tiles)//C)*384));[sh.paste(x,(i%C*384,i//C*384)) for i,x in enumerate(tiles)];sh.save('work/fit_'+t.replace(' ','_')+'.png')
    json.dump(F,open('work/fit.json','w'))
