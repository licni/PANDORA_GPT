import bpy, math, random, re, json, sys, struct
from mathutils import Vector
from mathutils.noise import noise_vector
from pathlib import Path
from math import sin,cos,pi,sqrt
root=Path(__file__).resolve().parents[1]
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
repo=Path(args[0]).resolve() if args else root/'pandora'
folder=Path(args[1]).resolve() if len(args)>1 else root/'work'/'Pandora_Fauna'
out=folder/'assets/models'; out.mkdir(parents=True,exist_ok=True)
tau=2*pi
V=Vector
def vec(x): return V(x)
def mix(a,b,t):return a+(b-a)*t
def lerp(a,b,t):return tuple(mix(x,y,t) for x,y in zip(a,b))
def clamp(x): return min(1,max(0,x))
def rgb(s):return tuple((int(s[i:i+2],16)/255)**2.2 for i in (0,2,4))
def spline(points,t):
 n=len(points)-1; i=min(n-1,int(t*n)); u=t*n-i
 a,b,c,d=[points[max(0,min(n,j))] for j in (i-1,i,i+1,i+2)]
 return tuple(.5*((2*y)+(-x+z)*u+(2*x-5*y+4*z-w)*u*u+(-x+3*y-3*z+w)*u*u*u) for x,y,z,w in zip(a,b,c,d))
def palette(a,b,c):return [rgb(a),rgb(b),rgb(c)]
rows=re.findall(r"\['([^']+)','([^']+)','([^']+)','([^']+)',[^,]+,[^,]+,'([0-9a-f]+)'", (repo/'src/04_fauna.js').read_text())
assert len(rows)==42
# Per-species color directions read from guide plates: dorsal, ventral, luminous accents.
pal={
'vaerun':('335681','bca282','60defc'),'rilak':('364969','ffbe75','7ff6ff'),'sylath':('413a6c','d585d5','70ddff'),
'nemeth':('4849b5','e993e9','9efaff'),'thalor':('113c79','e4a489','28ddff'),'karveth':('50483d','dac0a0','ba8bef'),
'veltharon':('56332a','e9a56d','51b7ff'),'nimbora':('2d4976','b1beca','7dd8ff'),'gravethorn':('534858','b7a48c','f78a62'),
'shadowkel':('443552','b86eb6','71dfea'),'thraesk':('293c62','a987b1','b18aff'),'skydragon':('343959','df868a','79befa'),
'veyrath':('4a545e','979071','4beaf5'),'tharel':('566164','a18e71','73eaf5'),'korun':('544c62','9e816b','65d8fe'),
'sarnex':('393953','957d6b','a580fb'),'neravi':('63554e','c1a886','ff89f2'),'urrik':('574a46','c5a487','44dfff'),
'direhorse':('2d496e','9d8a70','5cbcec'),'titan':('475c4c','a7a181','8cfea2'),'sailback':('6e4e50','f6a368','ffa26b'),
'crawler':('423a57','b27f69','e8a1ff'),'beetle':('292e63','8775bc','6ad6ff'),'moth':('494077','d59afa','9ad2ff'),
'amphi':('325d62','a6a589','7bffe1'),'veilkhar':('163d66','729db7','46e5ff'),'stormdrake':('183b68','986c76','30deff'),
'reefstrider':('2c4d68','b18b5b','54d9fd'),'lumenray':('283776','a476d9','6adeff'),'coralbastion':('435557','9b805c','f994da'),
'tharak':('30455a','95aeb8','54c3ed'),'glassdrifter':('3a5a8f','8f95d5','a7eaff'),'reefstalker':('655046','ff9c49','65ffd8'),
'crystalcrab':('3a3c66','8a8aca','ae96ff'),'ribbonfish':('234768','61a8c0','6ef8ff'),'nayra':('25636d','8ecfce','86ffcf'),
'kelith':('2b6d77','98d6cd','89ffe8'),'zherel':('603681','e49acb','fa9bef'),'lurserpent':('172944','8976a3','b383ff'),
'ceph':('393f8a','ab7ec6','80d6ff'),'ventcrab':('46352d','ba6b43','ff9a63'),'abyssjelly':('252b66','6457ae','785cff')}
GLOW={'Lumen':(.72,.95,1.0),'Nerve':(.32,.83,1.0),'Pulse':(.93,.24,1.0),'Lantern':(1.,.60,.24)}
MODE={'Lumen':0,'Nerve':1,'Pulse':2,'Lantern':3}
STRENGTH={'Lumen':1.4,'Nerve':2.6,'Pulse':4.2,'Lantern':6.}
materials={}
def material(kind):
 if kind in materials:return materials[kind]
 m=bpy.data.materials.new(kind); m.use_nodes=True;n=m.node_tree.nodes;links=m.node_tree.links
 p=n.get('Principled BSDF'); c=n.new('ShaderNodeVertexColor');c.layer_name='Pigment'
 links.new(c.outputs['Color'],p.inputs['Base Color'])
 p.inputs['Roughness'].default_value={'Skin':.59,'Keratin':.39,'Membrane':.41,'Lumen':.36,'Eye':.22}.get(kind,.54)
 if kind=='Membrane':p.inputs['Metallic'].default_value=.07
 if kind in GLOW:
  p.inputs['Emission Color'].default_value=(*GLOW[kind],1)
  p.inputs['Emission Strength'].default_value=STRENGTH[kind]
 if kind in ('Skin','Keratin','Membrane'):
  tc=n.new('ShaderNodeTexCoord'); tex=n.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value=135 if kind=='Skin' else 94
  tex.inputs['Detail'].default_value=3;tex.inputs['Roughness'].default_value=.63
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.31
  bump.inputs['Distance'].default_value=.006 if kind=='Skin' else .004
  links.new(tc.outputs['Object'],tex.inputs['Vector']);links.new(tex.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],p.inputs['Normal'])
 m['renderMaterial']=8 if kind in GLOW else 6 if kind=='Membrane' else 5
 m['em']=STRENGTH[kind]*.79 if kind in GLOW else .09 if kind=='Membrane' else 0.
 m['pulseMode']=MODE.get(kind,0)
 materials[kind]=m;return m

