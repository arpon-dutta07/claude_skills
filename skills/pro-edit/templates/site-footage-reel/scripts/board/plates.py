"""Mock plates for the storyboard: cartoons composited INTO the call tiles and polaroids,
under the site's own effects. 1080-wide test of what the 4K build will do."""
import subprocess, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter

SRC = '../VID20261105212029.mp4'
OUT = 'board/plates'
Q = 'E:/WEBDEV PROJECTS/Bhai-phota-quiz/public/img/'
W, H = 1080, 1920

def grab(t):
    p = f'{OUT}/raw_{t}.png'
    if not os.path.exists(p):
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',SRC,'-frames:v','1','-vf','scale=1080:1920:flags=lanczos',p],check=True)
    return np.asarray(Image.open(p).convert('RGB'),dtype=np.float32)

def solve(src, dst):
    """Homography coefficients mapping src -> dst."""
    A=[];b=[]
    for (x,y),(u,v) in zip(src,dst):
        A.append([x,y,1,0,0,0,-u*x,-u*y]);b.append(u)
        A.append([0,0,0,x,y,1,-v*x,-v*y]);b.append(v)
    return np.linalg.solve(np.array(A,float),np.array(b,float))

CANVAS=[(0,0),(715,0),(715,560),(0,560)]
IMG=[(0,630),(697,697),(716,1229),(18,1226)]
C2I=solve(CANVAS,IMG); I2C=solve(IMG,CANVAS)
def apply(h,x,y):
    d=h[6]*x+h[7]*y+1
    return ((h[0]*x+h[1]*y+h[2])/d,(h[3]*x+h[4]*y+h[5])/d)

def warp(canvas):
    # PIL wants output->input coefficients: image -> canvas
    return canvas.transform((W,H),Image.PERSPECTIVE,tuple(I2C),Image.BICUBIC)

def sticker(name,scale,anchor_src,anchor_canvas,rot=0,pivot=None):
    im=Image.open(Q+name).convert('RGBA')
    cw,ch=1500,900
    pad=300
    canvas=Image.new('RGBA',(cw+2*pad,ch+2*pad),(0,0,0,0))
    s=im.resize((int(im.width*scale),int(im.height*scale)),Image.LANCZOS)
    ox=anchor_canvas[0]-anchor_src[0]*scale; oy=anchor_canvas[1]-anchor_src[1]*scale
    layer=Image.new('RGBA',canvas.size,(0,0,0,0))
    layer.paste(s,(int(ox)+pad,int(oy)+pad))
    if rot:
        px,py=pivot
        layer=layer.rotate(rot,Image.BICUBIC,center=(px+pad,py+pad))
    # crop back to canvas coords (canvas 0,0 = pad,pad); keep negative area by shifting homography
    return layer.crop((pad,pad,pad+cw,pad+ch))

def tile_mask():
    m=Image.new('L',(W*2,H*2),0); d=ImageDraw.Draw(m)
    def poly(p): d.polygon([(x*2,y*2) for x,y in p],fill=255)
    poly([(-5,632),(692,698),(712,1224),(-5,1223)])
    poly([(706,700),(1085,737),(1085,1234),(725,1229)])
    # keep the site's own labels
    d.rectangle([566*2,690*2,660*2,735*2],fill=0)
    d.rectangle([728*2,1186*2,772*2,1226*2],fill=0)
    return np.asarray(m.resize((W,H),Image.LANCZOS),dtype=np.float32)/255

TILE=tile_mask()
PLATE=np.median(np.stack([grab(t) for t in [39.6,40.6,41.6,42.6,43.6,44.6,45.6,46.6,47.6]]),axis=0)

def smooth(x,lo,hi):
    t=np.clip((x-lo)/(hi-lo),0,1); return t*t*(3-2*t)

def effect_matte(fr):
    reg=TILE>0.5
    g=np.median(fr[reg].mean(axis=1)/np.maximum(PLATE[reg].mean(axis=1),1))
    p=PLATE*g
    d=np.abs(gaussian_filter(fr,(1.2,1.2,0))-gaussian_filter(p,(1.2,1.2,0))).max(axis=2)
    hard=gaussian_filter(smooth(d,62,120),0.8)
    return hard,p

def layer_arrays(stk):
    w=warp(stk).filter(ImageFilter.GaussianBlur(0.7))
    a=np.asarray(w,dtype=np.float32)
    return a[...,:3],a[...,3:]/255

DOT=apply(I2C,322,825)
BH=dict(name='bhai.webp',scale=0.8,anchor_src=(305,262),anchor_canvas=DOT)
DI=dict(name='didi.webp',scale=0.60,anchor_src=(300,250),anchor_canvas=(1012,300))

def call(t,out,hide_right=False,tilt=0,extra=None,left=True):
    fr=grab(t); a,p=effect_matte(fr)
    light=np.clip(gaussian_filter(fr,(1.0,1.0,0))-p,0,255)
    light=light*smooth(light.max(axis=2),10,26)[...,None]
    o=fr.copy()
    if hide_right:
        rm=np.zeros((H,W),np.float32); rm[:,700:]=1
        a=a*(1-rm); light=light*(1-rm)[...,None]
    for spec,side in ((BH,'l'),(DI,'r')):
        if side=='l' and not left: continue
        kw=dict(spec)
        if side=='l' and tilt:
            kw['rot']=tilt; kw['pivot']=(int(DOT[0]),int(DOT[1]+290))
        col,al=layer_arrays(sticker(**kw))
        lit=255-(255-col*0.97)*(255-light)/255
        A=(al[...,0]*TILE*(1-a))[...,None]
        o=o*(1-A)+lit*A
    return Image.fromarray(np.clip(o,0,255).astype(np.uint8))

