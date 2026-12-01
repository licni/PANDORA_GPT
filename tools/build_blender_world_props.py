from pathlib import Path
import sys
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
here=Path(__file__).resolve().parent
helper=Path(args[0]) if args else (here/'build_blender_fauna.py' if (here/'build_blender_fauna.py').is_file() else here/'build_fauna.py')
source=helper.read_text()
scope=source[:source.index('root=Path')]+source[source.index('tau=2*pi'):source.index('rows=re.findall')]+source[source.index('GLOW='):source.index('bpy.ops.wm.read_factory_settings(use_empty=True)')]
exec(compile(scope,str(helper),'exec'))
out=Path(args[1]).resolve() if len(args)>1 else here/'Pandora_World'
models=out/'models';models.mkdir(parents=True,exist_ok=True)
_base_material=material
def material(kind):
 existed=kind in materials
 m=_base_material(kind)
 if not existed and kind in ('Steel','Rust','Glass','Slate','BarkLight','WaterTrace','WetWater'):
  p=m.node_tree.nodes.get('Principled BSDF')
  p.inputs['Metallic'].default_value={'Steel':.48,'Rust':.17,'Glass':.25,'Slate':.065,'WaterTrace':.08}.get(kind,.0)
  p.inputs['Roughness'].default_value={'Steel':.38,'Rust':.72,'Glass':.24,'Slate':.65,'WetWater':.28,'WaterTrace':.27}.get(kind,.62)
  if kind in ('WaterTrace','WetWater'):
   m['renderMaterial']=6;m['em']=.28 if kind=='WaterTrace' else .14
   p.inputs['Emission Color'].default_value=(.083,.37,.58,1);p.inputs['Emission Strength'].default_value=.49 if kind=='WaterTrace' else .10
  else:
   n=m.node_tree.nodes;links=m.node_tree.links
   src=n.new('ShaderNodeTexCoord');noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=63;noise.inputs['Detail'].default_value=4.3
   bump=n.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.010;bump.inputs['Strength'].default_value=.39
   links.new(src.outputs['Object'],noise.inputs['Vector']);links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],p.inputs['Normal'])
 return m
