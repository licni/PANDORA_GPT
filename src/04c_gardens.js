// Nearby botanical models are shared between specimens and loaded on demand.
const gardenLibrary=[
 ['dreamflower','coast',2.2],['glowcap','forest',2.7],['hungerbloom','forest',2.0],['sporelantern','forest',3.0],['spiralfern','forest',1.7],['tidegrass','coast',1.4],
 ['lumenbloom','reef',3.3],['anemothorn','reef',2.8],['lacefan','reef',2.8],['shelfcoral','reef',3.2],['tubecoral','deep',3.4],['veilkelp','reef',3.5]
].map(([id,hab,scale])=>({id:'flora_'+id,hab,scale}));
for(const s of gardenLibrary)modelIDs.add(s.id);
const gardenById=new Map(gardenLibrary.map(s=>[s.id,s]));
const gardenSites=[];
const gardenPoints=[];
{
 let seed=5864481;const next=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const specs=[
  ['巨木下的發光森林','forest',0,-85,24],
  ['潮線花草','coast',-120,75,27],
  ['淺海珊瑚礁','reef',130,245,29],
  ['深海煙囪珊瑚','deep',80,680,26]];
 const fit=(h,y)=>h==='forest'?y>6:h==='coast'?y>1&&y<27:h==='reef'?y<-4&&y>-74:y<-70;
 for(const [name,hab,x0,z0,r] of specs){
  let x=x0,z=z0,center=terrain(x,z);
  if(!fit(hab,center)){
   let best=Infinity;
   for(let dx=-65;dx<=65;dx+=5)for(let dz=-65;dz<=65;dz+=5){
    const y=terrain(x0+dx,z0+dz),d=dx*dx+dz*dz;
    if(fit(hab,y)&&d<best){best=d;x=x0+dx;z=z0+dz;center=y}
   }
  }
  if(!fit(hab,center))continue;
  const types=gardenLibrary.filter(s=>s.hab===hab||(hab==='coast'&&s.id==='flora_glowcap')||(hab==='deep'&&['flora_lacefan','flora_anemothorn'].includes(s.id)));
  for(let i=0;i<types.length;i++){
   let s=types[i],a=i*2.399963,dx=Math.cos(a)*r*.27,dz=Math.sin(a)*r*.27,y=terrain(x+dx,z+dz);
   if(!fit(hab,y)){dx*=.42;dz*=.42;y=terrain(x+dx,z+dz)}
   if(!fit(hab,y)){dx*=.30;dz*=.30;y=terrain(x+dx,z+dz)}
   if(fit(hab,y))gardenPoints.push({id:s.id,x:x+dx,y:y-.025,z:z+dz,k:s.scale*(1.11+next()*.15),a:next()*TAU,o:next()*TAU,hab});
  }
  for(let i=0;i<48;i++){
   const a=next()*TAU,d=r*(.24+Math.sqrt(next())*.84),X=x+d*C(a),Z=z+d*S(a),Y=terrain(X,Z);
   if(!fit(hab,Y)||gardenPoints.some(p=>Math.hypot(X-p.x,Z-p.z)<2.6))continue;
   const s=types[i%types.length];gardenPoints.push({id:s.id,x:X,y:Y-.05,z:Z,k:s.scale*(.44+next()*.64),a:next()*TAU,o:next()*TAU,hab});
  }
  const dz=13;const vp=terrain(x,z+dz);
  gardenSites.push({name,p:[x,hab==='reef'||hab==='deep'?Math.min(-1,Math.max(center,vp)+6.5):Math.max(center+4.3,vp+2.3),z+dz]});
 }
}
let lastGardenCheck=-100,visibleGarden=[];
function gardenSelection(p,tier){
 const reach=[24,32,39,44][Math.max(0,Math.min(3,tier))]||32;
 return gardenPoints.map(s=>[Math.hypot(s.x-p[0],s.y-p[1],s.z-p[2]),s]).filter(([d])=>d<reach).sort((a,b)=>a[0]-b[0]).slice(0,[7,10,13,17][tier]||10);
}
function drawGardens(t,p,tier,weather){
 if(t-lastGardenCheck>.15){
  lastGardenCheck=t;
  visibleGarden=gardenSelection(p,tier);
  for(const [,s] of visibleGarden)queueModel(s.id);
 }
 const wet=weather==='rain'||weather==='storm';
 for(const [d,s] of visibleGarden){
  const groups=loadedModels.get(s.id);if(!groups)continue;
  const water=s.y<0;const f=t*(water?.63:1.17)+s.o;
  const m=mm(tr(s.x,s.y,s.z),mm(ry(s.a),sc(s.k,s.k,s.k)));
  for(let i=0;i<groups.length;i++){
   const g=groups[i];const sway=g.axis!=='none'?(water?.084:wet?.095:.044):0;
   const mat=mm(m,mm(tr(...g.pivot),mm(rx(sway*S(f+i*.78)),rz(sway*.72*C(f+i*.53)))));
   for(const part of g.parts)place(part.name,mat,[1,1,1],part.em*faunaEmission(part.pulse,t,s.o+i*.45));
  }
  if(d<17&&(s.id==='flora_sporelantern'||s.id==='flora_glowcap')){
   for(let i=0;i<5;i++){
    const u=((t*.21+i*.237+s.o)%1+1)%1;const a=s.o+i*2.4+u*2;
    const r=s.k*(.22+.53*u),h=s.k*(.83+u*.82),b=s.k*(.008+.026*S(u*PI)**2);
    part('spore',ident(),[s.x+C(a)*r,s.y+h,s.z+S(a)*r],[b,b,b],[0,0,0],[.23,.73,1],2.2*S(u*PI)**2);
   }
  }
 }
}
