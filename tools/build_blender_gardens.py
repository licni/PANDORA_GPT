# Blender 4.3 · editable environmental botanical and reef models.
from pathlib import Path
import sys
opt=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
here=Path(__file__).resolve().parent
helper=Path(opt[0]) if opt else here/'build_blender_fauna.py' if (here/'build_blender_fauna.py').is_file() else here/'build_fauna.py'
source=helper.read_text()
imports=source[:source.index('root=Path')]
common=source[source.index('tau=2*pi'):source.index('rows=re.findall')]
core=source[source.index('GLOW='):source.index('bpy.ops.wm.read_factory_settings(use_empty=True)')]
exec(compile(imports+common+core,str(helper),'exec'))
dest=Path(opt[1]).resolve() if len(opt)>1 else here/'Pandora_Gardens'
models=dest/'models';models.mkdir(parents=True,exist_ok=True)
flora=[
 ('dreamflower','夢光花','Dreamflower','coast',('36184c','bf77f8','b7a0ff')),
 ('glowcap','吊燈傘菌','Glowcap Lantern','forest',('104654','5e69d9','46ddff')),
 ('hungerbloom','赤焰捕食花','Hungerbloom','forest',('481230','e94770','fcb05a')),
 ('sporelantern','孢子燈樹','Spore Lantern','forest',('123334','62b57d','33c7ff')),
 ('spiralfern','藍脈螺旋蕨','Spiral Fern','forest',('133629','73aca0','42e9d6')),
 ('tidegrass','潮汐絲草','Tidegrass','coast',('143a28','7bad65','dbeb78')),
 ('lumenbloom','流光花珊瑚','Lumenbloom Coral','reef',('382c69','8396f7','fb7fce')),
 ('anemothorn','刺冠海葵','Anemothorn','reef',('511546','b73b91','ff9e76')),
 ('lacefan','網脈扇珊瑚','Lace Sea Fan','reef',('4e2450','d96ba9','fa9a73')),
 ('shelfcoral','層盤珊瑚','Shelf Coral','reef',('653559','ee856e','85ddfe')),
 ('tubecoral','青光煙囪珊瑚','Chimney Coral','deep',('1f394e','4682ae','65f7ec')),
 ('veilkelp','幽光帶藻','Veil Kelp','reef',('0e3b35','397b76','94e2b1')),
]
class Garden(Fauna):
 def color(self,p,k,u,v):
  if k in GLOW:return super().color(p,k,u,v)
  a,b,c=self.pal;x,y,z=p
  n=noise_vector(V((x*17+8.13,y*19+26.3,z*24+14.0))).x
  if k=='Skin': col=lerp(rgb('102b25'),rgb('639765'),clamp(.37+.24*sin(x*154+sin(z*2.5+y*7)*2)+.31*n+.2*v))
  elif k=='Keratin': col=lerp(a,b,clamp(.22+.42*v+.24*sin(v*170+sin(u*tau)*4.6)**2+.41*n))
  elif k=='Mouth':col=lerp(rgb('3a0c22'),a,clamp(.28+.26*n+.24*v))
  else:
   rib=(sin(v*126+sin(u*34)*1.4)**2)*.25
   col=lerp(a,b,clamp(.17+.71*v-rib+.32*n+.14*sin(z*23+x*8)))
   col=lerp(col,c,clamp(.25*(sin(z*24+u*12)**8)+.21*v**7))
  return tuple(clamp(ch) for ch in col)+(1,)
 def petal(self,o,a,l,w,rise,arch,k,g,flair=1,split=0,fine=True):
  dx,dy=cos(a),sin(a);sx,sy=-dy,dx;ox,oy,oz=o
  def surf(s,t,over=0):
   q=2*s-1;band=max(0,sin(pi*t))**(.62 if flair>0 else .87)
   width=(.003+w*band*(1+.10*sin(t*39+a)+.065*sin(t*69+a)))*(1-.18*abs(q)**5)
   forward=l*t-.055*split*abs(q)*band
   bend=.05*l*sin(t*3.8+a)*t
   z=oz+rise*t+arch*sin(t*pi*.94)+.13*l*q*q*band*(1-1.8*t)+.024*l*sin(t*54+a)*abs(q)**4*band
   return V((ox+dx*forward+sx*(width*q+bend),oy+dy*forward+sy*(width*q+bend),z+over))
  self.patch(surf,13 if fine else 5,31 if fine else 11,k,g,True)
  if not fine:return surf
  self.line([surf(.5,t,.004) for t in (0,.14,.29,.44,.58,.74,.88,.987)],.013 if k=='Skin' else .010,'Skin' if k=='Skin' else 'Nerve',g,28,6,frame=(0,0,1))
  for d in (-1,1):
   for i in range(5):
    t=.13+i*.126
    self.line([surf(.5,t,.003),surf(.5+d*.22,t+.11,.003),surf(.5+d*.44,t+.18,.003)],.004,'Skin' if k=='Skin' else ('Pulse' if i%3==0 else 'Lumen'),g,9,5,frame=(0,0,1))
    if k!='Skin':self.orb_small(surf(.5+d*.34,t+.115,.005),.008,'Pulse' if i%2 else 'Nerve',g)
  return surf
 def stem(self,x,y,h,dx=0,dy=0,g='Body',w=.058):
  self.tube([(x,y,-.08,w*1.35,w*1.25),(x-dx*.22,y-dy*.14,h*.27,w,w*.91),(x+dx*.43,y+dy*.30,h*.65,w*.66,w*.70),(x+dx,y+dy,h,w*.38,w*.43)],'Skin',g,12,28,.12)
  return (x+dx,y+dy,h)
 def basal(self,x,y,z,n=7,l=.65,w=.12):
  for i in range(n):
   a=i*tau/n+self.r.uniform(-.23,.23);scale=self.r.uniform(.67,1.15)
   self.petal((x,y,z),a,l*scale,w*scale,.01,.26*scale,'Skin','Body')
 def bud(self,x,y,z,r,g='Body',warm=False):
  self.orb((x,y,z),(r*.52,r*.57,r*.87),'Lantern' if warm else 'Nerve',g)
  for i in range(8):
   a=tau*i/8
   self.line([(x,y,z+r*.83),(x+r*.63*cos(a),y+r*.63*sin(a),z+r*.38),(x+r*.86*cos(a),y+r*.86*sin(a),z-r*.13),(x,y,z-r*1.05)],r*.085,'Lumen' if i%2 else 'Keratin',g,13,5)
 def flower(self,hungry=False):
  h=1.12 if hungry else .94
  head=self.stem(0,0,h,.16,-.07)
  self.basal(0,0,.12,n=9,l=.82,w=.15)
  g=self.group('bloom',head,'x')
  X,Y,Z=head
  if hungry:
   self.orb((X,Y,Z+.038),(.22,.22,.14),'Mouth',g)
   for i in range(5):
    a=i*tau/5
    f=self.petal(head,a,.87,.26,.31,.30,'Membrane',g,split=1)
    for j in range(11):
     t=.26+j*.05
     for d in (-1,1):
      p=f(.50+.38*d,t,.003);end=p+V((-.16*cos(a),-.16*sin(a),.12+.065*sin(pi*t)))
      self.line([p,p.lerp(end,.45)+V((0,0,.02)),end],.013,'Lantern',g,10,5)
  else:
   for j in range(2):
    for i in range(6):
     a=(i+.5*j)*tau/6
     self.petal((X,Y,Z-.035*j),a,1.-.22*j,.205-.047*j,-.17+.39*j,.48-.10*j,'Membrane',g,split=1)
   self.orb((X,Y,Z+.04),(.11,.11,.06),'Lantern',g)
  for i in range(21 if hungry else 27):
   a=i*2.39996;q=.09+.20*(i%9)/9;h0=.27+.32*(i%11)/11
   p=[(X+.03*cos(a),Y+.03*sin(a),Z+.04),(X+q*cos(a),Y+q*sin(a),Z+h0*.60),(X+q*1.45*cos(a+.2),Y+q*1.45*sin(a+.2),Z+h0)]
   self.line(p,.008 if hungry else .005,'Lantern' if i%4==0 else 'Lumen',g,17,5);self.orb_small(p[-1],.016 if i%6==0 else .009,'Lantern',g)
 def mushroom(self):
  self.basal(0,0,.12,7,.69,.14)
  for j,(x,y,z,r) in enumerate(((0,0,1.44,.57),(-.47,.16,.95,.40),(.40,.18,.74,.29))):
   p=self.stem(x*.69,y*.69,z,x*.31+.08,y*.31,w=.047)
   X,Y,Z=p
   g=self.group('cap'+str(j),p,'x',1 if j%2 else -1)
   def fn(u,v):
    a=u*tau;R=r*v*(1+.13*cos(8*a+j)*v**4+.055*sin(13*a+v*23))
    return V((X+R*cos(a),Y+R*sin(a),Z+r*(sin(v*pi*.76)*.57-.21*v**4)+r*.13*sin(a*7)*v**3))
   self.patch(fn,96,24,'Membrane',g,True)
   for q in range(36):
    u=q/36
    self.line([fn(u,v)-V((0,0,.009)) for v in (.03,.22,.41,.60,.79,.97)],.007,'Nerve' if q%3 else 'Pulse',g,17,5,frame=(0,0,1))
   for q in range(7):
    a=(q+j)*tau/7;u=(q+j)/7;p0=fn(u,.87);b=p0+V((.03*cos(a),.03*sin(a),-.13-.20*(q%3)/3))
    self.line([p0,p0.lerp(b,.57)+V((.022*sin(a),0,0)),b],.008,'Keratin',g,15,5);self.bud(*b,.039,g,warm=True)
 def spore(self):
  self.basal(0,0,.075,n=9,l=.59,w=.12)
  for j,(x,y,z,r) in enumerate(((.08,.05,1.62,.30),(-.42,.25,1.12,.21),(.43,.19,.97,.18),(.09,-.40,.85,.13))):
   X,Y,Z=self.stem(x*.73,y*.73,z-.18,x*.27,y*.27,w=.035)
   Z+=r*.57;g=self.group('cage'+str(j),(X,Y,Z-r),'x')
   self.bud(X,Y,Z,r*.47,g,True)
   def sphere(u,v):
    a=u*tau;t=pi*v
    return V((X+r*cos(a)*sin(t),Y+r*sin(a)*sin(t),Z+r*cos(t)))
   for i in range(18):
    pts=[sphere(i/18+.22*(t/12),.018+t*.08) for t in range(13)]
    self.line(pts,.006,'Nerve' if i%4 else 'Pulse',g,24,5)
   for i in range(4):
    v=.23+i*.18;pts=[sphere(a/32,v+.028*sin(a*tau/8)) for a in range(33)]
    self.line(pts,.004,'Lumen',g,41,5,frame=(0,0,1))
   for i in range(37):
    u=self.r.random();v=self.r.uniform(.16,.85);p=sphere(u,v)*.985+V((X,Y,Z))*.015
    self.orb_small(p,.006+self.r.random()*.005,'Lantern' if i%7==0 else 'Nerve',g)
 def fern(self):
  self.basal(0,0,.05,7,.55,.10)
  for i in range(9):
   a=i*2.39996;l=self.r.uniform(.63,1.24);h=self.r.uniform(.45,.91);g=self.group('frond'+str(i%3),(0,0,.02),'x',1 if i%2 else -1)
   def p(t):
    q=l*sin(t*pi*.61);z=h*sin(t*pi*.76)+.1*t
    return V((q*cos(a)+.08*t*t*sin(a),q*sin(a)-.08*t*t*cos(a),z+.08))
   pts=[p(j/11) for j in range(12)]
   self.line(pts,.027,'Skin',g,34,8)
   for j in range(10):
    t=.14+j*.076; q=p(t);w=(.07+.22*sin(t*pi)**1.2)*(1-.48*t)
    for d in (-1,1):
     self.petal(q,a+d*(1.05-.33*t),w,.040*(1-.40*t),.018,.037,'Skin',g,fine=False)
    if j%2==0:self.orb_small(q+V((0,0,.016)),.010,'Nerve',g)
   end=p(.97);curl=[]
   for j in range(21):
    t=j/20; b=t*pi*2.34;r=.15*(1-.85*t)
    curl.append(end+V((sin(b)*r*cos(a),sin(b)*r*sin(a),r*(1-cos(b)))))
   self.line(curl,.015,'Nerve',g,32,6)
 def grass(self,kelp):
  for i in range(22 if kelp else 34):
   a=2.39996*i;r=self.r.uniform(.055,.35);h=self.r.uniform(.63,1.82)*(1.36 if kelp else .77)
   x=r*cos(a);y=r*sin(a);g=self.group('blade'+str(i%4),(0,0,.01),'x',1 if i%2 else -1)
   def fn(u,v):
    q=2*u-1;w=(.10 if kelp else .035)*(sin(v*pi)**.64)+.001
    theta=a+v*(2.6 if kelp else .89)+.26*sin(v*16)
    rr=(.46 if kelp else .40)*v*v
    return V((x+rr*cos(a)+q*w*cos(theta),y+rr*sin(a)+q*w*sin(theta),h*(v-.14*v**4)+.05*q*sin(v*16+a)*v))
   self.patch(fn,11 if kelp else 6,32,'Membrane' if kelp else 'Skin',g)
   self.line([fn(.52,t)+V((.004,0,0)) for t in (.02,.24,.49,.68,.84,.98)],.007 if kelp else .004,'Lumen' if i%3==0 else 'Skin',g,25,5)
   if i%4==0:
    for j in range(5):self.orb_small(fn(.57,.53+j*.091),.014 if kelp else .010,'Nerve' if kelp else 'Lantern',g)
 def polyp(self,p,r,g='Body',n=7,l=.95,warm=False):
  x,y,z=p
  self.tube([(x,y,z-r*.50,r*.59,r*.53),(x,y,z,r*.73,r*.68),(x,y,z+r*.40,r,r*.97)],'Keratin',g,11,5,.12)
  self.orb_small((x,y,z+r*.38),r*.64,'Lantern' if warm else 'Pulse',g)
  for j in range(n):
   a=tau*j/n;X,Y=cos(a)*r,sin(a)*r;v=l*(.76+.24*cos(a))
   pts=[(x+X*.76,y+Y*.76,z+r*.38),(x+X*1.36,y+Y*1.36,z+r*.70),(x+X*(1.1+v),y+Y*(1.1+v),z+r*(1.50+v)),(x+X*(1.0+v*.6),y+Y*(1.0+v*.6),z+r*(2.05+v*.4))]
   self.line(pts,r*.18,'Nerve' if j%2 else 'Pulse',g,8,5)
   if j%3==0:self.orb_small(pts[-1],r*.17,'Lumen',g)
 def reef(self):
  self.tube([(0,0,-.12,.47,.43),(.01,0,.09,.46,.42),(.02,0,.24,.32,.33)],'Keratin',nu=37,nv=17,ridge=.28)
  for i in range(13):
   a=i*2.39996;x,y=cos(a),sin(a);h=self.r.uniform(.61,1.70);d=self.r.uniform(.30,.76)
   p=[(x*.18,y*.18,.04),(x*.29,y*.29,h*.31),(x*d*.79,y*d*.77,h*.73),(x*d,y*d,h)]
   self.line(p,.097 if i<8 else .069,'Keratin',nv=21,nu=12)
   for j in range(3):
    t=.35+j*.19;O=V(spline(p,t));b=a+(-1)**j*.89;L=self.r.uniform(.20,.48)
    root=[O,O+V((L*.44*cos(b),L*.44*sin(b),L*.35)),O+V((L*cos(b),L*sin(b),L*(1.2-.1*j)))]
    self.line(root,.035,'Membrane',nv=17,nu=9);self.polyp(root[-1],.028+.003*j,n=7,warm=(i+j)%4==0)
    self.polyp(V(spline(root,.58)),.016,n=5)
   self.polyp(p[-1],.040,n=9,warm=i%3==0)
   for j in range(5):
    q=V(spline(p,.38+j*.11))+V((x*.051,y*.051,.019));self.orb_small(q,.012,'Nerve')
 def anemone(self):
  self.tube([(0,0,-.04,.36,.32),(0,0,.17,.37,.35),(.03,0,.36,.21,.21),(.025,0,.48,.40,.37),(.03,0,.56,.49,.47)],'Keratin',nu=48,nv=28,ridge=.18)
  self.orb((.03,0,.54),(.43,.41,.10),'Mouth')
  for j in range(40):
   a=j*2.39996;X,Y=cos(a),sin(a);outer=j%3!=0;r=.43 if outer else .24;l=self.r.uniform(.37,.83)
   g=self.group('corona'+str(j%7),(0,0,.53),'x',1 if j%2 else -1)
   p=[(.03+X*r,Y*r,.55),(.04+X*(r+.09),Y*(r+.08),.61+l*.40),(.06+X*(r+.23),Y*(r+.25),.58+l*.86),(.07+X*(r+.28)-Y*.09,Y*(r+.28)+X*.09,.64+l)]
   self.line(p,.033 if outer else .022,'Membrane',g,24,10)
   self.line([V(spline(p,t))+V((0,0,.011)) for t in (.12,.37,.66,.93,1)],.009,'Nerve' if j%4 else 'Pulse',g,21,5)
   self.orb_small(p[-1],.017,'Lantern' if j%5==0 else 'Pulse',g)
  for j in range(17):
   a=tau*j/17;r=.17+.035*sin(j*2.5)
   self.orb_small((.03+r*cos(a),r*sin(a),.637),.024,'Lantern' if j%4==0 else 'Pulse')
 def fan(self):
  self.stem(0,0,.54,.04,.01,w=.10)
  # Open fenestrations are actual gaps between the lace ribs.
  for i,(angle,scale,x) in enumerate(((.05,1.,0),(.72,.68,.16),(-.69,.58,-.15))):
   g=self.group('fan'+str(i),(x,0,.25),'x',1 if i%2 else -1);D=V((cos(angle),sin(angle),0));N=V((-sin(angle),cos(angle),0))
   def fan(a,t):
    bearing=a*1.12
    return V((x,0,.25)) + D*(scale*sin(bearing)*t*(.83+.27*t)) + N*(.085*sin(a*7+t*5)*t) + V((0,0,(cos(bearing)*.91+.36)*scale*t))
   for k in range(19):
    a=(k-9)/9;pts=[fan(a,t) for t in (0,.19,.36,.54,.76,1)];self.line(pts,.028*(1-.38*abs(a)),'Membrane',g,25,7)
    self.polyp(pts[-1],.019,g,5,warm=k%4==0)
   for k in range(11):
    t=.32+k*.066;pts=[fan(-1+j/32,t+.017*sin(j*1.6+k)) for j in range(65)]
    self.line(pts,.006,'Nerve' if k%4==0 else 'Keratin',g,68,5,frame=(0,0,1))
    for j in range(14):
     a=-.90+j*.136;self.line([fan(a,t),fan(a+.05,t+.022),fan(a+.085,t+.052)],.0041,'Pulse' if (j+k)%6==0 else 'Keratin',g,6,5,frame=(0,0,1))
 def shelf(self):
  self.tube([(0,0,-.04,.41,.38),(0,0,.18,.32,.31),(0,0,.65,.24,.23),(.09,.04,1.10,.15,.17)],'Keratin',nu=32,nv=37,ridge=.22)
  for j in range(5):
   cx=.18*sin(j*2.1);cy=.11*cos(j*2.3);z=.28+j*.21;r=.69-j*.073
   def fn(u,v):
    A=u*tau;R=v*r*(1+.14*cos(3*A+j)+.10*sin(7*A+j)+.046*cos(A*17+v*26)*v)
    return V((cx+cos(A)*R,cy+sin(A)*R,z+.10*v+.065*v**3*sin(A*6+j)+.012*sin(v*75+A*3)))
   self.patch(fn,104,26,'Keratin','Body',True)
   for h in range(3):
    v=.91+.038*h
    self.line([fn(i/75,v)+V((0,0,.006-.012*h)) for i in range(76)],.015,'Nerve' if h!=1 else 'Pulse',nv=90,nu=6,frame=(0,0,1))
   for i in range(24):
    p=fn(self.r.random(),self.r.uniform(.63,.97))+V((0,0,.012))
    self.polyp(p,self.r.uniform(.010,.023),n=5,warm=i%7==0)
 def chimney(self):
  for i in range(10):
   a=i*2.40;d=.13+.055*i;X,Y=cos(a)*d,sin(a)*d;h=self.r.uniform(.44,1.46)
   r=self.r.uniform(.084,.169);b=self.r.uniform(.05,.19)
   def center(t):return V((X*(.72+.31*t)+cos(a+.7)*b*t*t,Y*(.72+.23*t)+sin(a+.7)*b*t*t,h*t-.035))
   def outer(u,t):
    A=u*tau;q=r*(.77+.24*t+.21*sin(t*pi)+.11*cos(A*11)+.063*sin(A*7+t*55))
    return center(t)+V((q*cos(A),q*sin(A),.044*t**7*sin(4*A+i)))
   self.patch(outer,42,40,'Keratin','Body',True)
   def inside(u,t):return center(.76+.24*t)+(outer(u,.76+.24*t)-center(.76+.24*t))*.72
   self.patch(inside,38,11,'Mouth','Body')
   def rim(u,v):
    top=outer(u,1);inn=inside(u,1);return inn.lerp(top,v)+V((0,0,.016*sin(v*pi)))
   self.patch(rim,54,7,'Membrane','Body',True)
   for j in range(13):
    self.orb_small(rim(j/13,.52)+V((0,0,.009)),.014,'Nerve' if j%3 else 'Pulse')
   for j in range(7):
    p=outer(j/7,.64);self.line([outer(j/7,t)+V((0,0,.004)) for t in (.44,.61,.76,.89)],.008,'Nerve',nv=19,nu=6)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.frame_end=49;sc.render.fps=24