SPEC=[
 ('lifetree','生命之樹','Tree of Life','forest'),
 ('buttresstree','板根巨木','Buttress Giant','forest'),
 ('rootbridge','天然樹根橋','Root Bridge','forest'),
 ('vinecurtain','垂枝光藤','Hanging Vines','forest'),
 ('mossboulder','苔岩','Moss Boulder','forest'),
 ('mushroomlog','菌菇倒木','Fungal Log','forest'),
 ('basalt','玄武岩柱','Basalt Columns','waterfall'),
 ('rivenarch','侵蝕石拱','Eroded Arch','waterfall'),
 ('waterfall','分流瀑布','Braided Falls','waterfall'),
 ('cascade','岩階溪流','Stepped Cascade','waterfall'),
 ('crystalvein','晶脈岩','Crystal Vein','waterfall'),
 ('tidepool','潮池岩盆','Tidal Pool','coast'),
 ('driftwood','海岸浮木','Driftwood','coast'),
 ('seastack','海蝕岩柱','Sea Stack','coast'),
 ('shellbank','貝殼礫灘','Shell Bank','coast'),
 ('shipwreck','肋骨沉船','Ribbed Shipwreck','wreck'),
 ('anchor','鏽蝕船錨','Rusted Anchor','wreck'),
 ('cargo','沉沒貨櫃','Sunken Cargo','wreck'),
 ('mechwreck','藤蔓覆蓋的廢棄機甲','Overgrown Mech','relic'),
 ('relicgate','被樹根撐開的遺跡門','Rootbound Gate','relic'),
 ('cables','斷纜與殘骸','Broken Cables','relic'),
 ('ventcluster','深海熱泉群','Hydrothermal Vents','wreck')
]
class Prop(Fauna):
 def __init__(self,id):
  super().__init__('env_'+id,palette('292f36','857d75','76cfb1'))
  self.type=id
 def color(self,p,k,u,v):
  if k in GLOW:return super().color(p,k,u,v)
  x,y,z=p;n=noise_vector(V((x*7+11,y*7+14,z*7+31))).x
  f=noise_vector(V((x*41+15,y*39+24,z*43+8))).y
  waves=.5+.5*sin(z*42+2.4*sin(x*21+y*13)+2.7*n)
  palette0={
   'Keratin':('222833','8f8478'),'Skin':('1b2725','806451'),
   'Mouth':('192619','698445'),'Membrane':('1b4871','72d2dc'),
   'Slate':('1d2330','8096a5'),'Rust':('2a2020','c07142'),
   'Steel':('1c2e37','80989a'),'Glass':('0a1923','498c9a'),'Sand':('42352d','b3a386'),
   'BarkLight':('36271c','a78763'),'Bone':('49352c','c8a892'),
   'WetWater':('12344c','6cc3d4'),'WaterTrace':('33657c','98d7e2')
  }
  a,b=map(rgb,palette0.get(k,('1d2d27','729565')))
  w=clamp(.42+.42*n+.18*f+.22*waves)
  if k=='Rust':w=clamp(w+.16*sin(x*19-y*11)**3)
  if k=='Steel':w=clamp(w+.11*sin(z*210)**5)
  if k=='Membrane':w=clamp(w+.18*sin(x*180+z*9)**7)
  if k=='Mouth':w=clamp(w+.32*z)
  c=lerp(a,b,w)
  return (*c,1)
 def box(self,o,s,k='Steel',a=0,g='Body',skew=0):
  o=V(o);d=V((cos(a),sin(a),0));w=V((-sin(a),cos(a),0));up=V((0,0,1))
  rough=k in ('Steel','Rust') and min(s)>.056
  grid=5 if rough else 1
  def pt(x,y,z):
   if rough:
    def dent(a,b,c):return .037*sin(a*4.8+b*6.4+c*7.)*max(0,1-b*b)*max(0,1-c*c)
    x,y,z=x+dent(x,y,z),y+dent(y,z,x),z+dent(z,x,y)
   return o+d*(x*s[0]+skew*z*s[0])+w*(y*s[1])+up*(z*s[2])
  for sign in (-1,1):
   self.patch(lambda u,v:pt(sign,2*u-1,2*v-1),grid,grid,k,g,sign<0)
   self.patch(lambda u,v:pt(2*u-1,sign,2*v-1),grid,grid,k,g,sign>0)
   self.patch(lambda u,v:pt(2*u-1,2*v-1,sign),grid,grid,k,g,sign<0)
 def beam(self,a,b,w,k='Steel',nu=9,g='Body',rib=.035):
  A=V(a);B=V(b);p=A.lerp(B,.5);frame=(0,1,0) if abs((B-A).normalized().x)>.85 else (1,0,0)
  self.tube([(*A,w,w),(*p,w*.97,w*.99),(*B,w*.92,w*.90)],k,g,nu,12,rib,frame)
 def rock(self,p,s,k='Keratin',spikes=.17,a=0,n=0):
  x,y,z=p;sx,sy,sz=s
  def fn(u,v):
   A=u*tau;B=pi*v
   n=noise_vector(V((cos(A)*sin(B)*2.9+17+n0,sin(A)*sin(B)*2.9+25,cos(B)*2.9+8))).x
   e=1+spikes*(sin(A*5+B*7)*.34+cos(A*11-B*6)*.21+n*1.35)
   U=sx*cos(A)*sin(B)**.7*e;W=sy*sin(A)*sin(B)**.79*e
   return (x+cos(a)*U-sin(a)*W,y+sin(a)*U+cos(a)*W,z+sz*cos(B)*e+.10*sx*sin(A*3)*sin(B))
  n0=n
  self.patch(fn,30,23,k,'Body',True)
 def leaf(self,o,a,l,w,high=0,k='Mouth',g='Body',detail=False):
  o=V(o);D=V((cos(a),sin(a),0));N=V((-sin(a),cos(a),0))
  def fn(u,v):
   b=sin(v*pi)**.7; q=2*u-1
   return o+D*(l*v)+N*(q*w*b*(1+.13*sin(v*44+a)))+V((0,0,high*v+.19*l*sin(v*pi)+.13*w*q*q*b))
  self.patch(fn,7 if detail else 3,19 if detail else 8,k,g,True)
  if detail:
   self.line([fn(.5,v)+V((0,0,.002)) for v in (.01,.25,.52,.78,.98)],.007,'Nerve' if k!='Mouth' else 'Skin',g,16,5,frame=(0,0,1))
   for j in range(4):
    v=.25+j*.15
    for d in (-1,1):
     self.line([fn(.5,v),fn(.5+d*.22,v+.07),fn(.5+d*.42,v+.12)],.0035,'Lumen' if k!='Mouth' else 'Skin',g,7,5,frame=(0,0,1))
 def sprigs(self,p,s=1,n=5,glow=False,g='Body'):
  for j in range(n):
   a=j*2.39996+self.r.uniform(-.65,.65)
   self.leaf(p,a,s*self.r.uniform(.13,.34),s*self.r.uniform(.026,.075),s*self.r.uniform(.03,.19),'Mouth' if not glow or j%4 else 'Membrane',g,detail=False)
 def bark(self,pts,radii,k='Skin',g='Body'):
  pts=[V(p) for p in pts]
  def surface(u,t,add=0):
   p=V(spline(pts,t));d=(V(spline(pts,min(1,t+.002)))-V(spline(pts,max(0,t-.002)))).normalized()
   side=V((1,0,0)) if abs(d.x)<.87 else V((0,1,0));side=(side-d*side.dot(d)).normalized();high=d.cross(side)
   A=u*tau;radius=spline([(r,) for r in radii],t)[0]
   q=max(.005,radius)*(1+.10*sin(A*11+t*14)+.16*cos(A*7+sin(t*4.1))+.058*sin(A*24-t*11))+add
   return p+(side*cos(A)+high*sin(A))*q
  self.patch(surface,36,42,k,g,True)
  for j in range(11):
   pts2=[surface(j/11+.016*sin(t*6+j),t,.005) for t in (.018,.15,.33,.48,.66,.81,.99)]
   self.line(pts2,radii[0]*.037,('Nerve' if j in (2,5,7) else 'Skin') if self.type=='lifetree' else 'BarkLight',g,22,5)
  return surface
 def trunk(self,life=False):
  H=4.9 if life else 5.6
  o=[(0,0,-.12),(-.22,.04,H*.25),(.14,.15,H*.49),(.44,-.13,H*.72),(.27,.04,H)]
  self.bark(o,[.72,.46,.46,.32,.055])
  for j in range(8 if life else 6):
   a=j*2.39996;r=self.r.uniform(1.5,2.8);X=cos(a)*r;Y=sin(a)*r
   self.bark([(0,0,.93),(X*.32,Y*.32,.40),(X*.64,Y*.64,.245),(X,Y,-.08)],[.36,.24,.119,.032])
   for i in range(4):
    p=(X*(.40+i*.15),Y*(.40+i*.15),.37-i*.055)
    self.sprigs(p,.65+i*.1,5,i%3==0)
  for j in range(12):
   a=j*2.39996;X,Y=cos(a),sin(a);h=H*(.44+.32*(j%5)/5);L=self.r.uniform(1.23,2.75)*(1.05 if life else .90)
   branch=[(.17,0,h),(.12+X*.42,Y*.42,h+.29),(X*L*.58,Y*L*.57,h+.73),(X*L,Y*L,h+(.63 if life else 1.3))]
   self.bark(branch,[.22,.17,.10,.037])
   for m in range(4):
    start=V(spline(branch,.32+m*.18));b=a+(-1)**m*(.55+.09*m);r=self.r.uniform(.33,.89)
    tip=start+V((r*cos(b),r*sin(b),self.r.uniform(.22,.73)))
    self.line([start,start.lerp(tip,.5)+V((0,0,.11)),tip],.061,'BarkLight' if life else 'Skin',nv=18,nu=8)
    for l in range(14 if life else 23):
     u=l*2.39996;rr=self.r.uniform(0,1 if life else 1.05);p=tip+V((rr*.54*cos(u),rr*.54*sin(u),self.r.uniform(-.075,.27)))
     self.leaf(p,u,self.r.uniform(.24,.51),self.r.uniform(.046,.10),self.r.uniform(-.12,.18),'Membrane' if life and l%3!=0 else 'Mouth')
    if life:
     for k in range(3):
      p=tip+V((cos(k*2.4)*.18,sin(k*2.4)*.18,0));L0=self.r.uniform(.35,1.68)
      pts=[p,p+V((.07,.05,-L0*.34)),p+V((.21*cos(k),.13,-L0*.72)),p+V((.12*cos(k),.17,-L0))]
      self.line(pts,.012,'Pulse' if (m+k)%3 else 'Nerve',nv=23,nu=6)
      for t in (.35,.62,.83,1):
       self.orb_small(spline(pts,t),.019 if t==1 else .011,'Lantern' if k==0 else 'Nerve')
  if life:
   for i in range(9):
    a=i*tau/9
    p=[(.36*cos(a),.36*sin(a),.44),(.44*cos(a+.4),.44*sin(a+.4),1.11),(.50*cos(a+.76),.50*sin(a+.76),2.1),(.38*cos(a+1.1),.38*sin(a+1.1),3.21)]
    self.line(p,.018,'Pulse',nv=38,nu=6)
 def drift(self,fungal=False):
  self.bark([(-1.87,0,.16),(-.97,.11,.21),(.06,.14,.30),(1.28,.10,.31),(1.85,-.16,.16)],[.055,.16,.33,.27,.17],k='Skin' if fungal else 'BarkLight')
  for j in range(8):
   s=self.r.uniform(-1.64,1.42);e=self.r.choice((-1,1));l=self.r.uniform(.26,1.07)
   p=[(s,.09,.22),(s+.13,e*l*.34,.34),(s+.23,e*l*.60,.30+self.r.uniform(0,.28)),(s+.32,e*l,.46+self.r.uniform(-.09,.27))]
   self.line(p,.12,'BarkLight',nv=23,nu=9)
  X,Y,Z=1.87,-.161,.16
  for j in range(6):
   r=.023+.025*j
   self.line([(X+.006,Y+r*cos(i*tau/24),Z+r*sin(i*tau/24)) for i in range(25)],.004,'Skin' if j%2 else 'Bone',nv=43,nu=5,frame=(1,0,0))
  for i in range(18):
   x=self.r.uniform(-1.7,1.7);y=self.r.uniform(-.23,.31)
   if fungal:
    h=self.r.uniform(.08,.42);r=self.r.uniform(.065,.17);p=(x,y,.24+h)
    self.beam((x,y,.23),p,.022,'Skin')
    self.patch(lambda u,v:(x+r*cos(u*tau)*sin(v*pi*.53),y+r*sin(u*tau)*sin(v*pi*.53),p[2]+r*.52*cos(v*pi*.72)),23,10,'Membrane','Body',True)
    for j in range(9):
     a=j*tau/9;self.line([p,(x+r*.62*cos(a),y+r*.62*sin(a),p[2]+r*.20),(x+r*cos(a),y+r*sin(a),p[2]-.012)],.005,'Nerve',nv=8,nu=5)
   elif i%3==0:self.sprigs((x,y,.14),.60)
 def vines(self):
  for j in range(17):
   x=(j-8)*.19;L=self.r.uniform(.65,1.42)
   pts=[(x,.04*sin(j),1.57),(x+.11*sin(j),.07,1.57-L*.28),(x+.15*cos(j),-.11,1.57-L*.68),(x+.11*sin(j*2),.02,1.57-L)]
   group=self.group('vine'+str(j%4),(0,0,1.57),'x',1 if j%2 else -1)
   self.line(pts,.017,'Skin',group,22,6)
   for k in range(6):
    p=spline(pts,.10+.16*k)
    self.leaf(p,k*2.14+j,.19+(k%2)*.15,.055,-.10,'Membrane' if k%3==0 else 'Mouth',group)
    if k%2==0:self.orb_small(p,.014,'Nerve',group)
 def bridge(self):
  for j in range(8):
   y=(j-3.5)*.113;pts=[(-2.6,y*2.3,.05),(-1.72,y,.49),(-.62,y,.76),(.45,y,.77),(1.62,y,.52),(2.62,y*1.9,.04)]
   self.bark(pts,[.22,.115,.105,.11,.128,.18])
  for j in range(16):
   x=-2.4+.31*j;z=.75-.095*x*x
   self.bark([(x,-.52,z-.024),(x,.00,z+.04),(x+.10,.56,z-.06)],[.061,.056,.041])
   if j%4==0:self.sprigs((x,.48,z),.72,n=8,glow=True)
 def cliffs(self,style):
  if style=='basalt':
   for i in range(29):
    a=i*2.39996;d=self.r.uniform(.05,1.35);x,y=d*cos(a),d*sin(a);h=self.r.uniform(.24,1.85)*(.7+.3*cos(d));r=self.r.uniform(.12,.28)
    pts=[(x,y,-.13,r*1.15,r*1.15),(x,y,h*.24,r,r),(x+.04,y,h*.77,r*.99,r*.98),(x+.021,y-.01,h,r*.97,r*.96),(x+.021,y-.01,h+.01,.005,.005)]
    self.tube(pts,'Slate',nu=6,nv=23,ridge=.08)
    if i%4==0:self.sprigs((x+.021,y-.01,h),.56,4)
  elif style=='rivenarch':
   for j in range(20):
    a=j*pi/19;X=cos(a)*1.64;Z=sin(a)*1.92
    self.rock((X,.12*sin(j*3.7),Z),(.43+self.r.random()*.15,.42+self.r.random()*.29,.39+self.r.random()*.16),'Keratin',.37,a=a,n=j)
    if j%3==0:self.sprigs((X,.1,Z+.34),.7)
  elif style=='seastack':
   for i in range(7):
    z=i*.59
    self.rock((.14*sin(i),.10*cos(i),z),(.97-i*.079,.81-i*.074,.53),'Slate' if i%2 else 'Keratin',.26,a=i*.21,n=i)
   for i in range(8):
    a=i*2.4;self.rock((cos(a)*.88,sin(a)*.69,.08),(.37,.25,.28),'Bone' if i%3==0 else 'Keratin',a=a,n=i)
  elif style=='tidepool':
   self.rock((0,0,-.29),(1.44,1.05,.34),'Slate',.12)
   self.patch(lambda u,v:(1.09*v*cos(u*tau),.77*v*sin(u*tau),.036+.008*sin(v*61+u*31)),72,23,'Membrane','Body',True)
   for i in range(19):
    a=i*tau/19;r=1.03+.16*sin(i*2)
    self.rock((cos(a)*r,sin(a)*r*.75,.08+sin(i*3)*.036),(.31,.25,.16+(.05 if i%3==0 else 0)),'Keratin',.27,a=a,n=i)
    if i%3==0:self.sprigs((cos(a)*r,sin(a)*r*.75,.22),.36)
  elif style=='crystalvein':
   for i in range(6):self.rock((.43*cos(i*2.4),.41*sin(i*2.4),.13),(.31,.34,.29),'Slate',.25,n=i)
   for i in range(15):
    a=i*2.4;r=self.r.uniform(.10,.73);h=self.r.uniform(.29,1.10);X,Y=cos(a)*r,sin(a)*r
    q=.09+self.r.random()*.037
    self.tube([(X,Y,.15,q,q),(X+.12*cos(a),Y+.12*sin(a),h*.67,q*.88,q*.89),(X+.31*cos(a),Y+.31*sin(a),h,.0007,.0007)],'Membrane',nu=5,nv=8,ridge=0)
    self.line([(X,Y,.26),(X+.23*cos(a),Y+.23*sin(a),h*.82),(X+.31*cos(a),Y+.31*sin(a),h)],.011,'Pulse',nv=13,nu=5)
  else:
   for i in range(10):
    a=i*2.39996;d=self.r.uniform(.04,1.1)
    x,y=d*cos(a),d*sin(a);s=self.r.uniform(.22,.66)
    self.rock((x,y,.14),(.71*s,.91*s,.56*s),'Keratin' if i%2 else 'Mouth',.34,n=i)
    for j in range(4):self.sprigs((x+.14*cos(j),y+.13*sin(j),.22+s*.36),.40+j*.013,4,j%3==0)
 def water(self,cascade=False):
  D=2.9 if cascade else 1.23;H=.88 if cascade else 2.65
  for j in range(9):
   w=.25-.10*(j%3)/3;cx=(j-4)*.185
   def sheet(u,v):
    side=2*u-1
    y=D*v if cascade else .33*v+.87*v**4
    z=H*(1-v) if not cascade else H*(1-v)**1.4+.16*sin(v*pi*5)*(1-v)
    return V((cx+side*w/2+.043*sin(v*9+j),y+.018*sin(j+v*22+u*4),.09+z+.016*cos(u*15+v*51)))
   self.patch(sheet,12,78,'WetWater','Body',True)
   for i in range(3):
    u=(i+.39)/3
    self.line([sheet(u,t/12)+V((0,.016,.017)) for t in range(13)],.006+(.007 if i==1 else 0),'WaterTrace',nv=60,nu=5,frame=(1,0,0))
  for j in range(11):
   a=j*2.39996
   self.rock((.87*cos(a),D-.30+.45*sin(a),-.035),(.38,.24,.19),'Slate',.21,n=j)
  for j in range(34):
   x=self.r.uniform(-.82,.82);y=self.r.uniform(D-.16,D+.65);z=self.r.uniform(.08,.24)
   self.orb_small((x,y,z),self.r.uniform(.020,.053),'Lumen')
  if cascade:
   for j in range(6):
    y=j*.47
    for d in (-1,1):self.rock((d*.80,y,.62*(1-y/D)),(.37,.44,.25),'Keratin',.22,n=j)
 def shells(self):
  for i in range(22):
   a=i*2.4;r=self.r.uniform(.13,1.28);x,y=r*cos(a),r*sin(a)*.62;z=.015
   if i%3==0:
    W=self.r.uniform(.09,.21)
    for d in (-1,1):
     def f(u,v):
      A=(u-.5)*pi*.90;R=v*W*(1+.05*cos(41*A))
      return (x+R*cos(A+a),y+R*sin(A+a),z+d*(.08*W+.32*W*sin(v*pi)*cos(A)+.09*W*cos(A*39)*sin(v*pi)))
     self.patch(f,32,17,'Bone','Body',d<0)
   else:self.rock((x,y,-.01),(.16,.10,.075),'Bone' if i%5 else 'Sand',.15,n=i)
 def wreck(self):
  # Longitudinal axes: x across the hull, y fore-aft, z up.
  def profile(y):
   t=(y+2.45)/5.14
   return (.88*max(0,sin(pi*t))**.59+.10,.72-.24*t+.36*t**5)
  def hull(y,q,d):
   w,h=profile(y)
   return V((d*w*sin(q*pi*.48),y,.07+h*(1-cos(q*pi*.50))))
  for d in (-1,1):
   for j in range(12):
    for k in range(7):
     if ((d==1 and j in (4,5,6,7) and k>=2) or (d<0 and j in (8,9) and k in (3,4,5)) or (j+k*11)%17==10):continue
     ya=-2.43+j*.425;qa=k/7;w=self.r.uniform(.013,.051)
     def panel(u,v):
      yy=ya+.411*u+.014*sin(v*8+j);qq=qa+.142*v;P=hull(yy,qq,d)
      return P+V((w*sin(v*pi)*d,0,.019*cos(u*6+k)*sin(v*pi)))
     self.patch(panel,9,8,'Rust' if self.r.random()<.62 else 'Steel','Body',d==1)
     for n in (0.10,.45,.83):
      p=panel(n,.90)+V((d*.007,0,.012));self.orb_small(p,.018,'Rust')
   for j in range(12):
    y=-2.28+j*.422
    pts=[hull(y,q,d)+V((-d*.025,0,.014)) for q in (.025,.19,.38,.57,.74,.91,1.)]
    self.line(pts,.054,'Steel',nv=28,nu=10)
   for q in (.10,.44,.77,1):
    self.line([hull(-2.42+i*.396,q,d) for i in range(13)],.035,'Rust',nv=62,nu=8,frame=(1,0,0))
  for j in range(13):
   y=-2.05+j*.325;W,H=profile(y)
   self.beam((-W*.94,y,.08+H),(W*.94,y,.08+H),.049,'Rust')
   if not 5<=j<=9:
    for d in (-1,1):self.box((d*W*.52,y,.09+H),(W*.48,.143,.022),'Rust' if j%2 else 'Steel')
  for k in range(6):
   angle=k*.85
   self.box((.13*cos(angle),-1.41+.08*k,.79+.072*k),(.42,.31,.041),'Steel',.12,skew=.2)
  self.beam((-.2,1.17,.57),(-.52,1.51,2.13),.052,'Rust',11)
  self.beam((-.55,1.46,1.87),(.57,2.07,1.74),.031,'Steel')
  self.tube([(-.52,1.51,2.13,.03,.03),(-.36,1.85,1.63,.02,.02),(.18,2.11,.98,.019,.019)],'Rust',nu=8,nv=21)
  for i in range(23):
   y=self.r.uniform(-2.2,2.4);d=self.r.choice((-1,1));p=hull(y,self.r.uniform(.71,1),d);self.sprigs(p,.82,7,i%2==0)
   if i%3==0:self.polycolon(p,.72)
 def polycolon(self,p,k=1):
  p=V(p)
  for j in range(6):
   a=j*2.39996;L=self.r.uniform(.08,.23)*k
   q=p+V((cos(a)*L*.65,sin(a)*L*.65,L*.97))
   self.line([p,p.lerp(q,.5)+V((0,0,.03)),q],.022*k,'Membrane',nv=11,nu=6)
   self.orb_small(q,.015*k,'Pulse')
 def mech(self):
  # Nonfunctional environmental wreck, bent hatch and missing panels.
  self.box((0,-.11,1.39),(.62,.42,.40),'Steel',.13,skew=.24)
  self.box((.10,-.03,1.81),(.49,.40,.22),'Rust',.13,skew=.43)
  self.box((.09,.44,1.66),(.43,.088,.26),'Glass',.13,skew=-.34)
  for j in range(5):
   self.box((-.30+j*.167,.54,1.52+j*.025),(.022,.017,.17),'Rust',.13,skew=.14)
  for j in range(7):self.box((-.45+j*.14,-.48,1.80),(.054,.15,.045),'Rust',.13)
  for j in range(20):
   x=-.41+(j%10)*.091;y=.24 if j<10 else -.34
   self.orb_small((x,y,2.034-(.027 if j%2 else 0)),.026,'Rust' if j%3 else 'Steel')
  self.patch(lambda u,v:(-.33+u*.45,.512+.019*sin(u*11)-v*.09,1.81-.20*u+.03*v),16,7,'Rust','Body',True)
  self.line([(-.36,.545,1.88),(-.11,.565,1.79),(-.04,.558,1.685),(.21,.520,1.57)],.008,'Steel',nv=24,nu=5)
  for j in range(11):
   t=j/10
   self.line([(-.45+.90*t,-.28,1.993),(-.48+.94*t,-.12,2.02),(-.5+.98*t,.13,2.032)],.009,'Rust',nv=8,nu=5)

  for d in (-1,1):
   joint=(d*.56,-.11,1.48);elbow=(d*1.01,.01,1.01 if d<0 else 1.19);tip=(d*1.36,.39,.24 if d<0 else .59)
   self.beam(joint,elbow,.14,'Steel',12);self.beam(elbow,tip,.105,'Rust',12)
   self.box((d*.75,-.05,1.53),(.25,.25,.16),'Rust',d*.14,skew=d*.32)
   self.box((d*1.12,.06,(elbow[2]+tip[2])*.53),(.17,.18,.29),'Steel',d*.55,skew=d*.45)
   self.orb(elbow,(.18,.18,.18),'Rust')
   hip=(d*.42,-.21,1.14);knee=(d*.68,.24,.64 if d<0 else .72);foot=(d*.81,.62 if d<0 else -.04,.18)
   self.beam(hip,knee,.128,'Steel',12);self.beam(knee,foot,.105,'Rust',12)
   self.box((d*.64,.18,.72),(.18,.19,.26),'Steel',d*.21,skew=d*.28)
   self.box((foot[0],foot[1]+.09,.115),(.22,.32,.12),'Rust',d*.18)
   for j in range(3):self.box((foot[0]+.14*(j-1),foot[1]+.34,.092),(.046,.108,.062),'Steel',d*.19)
   for j in range(4):
    p=[(d*.32,-.20+j*.08,1.68),(d*.58,-.46+j*.05,1.51),(d*.83,-.21+j*.057,.85),(d*(.88+.037*j),.03,.16)]
    self.line(p,.017,'Rust' if j%2 else 'Steel',nv=32,nu=7)
   for j in range(7):
    x=d*(.29+j*.09);p=[(x,-.14,1.99-.07*j),(x+d*.05,.15,1.84-.06*j),(x+d*.13,.46,1.21-.05*j),(x+d*.15,.57,.18)]
    self.line(p,.021,'Skin',nv=35,nu=6)
    for i in range(4):
     P=spline(p,.12+i*.202);self.sprigs(P,.80,6,True)
  for j in range(20):
   a=j*2.39996;r=self.r.uniform(.28,1.19)
   self.sprigs((r*cos(a),r*sin(a),.13),.96,6,j%4==0)
  for j in range(8):self.polycolon((self.r.uniform(-.45,.45),self.r.uniform(-.25,.20),1.97),.67)
 def gate(self):
  for d in (-1,1):
   self.box((d*.86,0,.75),(.23,.26,.84),'Slate',d*.07,skew=d*.18)
   self.box((d*.67,-.02,1.52),(.40,.31,.18),'Steel',.11,skew=d*.20)
   self.box((d*.93,-.25,1.04),(.10,.045,.45),'Rust')
   for i in range(3):
    p=[(d*(1.34+.12*i),.3,-.03),(d*.88,.34,.46),(d*.59,.32,1.19),(d*.33,.24,1.74),(d*.13,.07,1.61)]
    self.bark(p,[.19,.16,.09,.067,.034]);self.sprigs(spline(p,.64),.70,7,True)
   for j in range(4):self.orb_small((d*.93,-.304,.72+j*.15),.022,'Nerve')
  self.box((-.065,.35,1.81),(.87,.14,.086),'Rust',.15,skew=-.32)
 def debris(self,id):
  if id=='anchor':
   self.beam((0,0,.10),(.04,0,1.46),.069,'Rust',12)
   self.beam((-.40,.03,1.11),(.44,.03,1.11),.066,'Rust',12)
   for d in (-1,1):
    self.line([(0,0,.19),(d*.29,.05,.02),(d*.59,.03,.20),(d*.80,.04,.66)],.133,'Rust',nv=34,nu=13)
    self.box((d*.65,.03,.43),(.18,.13,.18),'Rust',.21,skew=d*.32)
   self.line([(.041+.14*cos(i*tau/32),0,1.54+.14*sin(i*tau/32)) for i in range(33)],.035,'Steel',nv=45,nu=9,frame=(0,1,0))
   for i in range(10):self.polycolon((self.r.uniform(-.51,.49),self.r.uniform(-.08,.08),.15),.64)
  elif id=='cargo':
   self.box((0,0,.41),(.58,.85,.42),'Steel',skew=-.11)
   for d in (-1,1):
    for j in range(15):
     y=-.81+j*.114
     self.box((d*.581,y,.43),(.026,.025,.351),'Rust' if j%3 else 'Steel',skew=-.12)
    for i in range(4):self.box((d*.57,-.87,.08+i*.21),(.081,.055,.048),'Rust')
   for j in range(7):self.box((-.42+.14*j,-.875,.44),(.047,.036,.28),'Rust')
   self.box((.14,-1.14,.04),(.34,.31,.048),'Steel',.35)
   for i in range(9):self.polycolon((self.r.uniform(-.51,.51),self.r.uniform(-.79,.79),.84),.64)
  elif id=='ventcluster':
   for i in range(12):
    a=i*2.4;D=self.r.uniform(.07,1.01);x,y=cos(a)*D,sin(a)*D;h=self.r.uniform(.18,1.63);r=self.r.uniform(.11,.26)
    self.tube([(x,y,-.08,r,r),(x,y,h*.34,r*.90,r*.86),(x+.07,y+.03,h*.88,r*.72,r*.74),(x+.07,y+.03,h,r*.83,r*.83)],'Slate',nu=27,nv=29,ridge=.23)
    for j in range(19):
     A=j*tau/19;self.orb_small((x+.07+cos(A)*r*.73,y+.03+sin(A)*r*.73,h),.018,'Lantern' if j%7==0 else 'Nerve')
    self.rock((x+.07,y+.03,h-.08),(r*.68,r*.68,.045),'Glass',.10,n=i)
  else:
   for j in range(11):
    a=j*2.39996;d=self.r.uniform(.1,.88);p=V((cos(a)*d,sin(a)*d,.04));q=p+V((cos(a+.50)*.25,sin(a+.50)*.35,.49))
    self.box(q,(.21,.23,.028),'Steel' if j%3==0 else 'Rust',a,skew=.3)
    self.line([p,p.lerp(q,.33)+V((0,.13,.02)),q,q+V((.13,.17,-.11))],.030,'Rust',nv=22,nu=7)
    if j%2==0:self.sprigs(p,.85,6,True)

