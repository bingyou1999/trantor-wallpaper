from pathlib import Path
from PIL import Image,ImageFilter
import numpy as np
folder=Path(__file__).parent
t=folder/'staging'
def byte(a):return np.uint8(np.clip(a*255+.5,0,255))
def clamp(a):return np.clip(a,0,1)
def s(a,b,v):
 v=clamp((v-a)/(b-a))
 return v*v*(3-2*v)
def lerp(a,b,t):return a+(b-a)*t
def blur(x,k):
 return np.array(Image.fromarray(byte(x)).filter(ImageFilter.GaussianBlur(k)),dtype=np.float32)/255
def rgb(name):return np.array(Image.open(t/(name+'.png')).convert('RGB'),dtype='float32')/255
def read(a,x,y):
 x=clamp(x)*(a.shape[1]-1.001)
 y=clamp(y)*(a.shape[0]-1.001)
 i,j=x.astype('int32'),y.astype('int32')
 return lerp(lerp(a[j,i],a[j,i+1],x-i),lerp(a[j+1,i],a[j+1,i+1],x-i),y-j).astype('float32')
def ellipse(X,Y,x,y,w,h):
 return np.exp(-(((X-x)/w)**2+((Y-y)/h)**2))
rng=np.random.default_rng(1107)
N=1254
def field(n):
 return np.array(Image.fromarray(byte(rng.random((n,n)))).resize((N,N),Image.Resampling.BICUBIC),dtype=np.float32)/255-.5
v,u=(np.mgrid[:N,:N].astype('float32')+.5)/N
day,ash,gulf=map(rgb,['dawn','fall','night'])
r=np.hypot(u-.5,v-.474)
a=np.arctan2(v-.474,u-.5)
noise=.41*field(14)+.26*field(23)+.18*field(54)+.1*field(126)+.05*field(300)
debris=.46*field(11)+.27*field(27)+.14*field(45)+.13*field(112)
sector=.18*np.sin(a*6-.4)+.12*np.sin(a*9)+.13*np.sin(a*4+.8)
w=1-s(.032,.17,r)
pulse=.65-.46*s(.02,.49,r)+.28*w+(1-w)*.36*sector+.61*noise
decay=.67-.42*s(.025,.47,r)+.52*debris+.34*(1-w)*sector-.32*(u-.53)
Image.fromarray(byte(np.stack([pulse,decay,.5+noise],2))).save(t/'history.png')
# The colour plates supply the engraved details. Predict broad plate heights
# mostly from unlit masonry to avoid treating highlights as isolated spikes.
red,green,blue=ash.transpose(2,0,1)
bed=s(.115,.222,blur(green,4.4))
crest=s(.181,.34,blur(blue,3.5))
top=s(.12,.34,blur(blue,1.65))
base=-.011+.013*bed+.006*crest+.005*top+.003*noise
blacks=s(.012,.09,red-blue)
hole=ellipse(u,v,.535,.485,.047,.047)
hole+=.78*ellipse(u,v,.57,.474,.075,.039)
scar=np.exp(-((v-.5-(u-.52)*.78)/.039)**2)*s(.51,.62,u)*(1-s(.73,.86,u))
ruin=base-.007*clamp(hole)-.027*scar-.024*blur(blacks,5)
ruin+=.018*(1-s(.07,.14,r))*(1-s(.47,.516,u))
# The old terraces, the central crown and the satellite arcologies.
terraces=.008*(1-s(.095,.108,r))+.010*(1-s(.064,.070,r))+.012*(1-s(.035,.045,r))
terraces+=.018*ellipse(u,v,.5,.474,.024,.024)+.030*ellipse(u,v,.5,.474,.005,.005)
capital=lerp(base,.0018,1-s(.065,.115,r))+terraces
capital+=.0045*s(.34,.57,blur(day[:,:,0],2.1))
for x,y in [(151,134),(1046,130),(626,213),(233,438),(1097,590),(177,590),(287,912),(1060,977),(631,993)]:
 d=np.hypot(u-x/N,v-y/N)
 capital+=.011*(1-s(.014,.04,d))+.031*np.exp(-(d/.006)**2)
 ruin+=.006*(1-s(.016,.044,d))-.015*np.exp(-(d/.012)**2)
rr,gg,bb=gulf.transpose(2,0,1)
# Convex caps registered to the central crest of each painted shell.
cap=np.zeros_like(u)
for x,y,w,h in [(.23,.078,.183,.110),(.099,.345,.175,.141),(.53,.357,.245,.18),
 (.127,.537,.135,.121),(.427,.667,.172,.121),(.344,.851,.16,.115),
 (.618,.795,.167,.132),(.756,.616,.120,.089),(.851,.345,.119,.103),(.738,.1,.165,.099),
 (.962,.909,.149,.134),(.08,.925,.116,.079),(.91,.71,.093,.052)]:
 cap=np.maximum(cap,clamp(1-((u-x)/w)**2-((v-y)/h)**2))