def blur_tab(img):
    a=np.asarray(img,dtype=np.float32)
    m=Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon([(160,560),(345,574),(345,604),(160,590)],fill=255)
    m=np.asarray(m.filter(ImageFilter.GaussianBlur(3)),dtype=np.float32)[...,None]/255
    b=gaussian_filter(a,(7,7,0))
    return Image.fromarray(np.clip(a*(1-m)+b*m,0,255).astype(np.uint8))

def track(t,rot,dx=0):
    '''Head moved: the site's dot is hidden and redrawn on the moved forehead.'''
    fr=grab(t)
    r=26
    x,y=322,825
    patch=fr[y-r:y+r,x-r:x+r].copy()
    pm=smooth(patch.max(axis=2),120,190)
    spec=dict(BH); spec['rot']=rot; spec['pivot']=(int(DOT[0]),int(DOT[1]+290))
    spec['anchor_canvas']=(DOT[0]+dx,DOT[1])
    o=fr.copy()
    for s_,side in ((spec,'l'),(DI,'r')):
        col,al=layer_arrays(sticker(**s_))
        A=(al[...,0]*TILE)[...,None]
        o=o*(1-A)+col*0.97*A
    # moved forehead in image space
    import math
    px,py=DOT[0],DOT[1]+290
    ax,ay=DOT[0]+dx,DOT[1]
    th=math.radians(-rot)
    nx=px+(ax-px)*math.cos(th)-(ay-py)*math.sin(th)
    ny=py+(ax-px)*math.sin(th)+(ay-py)*math.cos(th)
    ix,iy=apply(C2I,nx,ny); ix=int(ix); iy=int(iy)
    reg=o[iy-r:iy+r,ix-r:ix+r]
    o[iy-r:iy+r,ix-r:ix+r]=reg*(1-pm[...,None])+patch*pm[...,None]
    return Image.fromarray(np.clip(o,0,255).astype(np.uint8)),(ix,iy)

P1=[(304,892),(424.5,885.5),(434,1039.5),(323.5,1047.5)]
P2=[(447.5,911),(563.5,928),(558,1078.5),(440.5,1063)]
def polaroid(fr,quad,name,scale,anchor_src,anchor_uv,keep_bright=False):
    PW,PH=480,620
    im=Image.open(Q+name).convert('RGBA')
    s=im.resize((int(im.width*scale),int(im.height*scale)),Image.LANCZOS)
    c=Image.new('RGBA',(PW,PH),(0,0,0,0))
    c.paste(s,(int(anchor_uv[0]-anchor_src[0]*scale),int(anchor_uv[1]-anchor_src[1]*scale)))
    h=solve(quad,[(0,0),(PW,0),(PW,PH),(0,PH)])
    w=c.transform((W,H),Image.PERSPECTIVE,tuple(h),Image.BICUBIC).filter(ImageFilter.GaussianBlur(0.6))
    a=np.asarray(w,dtype=np.float32)
    al=a[...,3:]/255
    lum=fr.max(axis=2,keepdims=True)
    hard=smooth(lum,120,190) if keep_bright else 0
    # limit to the photo window
    m=Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon(quad,fill=255)
    mm=np.asarray(m,dtype=np.float32)[...,None]/255
    A=al*mm*(1-hard)
    return fr*(1-A)+a[...,:3]*0.96*A

def card(t):
    fr=grab(t)
    o=polaroid(fr,P1,'didi.webp',0.62,(300,250),(240,200))
    # the site's dot sits at 1008,1935 (4K) = 504,967.5
    h=solve(P2,[(0,0),(480,0),(480,620),(0,620)])
    u,v=apply(h,504,967.5)
    o=polaroid(o,P2,'bhai.webp',0.72,(305,262),(u,v),keep_bright=True)
    return Image.fromarray(np.clip(o,0,255).astype(np.uint8))

if __name__=='__main__':
    for t,name,kw in [(44,'call',{}),(50.45,'chandan',{}),(55.3,'grass',{}),(57.3,'diya',{}),(61.95,'sweet',{'hide_right':True}),(59.8,'count',{}),(90,'end',{})]:
        blur_tab(call(t,name,**kw)).save(f'{OUT}/{name}.jpg',quality=93); print(name)
    im,pos=track(88,9,-34); blur_tab(im).save(f'{OUT}/track_a.jpg',quality=93); print('track_a',pos)
    im,pos=track(88.5,-9,34); blur_tab(im).save(f'{OUT}/track_b.jpg',quality=93); print('track_b',pos)
    blur_tab(card(72)).save(f'{OUT}/card.jpg',quality=93); print('card')
    for t,n in [(1.3,'hero'),(6.8,'hero2'),(12,'hero3'),(20.5,'hero4'),(25.6,'hero5'),(29.7,'form'),(31.1,'link'),(34.6,'send')]:
        blur_tab(Image.fromarray(grab(t).astype(np.uint8))).save(f'{OUT}/{n}.jpg',quality=93); print(n)