bpy.ops.wm.read_factory_settings(use_empty=True);scene=bpy.context.scene;scene.frame_end=49
manifest=[]
for i,(id,zh,en,hab) in enumerate(SPEC):
 p=Prop(id)
 if id in ('lifetree','buttresstree'):p.trunk(id=='lifetree')
 elif id in ('rootbridge','vinecurtain'):getattr(p,{'rootbridge':'bridge','vinecurtain':'vines'}[id])()
 elif id in ('driftwood','mushroomlog'):p.drift(id=='mushroomlog')
 elif id in ('basalt','rivenarch','crystalvein','tidepool','seastack','mossboulder'):p.cliffs(id)
 elif id in ('waterfall','cascade'):p.water(id=='cascade')
 elif id in ('shellbank','shipwreck','mechwreck','relicgate'):getattr(p,{'shellbank':'shells','shipwreck':'wreck','mechwreck':'mech','relicgate':'gate'}[id])()
 else:p.debris(id)
 col=bpy.data.collections.new(f'{i+1:02d} | {en} · {zh}');scene.collection.children.link(col)
 base=bpy.data.objects.new(p.id,None);base.empty_display_size=.16;col.objects.link(base);base['habitat']=hab
 obs=p.finalize(col,base);bpy.ops.object.select_all(action='DESELECT')
 for o in [base]+obs:o.select_set(True)
 bpy.context.view_layer.objects.active=base;scene.frame_set(1)
 f=models/(p.id+'.glb');bpy.ops.export_scene.gltf(filepath=str(f),use_selection=True,export_extras=True,export_format='GLB',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_animation_mode='SCENE',export_texcoords=False)
 raw=f.read_bytes();n=struct.unpack_from('<I',raw,12)[0];meta=json.loads(raw[20:20+n]);rest=raw[20+n:]
 meta['asset'].setdefault('extras',{}).update({'id':p.id,'habitat':hab,'source':'PANDORA World / Blender'})
 k=json.dumps(meta,separators=(',',':')).encode();k+=b' '*(-len(k)%4)
 f.write_bytes(struct.pack('<5I',0x46546c67,2,20+len(k)+len(rest),len(k),0x4e4f534a)+k+rest)
 manifest.append({'id':p.id,'name':en,'name_zh':zh,'habitat':hab,'bytes':f.stat().st_size,'triangles':sum(2*len(o.data.polygons) for o in obs),'path':f'assets/models/{f.name}'})
 base.location=((i%5)*8,(i//5)*-8,0)
 print('WORLD',p.id,manifest[-1]['triangles'],flush=True)
bpy.ops.object.select_all(action='DESELECT')
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  from mathutils import Quaternion
  a=area.spaces.active;a.region_3d.view_location=(16,-14,1.6);a.region_3d.view_distance=48
  a.region_3d.view_rotation=Quaternion((.88,.43,.049,.17)).normalized();a.shading.color_type='VERTEX';a.overlay.show_floor=False
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Pandora_World_Environment.blend'),compress=True)
(models/'world-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