rows=[]
for i,(id,zh,en,hab,pal0) in enumerate(flora):
 g=Garden('flora_'+id,palette(*pal0))
 {'dreamflower':lambda:g.flower(), 'glowcap':g.mushroom, 'hungerbloom':lambda:g.flower(True),'sporelantern':g.spore,'spiralfern':g.fern,
 'tidegrass':lambda:g.grass(False),'lumenbloom':g.reef,'anemothorn':g.anemone,'lacefan':g.fan,'shelfcoral':g.shelf,'tubecoral':g.chimney,'veilkelp':lambda:g.grass(True)}[id]()
 col=bpy.data.collections.new(f'{i+1:02d} | {en} · {zh}');sc.collection.children.link(col)
 base=bpy.data.objects.new(g.id,None);col.objects.link(base);base.empty_display_size=.13;base['habitat']=hab
 os=g.finalize(col,base)
 bpy.ops.object.select_all(action='DESELECT')
 for o in [base]+os:o.select_set(True)
 bpy.context.view_layer.objects.active=base;sc.frame_set(1)
 f=models/(g.id+'.glb')
 bpy.ops.export_scene.gltf(filepath=str(f),use_selection=True,export_extras=True,export_format='GLB',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_animation_mode='SCENE',export_force_sampling=True,export_texcoords=False)
 raw=f.read_bytes();n=struct.unpack_from('<I',raw,12)[0];meta=json.loads(raw[20:20+n]);rest=raw[20+n:]
 clips=meta.pop('animations',[])
 if clips:
  merged={'name':'Sway','channels':[],'samplers':[]}
  for c in clips:
   off=len(merged['samplers']);merged['samplers'].extend(c['samplers']);merged['channels'].extend(dict(ch,sampler=ch['sampler']+off) for ch in c['channels'])
  meta['animations']=[merged]
 meta['asset'].setdefault('extras',{}).update({'species':g.id,'habitat':hab,'source':'PANDORA Gardens / Blender'})
 k=json.dumps(meta,separators=(',',':')).encode();k+=b' '*(-len(k)%4)
 f.write_bytes(struct.pack('<5I',0x46546c67,2,20+len(k)+len(rest),len(k),0x4e4f534a)+k+rest)
 rows.append({'id':g.id,'name':en,'name_zh':zh,'habitat':hab,'bytes':f.stat().st_size,'triangles':sum(2*len(o.data.polygons) for o in os),'path':f'assets/models/{f.name}'})
 base.location=((i%4)*3,(i//4)*-3,0)
 print('GARDEN',g.id,rows[-1]['triangles'],flush=True)
bpy.ops.object.select_all(action='DESELECT');sc.frame_set(1)
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  from mathutils import Quaternion
  area.spaces.active.region_3d.view_location=(4.5,-3,.64)
  area.spaces.active.region_3d.view_rotation=Quaternion((.88,.43,.049,.17)).normalized()
  area.spaces.active.region_3d.view_distance=14
  area.spaces.active.shading.color_type='VERTEX'
  area.spaces.active.overlay.show_floor=False
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(dest/'Pandora_Gardens.blend'),compress=True)
(models/'flora-manifest.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
