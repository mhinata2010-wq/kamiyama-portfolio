"""Original tileable PBR textures. Needs numpy and Pillow; outputs are committed.
Each set is <name>_c (sRGB albedo), <name>_n (tangent normal, +Y up), <name>_r (roughness).
The real tile size of every set is declared in js/arch/materials.mjs."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
out=Path(__file__).resolve().parent.parent/'images/textures'
out.mkdir(exist_ok=True)
N=1024
rng=np.random.default_rng(20)
yy,xx=np.mgrid[0:N,0:N]/N
def noise(fx,fy=None,power=1.0,lo=0):
    """Periodic band-limited noise, zero mean and unit deviation; fx,fy are cut-off cycles/tile."""
    fy=fy or fx
    s=np.fft.fft2(rng.standard_normal((N,N)))
    u=np.fft.fftfreq(N,1/N)[None,:];v=np.fft.fftfreq(N,1/N)[:,None]
    r=np.sqrt((u/fx)**2+(v/fy)**2)
    a=np.exp(-r**2)*np.maximum(r,1/max(fx,fy))**(-power)
    if lo:a*=(np.hypot(u,v)>lo)
    a[0,0]=0
    n=np.fft.ifft2(s*a).real
    return n/n.std()
def blur(a,r):
    u=np.fft.fftfreq(N)[None,:];v=np.fft.fftfreq(N)[:,None]
    return np.fft.ifft2(np.fft.fft2(a)*np.exp(-2*(np.pi*r)**2*(u*u+v*v))).real
def mix(a,b,t):return a+(b-a)*np.clip(t,0,1)[...,None]
def rgb(h):return np.array([int(h[i:i+2],16)/255 for i in (1,3,5)])
def tone(base,d):return np.clip(rgb(base)[None,None]*(1+d[...,None]),0,1)
def save(name,color,height,rough,strength,size=N,nsize=None,q=84):
    def put(a,suffix,s,quality):
        im=Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8'))
        if s!=N:im=im.resize((s,s),Image.LANCZOS)
        im.save(out/f'{name}_{suffix}.webp',quality=quality,method=6)
    if color is not None:put(color,'c',size,q)
    dx=(np.roll(height,1,1)-np.roll(height,-1,1))*strength
    dy=(np.roll(height,-1,0)-np.roll(height,1,0))*strength
    n=np.stack([dx,dy,np.ones_like(dx)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
    put(n*.5+.5,'n',nsize or size,88)
    put(np.repeat(np.clip(rough,0,1)[...,None],3,2),'r',512,80)

def concrete(boards=False):
    cloud=noise(5,power=1.3);mid=noise(40);fine=noise(300,power=.2)
    pores=np.clip(noise(130,power=.1)-2.35,0,1)
    d=.026*cloud+.018*mid+.02*fine-.45*pores
    h=.10*mid+.10*fine-2.6*blur(pores,1)
    r=.74+.05*cloud+.03*fine
    if boards:
        k=16;b=(yy*k).astype(int)%k;off=rng.random(k)
        grain=noise(7,230,power=.3)
        edge=np.minimum((yy*k)%1,1-(yy*k)%1)
        line=np.exp(-(edge/.035)**2)
        d+=(off[b]-.5)*.10+.035*grain-.22*line
        h+=(off[b]-.5)*1.4+.36*grain-1.8*line
        save('board',tone('#a3a09a',d),h,r+.06,.9)
    else:save('concrete',tone('#a9a7a2',d),h,r,.55)
concrete();concrete(True)

def grainfield(k=None):
    """Fibre runs along u."""
    warp=noise(3,8,power=1.2)*.006
    v=yy+warp
    return noise(5,260,power=.15),noise(3,42,power=.5),noise(18,420,power=.1),v
g1,g2,g3,_=grainfield()
d=.05*g1+.085*g2+.03*g3
save('oak',mix(tone('#c6b293',d),tone('#97805f',d),np.clip(.18+.2*g2,0,.6)),.25*g1+.12*g3,.56-.05*g2+.03*g1,.45)
# cedar boards: eight boards per tile, each with its own sample of the grain
k=10;b=(yy*k).astype(int)%k;f=(yy*k)%1
g1,g2,g3,_=grainfield()
roll=rng.integers(0,N,k)
idx=(np.arange(N)[None,:]+roll[b])%N
G1=np.take_along_axis(g1,idx,1);G2=np.take_along_axis(g2,idx,1);G3=np.take_along_axis(g3,idx,1)
edge=np.minimum(f,1-f);line=np.exp(-(edge/.03)**4)
off=rng.random(k)[b]-.5
d=.05*G1+.10*G2+.02*G3+.26*off-.68*line
save('cedar',mix(tone('#bfa383',d),tone('#967a5f',d),.3+.25*G2+off*.5),.22*G1+.1*G3-7*line,.58+.04*G1+.2*line,.5)
# bamboo culm skin: fibre along v, waxy, sparse flecks
f1=noise(190,5,power=.15);f2=noise(22,3,power=.6);fl=np.clip(noise(70,26,power=.1)-2.1,0,1)
d=.055*f1+.08*f2-.38*fl
save('bamboo',tone('#e9dfc6',d),.16*f1-.4*fl,.44+.05*f2+.22*fl,.35,size=512)

def slabs(nx,ny,offset,joint):
    r=(yy*ny).astype(int)%ny
    x=(xx+r*offset/nx)%1
    c=(x*nx).astype(int)%nx
    fx=(x*nx)%1;fy=(yy*ny)%1
    ex=np.minimum(fx,1-fx)/nx;ey=np.minimum(fy,1-fy)/ny
    e=np.minimum(ex,ey)
    return r*nx+c,np.clip(1-e/joint,0,1)**.5*(e<joint)
def paving(name,base,nx,ny,offset,joint,var,jdark,rough,tex):
    i,j=slabs(nx,ny,offset,joint)
    v=rng.random(nx*ny)[i]-.5
    c=noise(6,power=1.2);m=noise(60);fn=noise(340,power=.1)
    d=var*v+.05*c+.035*m+tex*fn-jdark*j
    save(name,tone(base,d),.22*m+.3*fn-9*blur(j,.8)+v*.8,rough+.05*c+.03*fn+.12*j,.45)
paving('paving','#b3ada2',2,4,.5,.0022,.13,.55,.80,.05)
paving('slate','#4d4c4a',2,2,.5,.0018,.22,.5,.50,.07)

# lawn
g=noise(200,power=.15);t=noise(60,power=.3);p=noise(7,power=1);bl=noise(420,130,power=.05)
d=.20*g+.13*t+.12*bl
save('grass',mix(tone('#566238',d),tone('#7c7a4c',d),.28+.22*p+.16*t),g*.9+bl*.7+t*.5,.93+.03*t,.55)
# gravel: Voronoi pebbles
cells=46;pts=(np.stack(np.meshgrid(range(cells),range(cells),indexing='ij'),-1)+rng.random((cells,cells,2)))/cells
cy=(yy*cells).astype(int);cx=(xx*cells).astype(int)
best=np.full((N,N),9.);second=best.copy();ids=np.zeros((N,N),int)
for a in (-1,0,1):
    for c in (-1,0,1):
        q,w=(cy+a)%cells,(cx+c)%cells
        P=pts[q,w];Dy=np.abs(P[...,0]-yy);Dx=np.abs(P[...,1]-xx)
        Dy=np.minimum(Dy,1-Dy);Dx=np.minimum(Dx,1-Dx);D=np.hypot(Dx,Dy)*cells
        near=D<best;second=np.where(near,best,np.minimum(second,D));ids=np.where(near,q*cells+w,ids);best=np.where(near,D,best)
gap=np.clip((second-best)*2.4,0,1)
v=rng.random(cells*cells)[ids]-.5;fn=noise(300,power=.1)
save('gravel',tone('#a39c90',.42*v+.05*fn-.72*(1-gap)**2),np.sqrt(gap)*5+fn*.2,.86+.05*fn,.55)
# brushed metal and mineral render only need relief and roughness
b1=noise(3,330,power=.05)
save('brushed',None,b1*.3,.5+.07*b1,.16,nsize=512)
m=noise(90,power=.2);fn=noise(330,power=.05)
save('plaster',None,.35*m+.25*fn,.5+.03*m,.35,nsize=512)
# bark
b1=noise(50,8,power=.4);b2=noise(150,30,power=.1)
save('bark',tone('#6a5c4e',.24*b1+.10*b2),b1*1.6+b2*.5,.92+.02*b1,.8,size=512)
# forest canopy seen from above, for the distant hills
c=noise(26,power=.3);f=noise(150,power=.1)
save('canopy',tone('#44552f',.26*c+.16*f),c*3+f,.95+.01*c,.9,size=512)

def leaves(name,count,lw,ll,shape,seed):
    r=np.random.default_rng(seed);S=1024
    im=Image.new('RGBA',(S,S),(74,92,46,0))
    d=ImageDraw.Draw(im)
    for i in range(7):
        a=r.uniform(0,2*np.pi);d.line([S/2,S/2,S/2+np.cos(a)*S*.36,S/2+np.sin(a)*S*.36],fill=(84,70,50,255),width=6)
    for i in range(count):
        rad=np.sqrt(r.random())*.42*S;a=r.uniform(0,2*np.pi)
        cx,cy=S/2+np.cos(a)*rad,S/2+np.sin(a)*rad
        t=a+r.normal(0,.8);L=ll*r.uniform(.7,1.15);W=lw*r.uniform(.75,1.15)
        pts=[]
        for q in np.linspace(0,1,9):pts.append((q,np.sin(np.pi*q**shape)))
        poly=[(q-.5,w) for q,w in pts]+[(q-.5,-w) for q,w in pts[::-1]]
        ca,sa=np.cos(t),np.sin(t)
        P=[(cx+x*L*ca-y*W*sa,cy+x*L*sa+y*W*ca) for x,y in poly]
        g=r.normal(0,1);light=.62+.5*i/count
        col=np.array([88+12*g,112+8*g,46+5*g])*light
        d.polygon(P,fill=tuple(int(x) for x in np.clip(col,0,255))+(255,))
        d.line([P[0],P[8]],fill=tuple(int(x) for x in np.clip(col*1.22,0,255))+(255,),width=2)
    a=np.array(im).astype(float)
    # bleed leaf colour outside the silhouette to avoid pale mip fringes
    base=Image.fromarray(a[...,:3].astype('uint8')).filter(ImageFilter.GaussianBlur(1))
    a[...,:3]=np.where(a[...,3:]>0,a[...,:3],np.array(base)*1.0)
    Image.fromarray(a.astype('uint8'),'RGBA').resize((512,512),Image.LANCZOS).save(out/f'{name}.webp',quality=86,method=6,exact=True)
leaves('leaf',230,25,92,.85,3)
leaves('leaf_bamboo',120,10,190,.7,4)

# Exhibit-sized copies of the published work; originals remain on the case-study pages.
ex=out.parent/'exhibit'
for f in ['work01.jpg','work02.jpg','profile.jpg','tokyo.webp','bicycle.webp','surveying.webp','nature.webp','railway-crossing.webp','zone-poster.jpg','shihotei-logo.png','shihotei-seal.png','shihotei-brand-board.png','shihotei-truck-board.png']:
    from PIL import ImageOps
    im=ImageOps.exif_transpose(Image.open(out.parent/f));im.thumbnail((1024,1024),Image.LANCZOS)
    im.convert('RGBA' if im.mode in('RGBA','P') else 'RGB').save(ex/(Path(f).stem+'.webp'),quality=86,method=6)
