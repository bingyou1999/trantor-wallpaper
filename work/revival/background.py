"""Rebuild this edition's nine orbit layers and four background maps in a separate directory."""
from pathlib import Path
import sys
import numpy as np
from PIL import Image, ImageOps

P = Path(__file__).resolve().parent
RAW = P / 'originals'
LA=Image.Resampling.LANCZOS
BC=Image.Resampling.BICUBIC
def byte(a):
 return np.clip(a+.5,0,255).astype('uint8')
def raw(k):
 im=Image.open(RAW/(k+'.png')).convert('RGBA')
 alpha=im.getchannel('A').point(lambda a: max(0,min(255, (a-9)*255/236)))
 im.putalpha(alpha)
 return im
def tone(im,g=(1,1,1),b=(0,0,0),strength=1):
 return im.point([min(255,max(0,round(i*s+offset))) for s,offset in zip((*g,strength),(*b,0)) for i in range(256)])
def mask(im,m):
 r=im.copy()
 r.putalpha(Image.fromarray(byte(np.array(im.getchannel('A'),dtype=np.float32)*m)))
 return r
def turn(im,angle):
 if not angle:return im
 return im.convert('RGBa').rotate(-angle,resample=BC,expand=True).convert('RGBA')

def make_ring(img):
 a=np.array(img)
 Y,X=np.ogrid[:img.height,:img.width]
 rear=(Y<350)&(X>180)&(X<1990)
 return mask(img,rear),mask(img,~rear)

def assemble_layers(root):
 W,H=2560,1440
 def put(key,obj,x=1280,y=720,w=None,h=None,angle=0,mirror=False):
  if mirror:obj=ImageOps.mirror(obj)
  if w:obj=obj.resize((w,round(h or obj.height*w/obj.width)),LA)
  obj=turn(obj,angle)
  sheet=Image.new('RGBA',(W,H))
  sheet.paste(obj,(round(x-obj.width/2),round(y-obj.height/2)))
  sheet.save(root/(key+'.png'),compress_level=3)
 bg=tone(raw('sky'),(1.28,1.21,1.21),(2,2,5))
 put('01-sky',bg,w=W,h=H)
 shards=raw('shards')
 cable=raw('cables')
 rear,front=make_ring(raw('orbit'))
 put('02-mooring',tone(cable,(.45,.53,.63),(1,1,1)),1240,-150,3190,1560,27)
 sh=tone(shards,(.48,.49,.59),(1,1,2))
 put('03-far',sh,545,803,569,291,-9)
 put('04-far',sh,2270,639,570,270,-18,mirror=True)
 main=(1350,735,2280,701,6.5)
 loop=(1370,826,2120,379,-8,True)
 put('05-rail-back',tone(rear,(.62,.71,.79)),*main)
 put('06-loop-back',tone(rear,(.55,.64,.73)),*loop)
 put('11-loop-front',tone(front,(.24,.26,.33),(0,0,2)),*loop)
 put('12-rail-front',tone(front,(.53,.59,.69),(0,0,1)),*main)
 put('14-wire',tone(cable,(.26,.33,.41)),1455,966,3320,489,-4.8)

def compose(src,target):
 width,height=2560,1440
 def layer(idx):
  return Image.open(next(src.glob('%02d-*'%idx))).convert('RGBA')
 def stack(ids):
  a=Image.new('RGBA',(width,height))
  for i in ids:a.alpha_composite(layer(i))
  return a
 def byte(x):
  return np.clip(x*255+.5,0,255).astype(np.uint8)
 stack([1,2,3,4,5,6]).convert('RGB').save(target/'back.png')
 stack([11,12,14]).save(target/'near.png')
 # Derive a path from the upper edge of the painted transit viaduct.
 alpha=np.array(layer(12))[:,:,3]
 x=np.arange(width)
 y=height-1-np.argmax(alpha[::-1]>105,axis=0)
 y=np.argmax((alpha>93)&(np.arange(height)[:,None]>y-48),axis=0)
 ok=(x>467)&(x<2308)
 f=np.polyfit((x[ok]-1300)/1000,y[ok],6)
 curve=np.polyval(f,(x-1300)/1000)
 curve=.55*curve+.45*np.clip(y,curve-2,curve+2)
 dy=np.arange(height)[:,None]-curve[None,:]-1.8
 fade=np.clip((x-457)/100,0,1)*np.clip((2325-x)/110,0,1)
 guide=(.88*np.exp(-(dy/1.5)**2)+.18*np.exp(-(dy/5.)**2)+.076*np.exp(-(dy/13)**2))*fade
 Image.fromarray(byte(guide)).save(target/'route.png')
 cl=Image.open(RAW/'cloud.png').convert('L')
 c=np.array(cl,dtype='float32')/255
 edge=np.minimum(np.arange(cl.width),cl.width-1-np.arange(cl.width))
 c*=np.clip(edge/48.,0,1)[None,:]
 Image.fromarray(byte(c)).save(target/'mist.png')

if __name__ == '__main__':
    if len(sys.argv)!=2:
        raise SystemExit('python work/revival/background.py work/revival/new-background')
    output=Path(sys.argv[1])
    output.mkdir(parents=True, exist_ok=False)
    src=output/'elements'
    target=output/'staging'
    src.mkdir()
    target.mkdir()
    assemble_layers(src)
    compose(src,target)