gap=1-s(.072,.174,blur(gg,4.9))
pit=1-s(.052,.144,blur(bb,2.6))
plate=s(.15,.39,blur(bb,2.3))
back=-.003+.032*cap*(1-gap)+.009*plate-.035*gap-.016*pit-.006*blur(gap,13)
# Vegetation follows sheltered seams, damaged clerestories and split plating.
moss=.36*field(29)+.26*field(65)+.18*field(123)+.13*field(216)+.07*field(424)
def pockets(points):
 veil=np.zeros_like(u)
 for x,y,dx,dy,angle in points:
  xx,yy=u-x,v-y
  ax=xx*np.cos(angle)+yy*np.sin(angle)
  ay=yy*np.cos(angle)-xx*np.sin(angle)
  veil=np.maximum(veil,np.exp(-(ax/dx)**2-(ay/dy)**2))
 return veil
shelter=pockets([(.567,.424,.113,.044,-.61),(.227,.635,.09,.028,-.63),(.692,.302,.106,.03,-.81),
 (.376,.532,.107,.027,-.35),(.65,.686,.123,.028,-.3),(.413,.246,.12,.034,-.222),
 (.24,.255,.077,.035,.19),(.671,.131,.07,.028,-.47),(.842,.434,.079,.021,.65),
 (.8,.843,.125,.037,-.635),(.27,.72,.061,.023,-.73),(.469,.885,.061,.021,-.31)])
rear=s(.28,.56,.61*shelter+.30*gap+.93*moss+.09*debris-.075*plate)
rear*=.27+.73*s(.052,.17,blur(gg,1.6))
garden=pockets([(.475,.549,.10,.042,-.32),(.295,.491,.107,.021,1.16),(.685,.434,.095,.026,.82),
 (.637,.633,.11,.038,.63),(.514,.184,.097,.021,-.32),(.676,.258,.073,.03,.45),
 (.138,.356,.087,.017,.15),(.724,.725,.069,.035,-.75),(.277,.719,.095,.017,-.74)])
yards=s(.011,.075,green-blue)*s(-.046,.018,green-red)
front=s(.26,.65,.56*garden+.19*(1-bed)+1.15*moss+.6*blur(yards,11))
front*=.25+.75*s(.051,.14,blur(green,1.9))
back+=.009*blur(rear,3)
ruin+=.007*blur(front,3)
# Mask out the drawn openings before the outer lips and galleries are
# constructed as separate three-dimensional surfaces. Coordinate system
# matches the dome survey in structure.js, 880 units to one drawing width.
from PIL import ImageDraw
faults=[[[362,407],[370,386],[385,366],[398,352],[438,337],[443,325],[461,313],[477,314],[488,293],[507,284],[520,284],[529,270],[525,253],[536,240],[555,229],[597,231],[604,222],[626,207],[636,209],[653,191],[670,188],[686,195]],[[362,407],[379,424],[400,421],[433,430],[418,449],[416,460],[448,454],[477,447],[490,435],[516,415],[535,415],[549,399],[547,385],[571,374],[598,353],[610,336],[620,313],[642,306],[650,293],[648,279],[671,254],[686,195]],[[107,591],[105,560],[121,534],[138,519],[146,511],[164,503],[193,486],[222,499],[229,515],[251,531]],[[107,591],[134,601],[151,611],[164,601],[190,595],[209,589],[218,573],[240,557],[251,531]]]
im=Image.new('L',(N,N),0)
draw=ImageDraw.Draw(im)
for a,b in zip(faults[::2],faults[1::2]):
 draw.polygon([(int(x*N/880),int(y*N/880)) for x,y in a+b[::-1]],fill=255)
exposed=np.array(im,dtype='float32')/255
large=blur(exposed,19.5)
lip=blur(exposed,4.1)
back=lerp(back,-.071+.012*noise+.023*blur(rear,2.1)+.009*plate,clamp(1.21*large+.45*lip))
for x,y,dx,dy in [(288,175,12,18),(421,413,25,13),(664,356,34,29),(119,259,24,31)]:
 back+=.009*ellipse(u,v,x/880,y/880,dx/880,dy/880)
H=832
W=H*2
yy,xx=(np.mgrid[:H,:W].astype('float32')+.5)
lon=xx/W-.5
lat=yy/H-.5
x=.5+lon*2.25;y=.545+.97*lat
d=(lon%1)-.5
bx=.5+2.36*d
by=.50+1.25*lat-.89*lat**3
cx=np.where(d<0,.70+1.82*(d+.25),.27+1.77*(d-.25))
cy=np.where(d<0,by,1-by)
shift=s(.145,.207,abs(d)+.032*read(debris,bx,by))
def shell(layer):return lerp(read(layer,bx,by),read(layer,cx,cy),shift)
margin=abs(lon)+.063*read(debris,x,y)+.038*read(noise,bx,by)
outer=np.maximum(s(.168,.208,margin),s(.203,.218,abs(lon)))
outer*=s(.152,.169,abs(lon))
polar=s(.386,.499,abs(lat))
b=shell(back)
# Use a separate layer to delay growth until power has failed.
Image.fromarray(byte(np.stack([read(front,x,y)*(1-outer)+shell(rear)*outer,shift,outer],2))).save(t/'growth.png')
def proj(h):
 height=lerp(read(h,x,y),b,outer)
 return (height*(1-polar)+.002*polar)/.16+.5
Image.fromarray(byte(np.stack([proj(capital),proj(ruin),outer],2))).save(t/'terrain.png')
print('relief maps ready',W,H)