class Fauna:
 def __init__(self,id,pal):
  self.id=id;self.pal=pal;self.r=random.Random(id);self.buff={};self.groups={'Body':((0,0,0),'none',1)}
 def group(self,n,p,a='none',s=1): self.groups[n]=(p,a,s);return n
 def color(self,p,k,u,v):
  a,b,c=self.pal;x,y,z=p
  f=.5+.5*sin(y*45+sin(x*18+z*7)*2.7+sin(z*61)*.35)
  n=noise_vector(V((x*32+37,y*32+19,z*32+11))).x
  if k=='Skin':
   belly=clamp((.22+sin(v*tau+pi)*.82))*.70
   col=lerp(a,b,clamp(belly+.22*f+.27*n));out=lerp(col,c,.29*max(0,sin(y*18+cos(z*11)+x*6))**9)
  elif k=='Membrane':
   rib=(.5+.5*cos(u*81+sin(v*7+u*9)*1.4))**5
   spots=(.5+.5*sin(u*133+sin(v*115)*2))**6*(.5+.5*cos(v*141))**4
   col=lerp(a,b,clamp(v*.73+.29*f-.47*rib+.23*n))
   out=lerp(col,c,clamp(.62*spots+.38*max(0,sin(u*32-v*11))**10 + .22*v**5))
  elif k=='Keratin':
   out=lerp(a,b,clamp(.24+.47*u+.16*f+.24*n))
  elif k in GLOW:out=lerp(GLOW[k],c,.35 if k!='Lumen' else .62)
  elif k=='Mouth':out=rgb('321421')
  else:out=rgb('090e15')
  return tuple(clamp(q*(.90+.28*n)) for q in out)+(1.,)
 def patch(self,fn,nu,nv,k,g='Body',flip=False):
  pts,faces,colors,uvs=self.buff.setdefault((g,k),([],[],[],[]));base=len(pts)
  for j in range(nv+1):
   v=j/nv
   for i in range(nu+1):
    u=i/nu;p=tuple(fn(u,v));pts.append(p);colors.append(self.color(p,k,u,v));uvs.append((u,v))
  for j in range(nv):
   for i in range(nu):
    a=base+j*(nu+1)+i; b=a+1; c=a+nu+2; d=a+nu+1
    faces.append((a,d,c,b) if flip else (a,b,c,d))
 def tube(self,s,k='Skin',g='Body',nu=28,nv=None,ridge=.05,frame=(1,0,0)):
  def fn(u,v):
   x,y,z,w,h=spline(s,v);p=V((x,y,z)); tang=(V(spline(s,min(1,v+.001))[:3])-V(spline(s,max(0,v-.001))[:3])).normalized()
   side=V(frame);side=(side-tang*side.dot(tang)).normalized();up=tang.cross(side)
   A=u*tau; d=1+ridge*(.45*sin(A*12+v*21)+.4*sin(v*95+A*3)+.2*sin(v*231-A*19))
   return p+side*(cos(A)*max(.00035,w)*d)+up*(sin(A)*max(.00035,h)*d)
  self.patch(fn,nu,nv or max(12,6*(len(s)-1)),k,g,False)
 def line(self,pts,w,k='Keratin',g='Body',nv=None,nu=8,frame=(1,0,0)):
  self.tube([(*p,w*(1-.93*i/(len(pts)-1)),w*(1-.93*i/(len(pts)-1))) for i,p in enumerate(pts)],k,g,nu,nv or len(pts)*4,.01,frame)
 def orb(self,p,r,k='Eye',g='Body'):
  x,y,z=p;a,b,c=r
  self.patch(lambda u,v:(x+a*cos(u*tau)*sin(v*pi),y+b*sin(u*tau)*sin(v*pi),z+c*cos(v*pi)),22,14,k,g,True)
 def eye(self,x,y,z,r=.037,g='Body'):
  for d in (-1,1):
   p=(d*x,y,z);self.orb(p,(r*.65,r*1.24,r),'Keratin',g)
   self.orb((d*(x+r*.42),y+r*.12,z),(r*.51,r*.82,r*.69),'Eye',g)
   self.orb((d*(x+r*.80),y+r*.27,z+.03*r),(r*.23,r*.48,r*.48),'Lumen',g)
   self.orb((d*(x+r*.97),y+r*.31,z),(r*.10,r*.15,r*.43),'Eye',g)
 def sails(self,x,y,z,L,H,count=5,g='Body',lean=.20):
  for j in range(count):
   Y=y-j*L*.75; f=1-.45*j/count
   def fn(u,v):
    v0=2*v-1; q=sin(pi*u)**.82
    return (x+v0*L*.22*q*(1-.55*u),Y+L*(.5-u)-lean*v0*v0*L*q,z+H*q*f*(1-.75*v0*v0))
   self.patch(fn,17,9,'Keratin',g)
   self.line([(x,Y+L*(.5-u),z+H*sin(pi*u)**.82*f+.001) for u in (.09,.3,.54,.75,.94)],L*.019,'Lumen',g,nv=15)
 def ribbon(self,paths,width,k,g='Body',axis=(1,0,0)):
  def fn(u,v):
   p=V(spline(paths,u));w=width*sin(pi*u)**.69*(.55+.45*cos(u*4)**2); a=V(axis)
   if abs(a.x)>.5:a=V((cos(u*8),0,sin(u*8)))
   return p+(2*v-1)*w*a
  self.patch(fn,42,8,k,g)
  self.line(paths,width*.13,'Lumen',g,34,6)
 def wing(self,d,lead,trail,g,style='bat',count=8):
  # Indexed surface, swept span grid and distinct radial spars.
  def surf(u,v):
   a=V(spline(lead,u));b=V(spline(trail,u));p=a.lerp(b,v)
   p.z+=(.11 if style=='bat' else .055)*sin(pi*v)*sin(pi*u)
   p.y+=.065*v**4 * abs(sin(count*pi*u)) * sin(pi*u)
   p.z+=.012*sin(u*pi*count)*sin(pi*v)*sin(pi*u)
   p.x*=d;return p
  self.patch(surf,68,24,'Membrane',g,d==1)
  self.line([tuple(surf(u,0)) for u in (0,.17,.34,.56,.78,.94,1)],.030 if style=='bat' else .014,'Skin',g,34,10,frame=(0,0,1))
  for i in range(1,count+1):
   u=i/(count+1);start=u*.57
   pts=[tuple(surf(mix(start,u,t),t)+V((0,0,.003))) for t in (0,.28,.52,.78,1)]
   self.line(pts,.009 if style=='bat' else .004,'Keratin',g,19,6,frame=(0,0,1))
   for s in (.33,.58):
    q=[tuple(surf(mix(start,u,t)+max(0,t-s)*.09,t)+V((0,0,.005))) for t in (s,s+.11,s+.22,min(.99,s+.34))]
    self.line(q,.003,'Lumen' if i%2 else 'Keratin',g,10,5,frame=(0,0,1))
  for i in range(120):
   u=self.r.uniform(.13,.96);v=self.r.uniform(.08,.92)
   if i%3==0 or sin(u*32-v*9)>.65:
    p=surf(u,v);p.z+=.002; rr=self.r.uniform(.0018,.006)*sin(pi*u)**.4
    self.orb_small(p,rr,'Lumen',g)
  # Dotted double chevrons, submerged fine wing nerves and bright vein forks.
  for j in range(3 if style=='bat' else 2):
   for i in range(27):
    u=.17+i*.029;v=.40+j*.152+.07*sin(u*14+j*.80)
    p=surf(u,v);p.z+=.004
    self.orb_small(p,(.0027+.003*max(0,sin(i*.62+j))) * sin(pi*u)**.6,'Pulse' if j==1 and i%4==0 else 'Nerve',g)
  for j in range(2):
   pts=[]
   for i in range(15):
    u=.22+i*.039;v=.21+j*.20+.09*sin(u*9+j*.42)
    p=surf(u,v);p.z+=.004;pts.append(tuple(p))
   self.line(pts,.0034,'Nerve',g,39,5,frame=(0,0,1))

 def orb_small(self,p,r,k,g='Body'):
  x,y,z=p
  self.patch(lambda u,v:(x+r*cos(u*tau)*sin(v*pi),y+r*1.6*sin(u*tau)*sin(v*pi),z+r*.7*cos(v*pi)),5,4,k,g,True)
 def organic_spots(self,path,count,g='Body'):
  for i in range(count):
   t=self.r.uniform(.10,.90);x,y,z,w,h=spline(path,t)
   a=self.r.choice((-1,1))*self.r.uniform(.17,1.03);d=self.r.choice((-1,1))
   self.orb_small((x+d*(max(w,0)*cos(a)+.002),y,z+h*sin(a)),self.r.uniform(.002,.006),'Nerve' if i%7==0 else 'Lumen',g)
  for d in (-1,1):
   for j in range(3):
    run=[]
    for i in range(18):
     u=.21+i*.033;x,y,z,w,h=spline(path,u);th=.17+j*.24+.15*sin(u*21+j)
     run.append((x+d*(max(0,w)*cos(th)+.003),y,z+h*sin(th)+.002))
    for a in range(0,14,5):
     pts=run[a:a+4];self.line(pts,.0043 if j==0 else .0023,'Nerve' if (j+a)%4 else 'Pulse',g,12,6)
     if j==0:self.orb_small(pts[1],.007,'Pulse',g)
 def jaws(self,x,y,z,w,L,open=.10,g='Body',teeth=8):
  s=[(x,y-L*.34,z+.025,w*.95,w*.72),(x,y,z,w,w*.67),(x,y+L*.55,z-.012,w*.69,w*.39),(x,y+L,z-.03,w*.13,w*.12)]
  self.tube(s,g=g,nv=28)
  self.tube([(x,y-L*.36,z-.025,w*.79,w*.37),(x,y,z-open*.62,w*.84,w*.27),(x,y+L*.55,z-open,w*.55,w*.16),(x,y+L*.83,z-open*.85,w*.12,.004)],'Skin',g,24,19)
  self.tube([(x,y-L*.26,z-.036,w*.72,.012),(x,y+L*.06,z-open*.49,w*.68,open*.38),(x,y+L*.61,z-open*.54,w*.43,open*.32),(x,y+L*.83,z-open*.49,.008,.008)],'Mouth',g,20,20)
  self.eye(w*.79+x,y+L*.08,z+w*.44,max(.013,w*.29),g)
  for d in (-1,1):
   for i in range(teeth):
    v=i/max(1,teeth-1);Y=y+L*(.08+.76*v);X=x+d*w*(.85-v*.54);Z=z-.022
    self.line([(X,Y,Z),(X*.98,Y+.006,Z-open*(.24+.2*sin(pi*v))),(X*.965,Y-.012,Z-open*(.45+.2*sin(pi*v)))],w*.13,'Keratin',g,8)
 def feet(self,d,x,y,z,h,width,idx,crab=False,lean=0):
  g=self.group('leg'+('L' if d<0 else 'R')+str(10+idx*19),(d*x,y,z),'x',d)
  ex=x+(h*.36 if crab else h*.10); yy=y+lean*1.1
  s=[(d*(x-width*.26),y,z+.04,width*.82,width),
     (d*(x+width*.2),y+lean*.45,z-h*.18,width,width*.87),
     (d*ex,yy+h*.14,z-h*.46,width*.60,width*.58),
     (d*(ex+h*.07),yy-h*.09,z-h*.78,width*.42,width*.44),
     (d*(ex+h*.11),yy,z-h*.95,width*.48,width*.52)]
  self.tube(s,g=g,nu=20,nv=24)
  for n in (-1,0,1):
   X=d*(ex+h*.11)+n*width*.36
   self.line([(X,yy-.02,z-h*.94),(X+n*.011,yy+width*.42,z-h*.96),(X+n*.023,yy+width*.94,z-h*.99)],width*.30,'Keratin',g,9)
  if crab:
   for j in range(3):
    x0,y0,z0=s[j+1][:3];r=width*(1-j*.18)
    self.tube([(x0+d*r*.18,y0,z0+r*.94,.007,.006),(x0+d*r*.18,y0,z0+r*.42,r*.80,r*.66),(x0+d*r*.29,y0,z0-r*.41,r*.64,r*.52),(x0+d*r*.47,y0+.03,z0-r*.82,.003,.004)],'Keratin',g,15,14,frame=(0,1,0))
 def flier(self):
  id=self.id; bird=id in ('karveth','rilak','moth'); big=id in ('veltharon','skydragon'); bone=id=='gravethorn'; shadow=id=='shadowkel'; ribbon=id in ('sylath','vaerun')
  long=.15 if id=='vaerun' else .06 if big else 0
  neckZ=.23 if bone or bird else .14
  body=[(0,-.61,-.025,.025,.019),(0,-.34,.004,.094,.075),(0,-.13,.035,.152,.106),(0,.13,.064,.150,.124),(0,.30,.076,.111,.099),(0,.42,.125,.059,.058),(0,.56+long,neckZ,.053,.059),(0,.64+long,neckZ,.022,.027)]
  self.tube(body,nv=47,nu=35,ridge=.065);self.organic_spots(body,95)
  self.jaws(0,.59+long,neckZ,.064 if bird else .074,.23 if bird or big or id=='vaerun' else .16,.045 if id in ('vaerun','rilak','sylath','moth') else .13,teeth=9 if not bird else 1)
  self.sails(0,.60+long,neckZ+.036,.077,.12 if big or shadow else .057,5,lean=.2)
  if bone:self.sails(0,.35,.17,.13,.15,8)
  tail=self.group('tail',(0,-.33,.016),'y')
  self.tube([(0,-.28,.015,.075,.06),(0,-.58,-.04,.054,.048),(.026,-.85,-.13,.029,.031),(.08,-1.13,-.15,.015,.015),(.13,-1.45,-.02,.002,.003)],g=tail,nu=20)
  span={'vaerun':1.34,'veltharon':1.57,'skydragon':1.45,'rilak':1.04,'sylath':.90,'shadowkel':1.18,'moth':.87,'karveth':1.08,'gravethorn':1.02}[id]
  apex=.35 if big else .27 if id=='vaerun' else .52 if shadow else .23
  for d in (-1,1):
   g=self.group('wing'+('L' if d<0 else 'R'),(d*.10,.24,.10),'z',d)
   lead=[(.09,.27,.10),(.36,.34,.24),(.60,.46,apex),(.86,.33,apex+.018),(span*.76,.12,apex+.001),(span*.94,-.17,apex-.10),(span,-.40,apex-.16)]
   trail=[(.09,-.18,.002),(.32,-.38,.12),(.51,-.57,apex-.07),(.74,-.61,apex-.03),(span*.78,-.59,apex-.025),(span*.94,-.48,apex-.06),lead[-1]]
   if id=='sylath':trail=[(.09,-.13,.01),(.27,-.15,.14),(.46,-.07,.21),(.61,.025,.24),(.75,-.06,.23),(.84,-.23,.18),lead[-1]]
   self.wing(d,lead,trail,g,count=10 if big else 8)
   if id=='moth':
    g2=self.group('wingRear'+('L' if d<0 else 'R'),(d*.085,-.05,.01),'z',d)
    self.wing(d,[(.08,-.06,.0),(.35,-.14,.10),(.68,-.32,.12)],[(.09,-.53,-.02),(.45,-.64,.04),(.68,-.32,.12)],g2,'ray',5)
    for j in range(2):self.line([(d*.02,.72,.21),(d*(.09+j*.04),.91,.34),(d*(.12+j*.08),1.04,.33)],.013,'Lumen')
   if bird and id!='moth':
    for j in range(11):
     u=j/11
     pts=[(d*(.24+u*.60),.16-u*.19,.23),(d*(.36+u*.64),-.18-u*.18,.21),(d*(.46+u*.63),-.53+u*.1,.14)]
     self.ribbon(pts,.038,'Keratin',g)
   if id!='moth':
    for j in range(2 if id=='vaerun' else 1):
     y=-.16+.21*j
     self.line([(d*.10,y,-.04),(d*.19,y+.02,-.20),(d*.17,y-.18,-.29),(d*.19,y-.34,-.24)],.039,'Skin')
     for k in range(3):self.line([(d*.17+(k-1)*.018,y-.18,-.28),(d*.20+(k-1)*.025,y-.24,-.32),(d*.21+(k-1)*.031,y-.30,-.29)],.014)
   for j in range(3 if ribbon else 1):
    p=[(d*(.04+j*.02),-.44,.035),(d*(.13+j*.06),-.90,-.06),(d*(.26+j*.08),-1.27,-.17+j*.08),(d*(.31+j*.16),-1.53-j*.08,.02+j*.13)]
    if ribbon:self.ribbon(p,.066 if id=='sylath' else .048,'Membrane',tail)
    if ribbon:
     self.line(p,.0065,'Nerve' if j%2==0 else 'Pulse',tail,40,7)
     for u in (.42,.63,.83,.974):self.orb_small(spline(p,u),.012,'Pulse' if j%2==0 else 'Lantern',tail)
    else:self.line(p,.018,'Keratin',tail)
   for j in range(3):
    y=.66+long
    self.line([(d*.031,y,neckZ+.024),(d*(.061+j*.02),y-.13,neckZ+.091+j*.018),(d*(.10+j*.04),y-.34,neckZ+.096+j*.05)],.009,'Lumen' if j==1 else 'Keratin')
 def whale(self):
  air=self.id=='nimbora'
  s=[(0,-1.16,.10,.024,.021),(0,-.87,.061,.077,.061),(0,-.54,.024,.153,.112),(0,-.10,.00,.273,.207),(0,.27,.021,.326,.237),(0,.60,.075,.346,.228),(0,.87,.096,.286,.159),(0,1.04,.109,.145,.075),(0,1.09,.104,.014,.018)]
  self.tube(s,nu=68,nv=69,ridge=.045);self.organic_spots(s,235)
  self.eye(.304,.689,.145,.044)
  for i in range(-12,13):
   f=i/13;X=.315*f
   p=[(X*.70,1.02-abs(f)*.09,.04),(X*.96,.79,-.09+.065*abs(f)),(X,.49,-.162+.074*abs(f)),(X*.89,.15,-.207+.088*abs(f)),(X*.42,-.12,-.172+.08*abs(f))]
   self.line(p,.010 if i%2==0 else .005,'Lumen' if i%5==0 else 'Keratin')
  if not air:
   self.tube([(0,.55,-.044,.20,.021),(0,.74,-.063,.276,.042),(0,.95,.045,.215,.026),(0,1.071,.083,.023,.008)],'Mouth',nu=48,nv=29,ridge=0)
  for d in (-1,1):
   g=self.group('wing'+('L' if d<0 else 'R'),(d*.21,.40,-.06),'z',d)
   self.wing(d,[(.21,.49,-.033),(.49,.29,-.11),(.82,-.01,-.23),(1.05,-.45,-.24)],[(.22,.13,-.10),(.49,-.36,-.19),(.79,-.55,-.25),(1.05,-.45,-.24)],g,'ray',6)
   tail=self.group('tail',(0,-1.03,.085),'y')
   self.wing(d,[(.015,-1.06,.12),(.23,-1.19,.155),(.48,-1.30,.26),(.65,-1.43,.27)],[(.015,-1.44,.104),(.21,-1.42,.11),(.46,-1.51,.18),(.65,-1.43,.27)],tail,'ray',5)
   if air:
    for i in range(5):
     Y=.70-i*.15;X=d*(.13+(i%3)*.065)
     self.line([(X,Y,-.14),(X*1.19,Y-.26,-.32),(X*1.37,Y-.61,-.50-i*.024),(X*1.56,Y-.96,-.43)],.009,'Nerve' if i%2 else 'Pulse')
     self.orb_small((X*1.56,Y-.96,-.43),.015,'Pulse')
     self.line([(X*1.19,Y-.26,-.32),(X*1.62,Y-.47,-.44),(X*1.66,Y-.69,-.49)],.004,'Nerve')
  for i in range(7):
   self.orb((0,.69+i*.051,.284-i*.016),(.037,.041,.017),'Keratin')
 def ray(self):
  id=self.id; air=id=='thalor'
  s=[(0,-.64,-.018,.033,.033),(0,-.30,0,.123,.070),(0,.02,.016,.216,.092),(0,.27,.023,.230,.111),(0,.47,.017,.185,.086),(0,.58,.012,.093,.038),(0,.614,.004,.005,.005)]
  self.tube(s,nu=48,nv=48,ridge=.04);self.organic_spots(s,95)
  span=1.32 if id!='nayra' else 1.08
  tail=self.group('tail',(0,-.45,.0),'y')
  for d in (-1,1):
   g=self.group('wing'+('L' if d<0 else 'R'),(d*.12,.15,.02),'z',d)
   self.wing(d,[(.07,.49,.02),(.40,.37,.09),(.70,.24,.144),(span*.76,.15,.18),(span,.1,.22)],[(.06,-.61,-.02),(.34,-.45,.007),(.58,-.295,.056),(span*.74,-.11,.13),(span,.1,.22)],g,'ray',10)
   self.line([(d*.13,.42,.055),(d*.20,.55,.09),(d*.26,.66,.13),(d*.29,.78,.20)],.058,'Skin')
   for i in range(3 if id!='nayra' else 1):
    x=.036+i*.08
    self.ribbon([(d*x,-.43,0),(d*(x+.08),-.73,-.05),(d*(x+.13),-1.03,-.14),(d*(x+.22),-1.37,.023+i*.09)],.027,'Membrane',tail)
  self.eye(.168,.44,.071,.035)
 def grazer(self,type):
  id=self.id; long=type=='longneck'; armor=type=='armor'; deer=type=='deer'; pred=type=='predator'; am=type=='amphi'
  tiny=id=='urrik'; low=pred or am or tiny; horse=id=='direhorse'; sx=.125 if (deer or horse) else .27 if armor and not tiny else .18 if low else .235
  h=.39 if tiny else .43 if am else .55 if pred else .64 if long or armor else .70
  rump=-.39;front=.37
  s=[(0,-.61,h*.91,sx*.30,sx*.35),(0,rump,h,sx*.91,sx*.82),(0,-.12,h,sx,sx*.92),(0,.12,h+.025,sx*.88,sx*.88),(0,.33,h+.075,sx*.83,sx*.80),(0,.50,h+.07,sx*.42,sx*.49)]
  self.tube(s,nu=48,nv=42,ridge=.087);self.organic_spots(s,150)
  if long:
   neck=[(0,.29,h+.037,sx*.72,sx*.71),(0,.49,h+.17,.139,.146),(0,.68,h+.36,.084,.096),(0,.78,h+.61,.064,.073),(0,.87,h+.91,.047,.060),(0,.96,h+1.01,.064,.061)]
   if id=='titan':neck=[(x,y,z+.08*(i/5),w*1.3,k*1.22) for i,(x,y,z,w,k) in enumerate(neck)]
  elif deer or horse:neck=[(0,.30,h+.03,sx*.83,.112),(0,.435,h+.16,.086,.103),(0,.53,h+.33,.057,.071),(0,.66,h+.44,.064,.067)]
  else:neck=[(0,.31,h+.10,sx*.83,sx*.72),(0,.49,h+.07,sx*.62,sx*.59),(0,.64,h+(.014 if pred else -.025),sx*.53,sx*.49),(0,.71,h-.035,sx*.44,sx*.37)]
  self.tube(neck,nu=32,nv=37);self.organic_spots(neck,50)
  _,Y,Z,W,_=neck[-1]
  self.jaws(0,Y,Z,W*(1.35 if armor else 1.21),.25 if am else .19 if armor or pred else .15,.15 if pred or am else .025,teeth=10 if pred or am else 2)
  tail=self.group('tail',(0,-.45,h),'y')
  tail_len=.51 if deer and id!='sailback' else .97 if armor else 1.38 if pred or long else .78
  self.tube([(0,-.43,h,sx*.66,sx*.62),(.012,-.68,h-.10,sx*.43,sx*.44),(.088,-tail_len*.66-.43,h-.30,sx*.22,sx*.22),(.18,-tail_len-.4,h-.23,.003,.003)],g=tail,nu=24,nv=36)
  if pred or long:self.ribbon([(.01,-.63,h-.04),(.095,-tail_len*.65-.43,h-.26),(.20,-tail_len-.44,h-.22)],.043,'Membrane',tail,axis=(0,0,1))
  for d in (-1,1):
   for i,yy in enumerate((-.38,.015,.34) if (long or pred or horse or id=='tharel') else (-.37,.34)):
    self.feet(d,sx*.69,yy,h+.035,h+.035,.045 if deer or horse else sx*(.41 if long or armor else .36),i,am,(-.18 if yy<0 else .028 if i%2 else .065))
   if id=='neravi':
    for j in range(5):
     p=(d*(.089+j*.047),Y-.11-j*.087,Z+.15+j*.049)
     self.line([p,(p[0]+d*.036,p[1]+.062,p[2]+.081),(p[0]+d*.047,p[1]+.089,p[2]+.147)],.018,'Lumen')
    self.line([(d*.049,Y-.023,Z+.025),(d*.098,Y-.105,Z+.17),(d*.179,Y-.276,Z+.27),(d*.34,Y-.52,Z+.404)],.031,'Keratin')
   elif armor and not tiny:
    self.line([(d*W*.67,Y+.041,Z+.102),(d*W*.86,Y+.19,Z+.14),(d*W*.68,Y+.26,Z+.29),(d*W*.37,Y+.235,Z+.48)],W*.49)
   else:
    for j in range(4 if horse or long else 2):
     self.line([(d*W*.70,Y-.025-j*.023,Z+.039),(d*(.105+j*.012),Y-.123-j*.059,Z+.14),(d*(.154+j*.014),Y-.29-j*.062,Z+.21)],.012,'Lumen' if j%2 else 'Keratin')
   for j in range(7):
    y=.35-j*.124;self.line([(d*sx*.33,y,h+sx*.76),(d*sx*.82,y-.048,h+sx*.38),(d*sx*.97,y-.079,h+sx*.08)],.006,'Lumen')
  if armor or id=='tharel':
   for i in range(7):
    y=.46-i*.143;r=(.76+.24*sin(pi*(i+1)/9))*sx
    self.plate(y,h+.04,r*1.23,.23, i)
   if not tiny:self.sails(0,.27,h+sx+.08,.19,.20,5)
  elif long or pred or id=='sailback':
   self.sails(0,.39,h+sx*.77,.158,.27 if id=='sailback' else .15,7)
 def plate(self,y,z,r,l,idx):
  def fn(u,v):
   a=(u-.5)*pi;L=(v-.46)*l*(.70+.32*cos(a));m=(sin(pi*v)*.27+.72)*r
   rr=m*(1+.04*cos(20*a+11*v))
   return (sin(a)*rr,y+L,z+cos(a)*rr+.028*sin(pi*v))
  self.patch(fn,30,16,'Keratin')
  self.line([tuple(V(fn(u,.94))+V((0,0,.002))) for u in (.04,.19,.37,.50,.63,.81,.96)],.005,'Lumen',nv=22,frame=(0,1,0))
  for direction in (-1,1):
   for j in range(3):
    u0=.5+direction*(.075+.12*j)
    pts=[]
    for v in (.18,.32,.44,.61,.86):
     p=V(fn(clamp(u0+direction*.047*sin(v*10+idx*.77+j)),v))
     p+=V((direction*.003,0,.003));pts.append(tuple(p))
    self.line(pts,.0031,'Nerve',nv=14,nu=5,frame=(0,1,0))
    for i in range(9):
     u=clamp(u0+.051*sin(i*2.9+j));v=.24+i*.063
     p=V(fn(u,v));p+=V((direction*.003,0,.0035));self.orb_small(p,.0034,'Pulse' if i%4==0 else 'Lumen')

 def fish(self,serp=False):
  id=self.id; flat=id in ('ribbonfish','lurserpent'); big=id in ('tharak','stormdrake','thraesk','lurserpent'); chain=id=='zherel'
  L=1.75 if serp else .75;w=.119 if serp else .102 if flat else .18
  s=[(.31 if serp else 0,-L,.05,.007,.008),(.26 if serp else 0,-L*.81,-.08,w*.29,w*.42),(-.13 if serp else 0,-L*.57,-.02,w*.62,w*.70),(-.27 if serp else 0,-L*.36,.05,w*.86,w*.85),(-.15 if serp else 0,-L*.15,.025,w,w),(0,.15,0,w*.87,w*1.15),(0,.39,0,w*.75,w*.78),(0,.52,.032,w*.37,w*.41)]
  if flat:s=[(x,y,z,a*.70,b*1.06) for x,y,z,a,b in s]
  self.tube(s,nu=38,nv=62,ridge=.075);self.organic_spots(s,130)
  self.jaws(0,.49,.034,w*.85,.22 if big else .14,.135 if big else .025,teeth=13 if big else 1)
  tail=self.group('tail',s[0][:3],'y')
  d0=s[0][0]
  for k in (-1,1):
   for d in (-1,1):
    g=self.group('wing'+('R' if d>0 else 'L')+str(k),(d*w*.65,.14*k,.04),'z',d)
    y=.20*k; span=.46 if id=='thraesk' else .29 if serp or id=='tharak' else .22
    self.wing(d,[(w*.72,y,.014),(.25,y-.10,.056),(span,y-.35,.13)],[(w*.73,y-.27,.005),(.25,y-.39,.025),(span,y-.35,.13)],g,'ray',4)
   pts=[(d0,-L,.055),(d0+.015,-L-.18,k*.15),(d0+.07,-L-.32,k*(.37 if not serp else .24))]
   self.ribbon(pts,.084 if not serp else .038,'Membrane',tail,axis=(0,0,1))
  if serp:
   for j in range(1,17):
    u=j/18;x,y,z,a,b=spline(s,u)
    self.sails(x,y,z+b*.88,.098,.14 if j>6 else .082,1)
    for d in (-1,1):
     if j%2:
      pts=[(x+d*a*.68,y,z+b*.54),(x+d*a*1.22,y-.08,z+.084),(x+d*(a+.072),y-.16,z+.135)]
      self.line(pts,.009,'Lumen')
    if chain and j%2:
     self.bell_cap(x,y,z+.07,.11, .09,'Body')
   if id=='lurserpent':self.line([(0,.39,.11),(.035,.61,.23),(.02,.82,.177)],.019,'Keratin');self.orb((.02,.82,.177),(.033,.042,.035),'Lumen')
  else:self.sails(0,.26,.148,.16,.24 if big else .14,2)
 def bell_cap(self,x,y,z,r,h,g):
  self.patch(lambda u,v:(x+r*sin(v*pi*.59)*cos(tau*u)*(1+.035*cos(15*tau*u)*v**4),y+r*sin(v*pi*.59)*sin(tau*u)*(1+.035*cos(15*tau*u)*v**4),z+h*cos(v*pi*.57)+.023*cos(15*tau*u)*v**7),60,26,'Membrane',g,True)
  for j in range(44):
   a=j*tau/44;p=(x+cos(a)*r*.955,y+sin(a)*r*.955,z-.035+.012*cos(j*1.92))
   self.orb_small(p,.013 if j%4==0 else .007,'Lantern' if j%4==0 else 'Pulse',g)
  self.patch(lambda u,v:(x+r*.97*v*cos(tau*u),y+r*.97*v*sin(tau*u),z-h*.19-.048*sin(pi*v)),46,11,'Skin',g)
  for j in range(16):
   angle=j*tau/16;pts=[(x+r*sin(v*pi*.59)*cos(angle),y+r*sin(v*pi*.59)*sin(angle),z+h*cos(v*pi*.57)+.004) for v in (.12,.30,.51,.74,.94)]
   self.line(pts,.008,'Nerve' if j%3 else 'Pulse',g,24,7,frame=(cos(angle+.8),sin(angle+.8),0))
 def jelly(self):
  id=self.id;r=.43 if id=='ceph' else .49;h=.30 if id=='abyssjelly' else .24
  self.bell_cap(0,0,.04,r,h,'Body')
  for i in range(22 if id=='nemeth' else 16):
   a=tau*i/22 if id=='nemeth' else tau*i/16;d=cos(a);e=sin(a)
   rr=r*(.83+.09*sin(i*71));L=(.58+.45*(.5+.5*sin(i*24)))*(1.13 if id=='abyssjelly' else 1)
   x=d*rr;y=e*rr; g=self.group('tendril'+str(i%8),(x,y,.01),'x',1 if i%2 else -1)
   path=[(x,y,-.005),(x*1.14-.07*e,y*1.14+.07*d,-L*.29),(x*1.02+.10*e,y*1.02-.10*d,-L*.55),(x*.75+.17*e,y*.75-.17*d,-L*.77),(x*.60,y*.60,-L)]
   if i%4==0:self.ribbon(path,.052 if id=='ceph' else .031,'Membrane',g)
   else:self.line(path,.010 if i%3==0 else .006,'Nerve' if i%3 else 'Pulse',g,38,7)
   for j in range(1,8):
    u=j/8;p=spline(path,u);self.orb_small(p,.007*(1-.37*u),'Lantern' if j in (2,6) and i%4==0 else 'Pulse',g)
   if i%3==0:
    for u in (.32,.59,.8):
     p=V(spline(path,u));tip=p+V((.10*e,.10*d,-.18))
     self.line([p,p.lerp(tip,.55)+V((.032*d,-.023*e,.022)),tip],.004,'Nerve',g,16,5)
   if i%2==0:
    p=spline(path,.975);self.orb_small(p,.013,'Lantern' if i%4==0 else 'Pulse',g)
  for i in range(8):
   a=tau*i/8;self.orb((.19*cos(a),.19*sin(a),-.01),(.059,.062,.041),'Lumen')
 def arthropod(self,type):
  id=self.id;bug=type=='bug'; turtle=type=='turtle'; vent=id=='ventcrab'; crawler=id=='crawler'
  h=.36 if bug else .49;w=.23 if bug else .39
  s=[(0,-.67,h,.016,.021),(0,-.49,h+.025,w*.68,.13),(0,-.17,h+.02,w,.18),(0,.11,h,w*.96,.16),(0,.36,h-.035,w*.64,.11),(0,.48,h-.055,w*.33,.073)]
  self.tube(s,nu=42,nv=45);self.organic_spots(s,95)
  for j in range(6):
   self.plate(.38-j*.16,h+.045,w*(.58+.41*sin(pi*(j+1)/8)),.24,j)
  headw=.12 if bug else .15
  self.jaws(0,.51,h-.05,headw,.17,.082,teeth=1 if turtle else 6)
  for d in (-1,1):
   for i,y in enumerate((-.40,-.15,.11,.32) if vent or id=='crystalcrab' else (-.32,.0,.32)):
    self.feet(d,w*.73,y,h*.96,h*.98,.072 if bug else .100,i,True,-.16+i*.11)
   for j in range(3):
    self.line([(d*headw*.76,.51,h+.021),(d*(.21+j*.034),.63,h+.13+j*.07),(d*(.27+j*.059),.76,h+.19+j*.093),(d*(.29+j*.08),.83,h+.16+j*.075)],.017,'Lumen' if j==2 else 'Keratin')
   if id in ('reefstrider','ventcrab','crystalcrab'):
    g=self.group('claw'+str(d),(d*.24,.37,h),'x',d)
    self.line([(d*.23,.29,h),(d*.42,.44,h-.12),(d*.49,.65,h-.15),(d*.35,.84,h-.18)],.081,'Keratin',g,26)
    self.line([(d*.48,.59,h-.15),(d*.56,.73,h-.16),(d*.47,.83,h-.18)],.065,'Keratin',g,20)
   if crawler:
    for j in range(6):
     y=.27-j*.115; self.ribbon([(d*.12,y,h+.12),(d*(.32+j*.022),y-.15,h+.55-j*.028),(d*(.59+j*.019),y-.42,h+.46-j*.035)],.043,'Membrane')
  if turtle:
   for j in range(13):
    X=(self.r.random()*2-1)*w*.76;Y=self.r.uniform(-.46,.35);Z=h+sqrt(max(.001,w*w-X*X))*.89
    C=self.r.uniform(.10,.25)
    for d in (-1,0,1):
     self.line([(X,Y,Z),(X+d*.04,Y+.028,Z+C*.54),(X+d*.09,Y+.047,Z+C)],.022,'Lumen')
     self.orb_small((X+d*.09,Y+.047,Z+C),.025,'Membrane')
  elif id in ('crystalcrab','beetle'):
   for j in range(12):
    X=self.r.uniform(-.13,.13);Y=self.r.uniform(-.44,.24);Z=h+w*.80;C=self.r.uniform(.05,.16)
    self.tube([(X,Y,Z,.028,.024),(X+.011,Y-.015,Z+C*.62,.041,.034),(X+.025,Y-.036,Z+C,.001,.001)],'Lumen',nu=5,nv=9,ridge=0,frame=(0,1,0))
 def remap(self, p):
  # Distinct silhouette proportions for closely related designs.
  x,y,z=p
  f={
   'moth':(.95,.61,1.18),'karveth':(.93,.88,1.20),'rilak':(1.13,.76,.83),
   'veltharon':(1.24,.99,1.17),'shadowkel':(.93,1.02,1.30),'gravethorn':(.88,.88,1.42),
   'skydragon':(1.18,1.21,.85),'sylath':(.93,1.16,.91),'urrik':(1.08,.86,.75),
   'sarnex':(.92,1.15,.88),'titan':(1.13,1.14,1.08),'direhorse':(.92,1.02,1.17),
   'nayra':(.91,.78,.72),'thalor':(1.1,.98,.91),'nimbora':(.92,1.16,.93),
   'veilkhar':(1.04,1.10,1.13),'tharak':(1.03,1.25,1.02),'ribbonfish':(.69,1.24,1.24),
   'reefstalker':(.84,.78,1.19),'kelith':(.66,.68,.90),'stormdrake':(1.07,1.12,.91),
   'thraesk':(1.25,1.09,1.27),'zherel':(.79,.96,1.32),'lurserpent':(.78,1.19,.83),
   'glassdrifter':(.91,.89,1.18),'abyssjelly':(1.09,1.09,.97),'ceph':(1.18,.98,.79),
   'beetle':(1.12,.79,.88),'coralbastion':(1.20,1.03,1.05),'ventcrab':(1.18,.83,.94),
   'crystalcrab':(1.12,.84,1.13)
  }.get(self.id,(1.,1.,1.))
  return (x*f[0],y*f[1],z*f[2])
 def finalize(self,col,anchor):
  objects=[]
  for g,(p,axis,sgn) in self.groups.items():
   p=self.remap(p)
   if not any(key[0]==g for key in self.buff):continue
   vs=[];fs=[];cs=[];uv=[];parts=[];slot=[]
   for (gr,k),(p0,f0,c0,u0) in self.buff.items():
    if gr!=g:continue
    start=len(vs);vs.extend(tuple(a-b for a,b in zip(self.remap(v),p)) for v in p0);cs.extend(c0);uv.extend(u0)
    fs.extend(tuple(a+start for a in f) for f in f0);slot.extend([len(parts)]*len(f0));parts.append(material(k))
   m=bpy.data.meshes.new(self.id+'_'+g);m.from_pydata(vs,[],fs);m.update()
   for ma in parts:m.materials.append(ma)
   for f,i in zip(m.polygons,slot):f.material_index=i;f.use_smooth=True
   attr=m.color_attributes.new(name='Pigment',type='FLOAT_COLOR',domain='POINT');attr.data.foreach_set('color',[n for v in cs for n in v]);m.color_attributes.active_color=attr
   tex=m.uv_layers.new(name='UVMap');tex.data.foreach_set('uv',[v for li in m.loops for v in uv[li.vertex_index]])
   o=bpy.data.objects.new(g,m);col.objects.link(o);o.parent=anchor;o.location=p;o['axis']=axis;o['sign']=sgn
   if axis!='none':
    j={'x':0,'y':2,'z':1}[axis];amp=sgn*(.21 if axis=='z' else .16)
    if axis=='z':amp=-amp
    if g.startswith('tendril'):amp=.115*(1 if int(g[7:])%2 else -1)
    for frame,factor in [(1,0),(13,1),(25,0),(37,-1),(49,0)]:
     if g.startswith('tendril'):factor=sin((frame-1)/48*tau-int(g[7:])*.56)
     o.rotation_euler[j]=amp*factor;o.keyframe_insert(data_path='rotation_euler',index=j,frame=frame,group='Locomotion')
    o.rotation_euler[j]=0
   objects.append(o)
  return objects

bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.frame_end=49;sc.render.fps=24
records=[]
for i,(id,zh,en,kind,base) in enumerate(rows):
 m=Fauna(id,palette(*pal[id]))
 if kind=='fly':m.flier()
 elif kind in ('float','jelly'):m.jelly()
 elif kind in ('whale','whalefly'):m.whale()
 elif kind in ('ray','rayfly'):m.ray()
 elif kind in ('bug','seacrab','turtle'):m.arthropod(kind)
 elif kind in ('fish','serpent','serpentfly'):m.fish(kind!='fish')
 else:m.grazer(kind)
 col=bpy.data.collections.new(f'{i+1:02d} | {en} · {zh}');sc.collection.children.link(col)
 anchor=bpy.data.objects.new(id,None);col.objects.link(anchor);anchor['species']=id;anchor['art_direction']=zh;anchor.empty_display_size=.12
 os=m.finalize(col,anchor)
 bpy.ops.object.select_all(action='DESELECT')
 for o in [anchor]+os:o.select_set(True)
 bpy.context.view_layer.objects.active=anchor;sc.frame_set(1)
 file=out/(id+'.glb')
 bpy.ops.export_scene.gltf(filepath=str(file),use_selection=True,export_extras=True,export_format='GLB',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_animation_mode='SCENE',export_force_sampling=True,export_texcoords=False)
 # Blender exports per-node clips. Bundle them into a single simultaneous locomotion clip.
 raw=file.read_bytes();n=struct.unpack_from('<I',raw,12)[0];meta=json.loads(raw[20:20+n]);rest=raw[20+n:]
 clips=meta.pop('animations',[])
 if clips:
  merged={'name':'Locomotion','channels':[],'samplers':[]}
  for c in clips:
   o=len(merged['samplers']);merged['samplers'].extend(c['samplers'])
   merged['channels'].extend(dict(ch,sampler=ch['sampler']+o) for ch in c['channels'])
  meta['animations']=[merged]
 for nd in meta['nodes']:
  if nd.get('name','').startswith('tendril'):nd.pop('rotation',None)
 for ma in meta['materials']:
  if ma['name'] in GLOW:
   kind=ma['name'];ma['emissiveFactor']=[round(v,5) for v in GLOW[kind]]
   ma.setdefault('extensions',{})['KHR_materials_emissive_strength']={'emissiveStrength':STRENGTH[kind]}
   if 'KHR_materials_emissive_strength' not in meta.setdefault('extensionsUsed',[]):meta['extensionsUsed'].append('KHR_materials_emissive_strength')
 meta['asset'].setdefault('extras',{}).update({'species':id,'source':'PANDORA Fauna / Blender'})
 k=json.dumps(meta,separators=(',',':')).encode();k+=b' '*(-len(k)%4)
 file.write_bytes(struct.pack('<5I',0x46546c67,2,20+len(k)+len(rest),len(k),0x4e4f534a)+k+rest)
 tests=sum(sum(len(f.vertices)-2 for f in o.data.polygons) for o in os)
 records.append({'id':id,'name':en,'name_zh':zh,'family':kind,'bytes':file.stat().st_size,'triangles':tests,'nodes':len(os),'path':f'assets/models/{id}.glb'})
 anchor.location=((i%7)*4,(i//7)*-3.9,0)
 print('MODEL',id,tests,file.stat().st_size,flush=True)
# source scene arranged as a gallery; individual GLBs exported at original game origin.
bpy.ops.object.select_all(action='DESELECT');sc.frame_set(1)
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  from mathutils import Quaternion
  area.spaces.active.region_3d.view_location=(12,-9,.25)
  area.spaces.active.region_3d.view_rotation=Quaternion((.90,.39,.08,.055)).normalized()
  area.spaces.active.region_3d.view_distance=33
  area.spaces.active.shading.color_type='VERTEX'
  area.spaces.active.overlay.show_floor=False
def animate_glow(scene):
 for i,kind in enumerate(('Nerve','Pulse','Lantern')):
  ma=bpy.data.materials.get(kind)
  if not ma:continue
  node=ma.node_tree.nodes.get('Principled BSDF')
  channel=node.inputs['Emission Strength'];base=channel.default_value
  for frame in range(1,50,3):
   t=(frame-1)/48*tau
   w=(.77+.23*sin(t+i*1.82)) if kind!='Pulse' else (.53+.67*max(0,sin(t+i*1.82))**3)
   channel.default_value=base*w
   channel.keyframe_insert(data_path='default_value',frame=frame,group='Bioluminescence')
 scene.frame_set(1)

animate_glow(sc)
bpy.ops.wm.save_as_mainfile(filepath=str(folder/'Pandora_Fauna.blend'),compress=True)
(out/'manifest.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
