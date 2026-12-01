// Reusable Blender landmarks installed as near/mid-distance environment detail.
const landmarkLayouts=[
 {label:'生命之樹聖林', biome:'land', hint:[-66,-154], clearance:10, offset:[14,23], assets:[
  ['lifetree',0,0,4.3,.4],['buttresstree',-18,-10,2.8,-.4],['buttresstree',20,-17,3.2,.7],['rootbridge',10,11,2.4,1.0],['vinecurtain',-10,3,3,.2],
  ['mossboulder',-10,13,3.0,.35],['mushroomlog',4,10,2.2,-.6],['mushroomlog',-8,-7,1.7,.2],['crystalvein',-7,9,1.4,.6],['basalt',14,-6,2.3,0]]},
 {label:'岩拱瀑布谷', biome:'vale', hint:[32,-365], clearance:8, offset:[12,22], assets:[
  ['waterfall',0,0,3.5,Math.PI],['basalt',-5,-1,4.8,0],['basalt',5,-2,4.4,1.2],['rivenarch',-9,-11,3.3,.7],['cascade',6,7,2.1,Math.PI],
  ['mossboulder',-6,8,2.8,.4],['crystalvein',-10,4,2.1,-.5],['vinecurtain',7,-2,2.9,0],['shellbank',1,7,1.7,0],['basalt',8,-7,3.4,.2]]},
 {label:'海岸浮木與潮池', biome:'shore', hint:[-114,82], clearance:3.5, offset:[7,14], assets:[
  ['driftwood',0,0,2.9,-.7],['tidepool',5,-2,2.7,.35],['shellbank',1,4,2.4,.15],['shellbank',-6,3,2.1,1.2],['seastack',-11,-5,3.4,.92],
  ['mossboulder',6,4,1.9,.4],['driftwood',11,5,1.45,1.0],['basalt',-5,-6,2.5,1.2],['crystalvein',7,-7,1.2,0]]},
 {label:'珊瑚沉船墓地', biome:'sub', hint:[151,279], clearance:7.5, offset:[13,21], assets:[
  ['shipwreck',0,0,5.8,.8],['anchor',-10,10,2.3,1.2],['cargo',11,4,3,.8],['cargo',15,0,2.8,1.5],['shellbank',-4,13,3.3,.42],['basalt',-15,-6,2.7,.17],
  ['flora_lumenbloom',-6,5,2.7,.7],['flora_veilkelp',12,-9,3.8,.77],['flora_shelfcoral',8,9,2.25,.7],['flora_anemothorn',-12,6,2.2,0]]},
 {label:'藤蔓吞沒的機甲遺跡', biome:'land', hint:[77,-190], clearance:6, offset:[13,19], assets:[
  ['mechwreck',0,0,5.0,-.4],['relicgate',-9,-7,3.25,.5],['cables',5,8,2.5,.12],['buttresstree',12,-9,2.9,.06],['vinecurtain',-4,-6,3.0,.6],
  ['mushroomlog',10,7,2.0,.6],['mossboulder',-9,7,2.3,.42],['crystalvein',4,-11,1.7,.73],['flora_spiralfern',-4,8,2.6,.45],['flora_hungerbloom',11,11,2,.4]]},
 {label:'深海熱泉平原', biome:'abyss', hint:[80,680], clearance:5.8, offset:[8,15], assets:[
  ['ventcluster',0,0,4.2,-.4],['ventcluster',-8,-6,3.0,1.2],['basalt',8,5,2.8,0],['crystalvein',-5,6,2.5,.8],['cables',-9,11,2,.4],
  ['flora_tubecoral',6,-2,3.9,.5],['flora_lacefan',-7,-2,2.6,.53],['cargo',12,-6,2.4,.3],['shellbank',4,8,2.1,.7]]}
];
const landmarkPoints=[],landmarkTours=[];
const environmentFit=(kind,y)=>kind==='shore'?y>0&&y<24:kind==='sub'?y<-11&&y>-63:kind==='abyss'?y<-75:y>(kind==='vale'?14:12);
for(let il=0;il<landmarkLayouts.length;il++){
 const d=landmarkLayouts[il];const [cx,cz]=d.hint;let x=cx,z=cz,best=Infinity;
 for(let i=-34;i<=34;i+=2)for(let j=-34;j<=34;j+=2){
  let Y=terrain(cx+i,cz+j);if(!environmentFit(d.biome,Y))continue;
  let slope=Math.abs(terrain(cx+i+4,cz+j)-terrain(cx+i-4,cz+j))+Math.abs(terrain(cx+i,cz+j+4)-terrain(cx+i,cz+j-4));
  let score=Math.hypot(i,j)+slope*1.6;
  if(d.biome==='shore')score+=Math.abs(Y-6)*1.2;
  if(score<best){x=cx+i;z=cz+j;best=score}
 }
 if(!Number.isFinite(best))continue;
 const Y=terrain(x,z);
 for(let i=0;i<d.assets.length;i++){
  const [name,dx,dz,k,a]=d.assets[i],X=x+dx,Z=z+dz,y=terrain(X,Z);
  if((d.biome==='sub'||d.biome==='abyss')?y>-5:y<-.25)continue;
  const id=name.startsWith('flora_')?name:'env_'+name;
  const inset=name==='waterfall'||name==='cascade'?.22:0;
  modelIDs.add(id);landmarkPoints.push({id,name,x:X,y:y-inset,z:Z,k,a,index:i,site:il});
 }
 const X=x+d.offset[0],Z=z+d.offset[1],base=terrain(X,Z),isWet=d.biome==='sub'||d.biome==='abyss';
 const p=[X,isWet?Math.min(-.9,Math.max(Y,base)+d.clearance):Math.max(Y+d.clearance,base+2),Z];
 const pitch=Math.atan2(Y+(il===0?9:il===4?5:1.4)-p[1],Math.hypot(x-X,z-Z));
 landmarkTours.push({label:d.label,p,yaw:Math.atan2(x-X,Z-z),pitch,site:il});
}
let nearLandmarks=[],nextLandmarkCheck=-1;
function worldDetailSelection(p,tier){
 const range=[34,46,61,78][tier]||46;
 return landmarkPoints.map(q=>[Math.hypot(q.x-p[0],q.y-p[1],q.z-p[2]),q])
  .filter(([d,q])=>d<range+(q.index===0?17:0))
  .sort((a,b)=>a[0]-(a[1].index===0?12:0)-b[0]+(b[1].index===0?12:0)).slice(0,[5,8,10,13][tier]||8);
}
function paintFlow(name,m,t,tier){
 const cascade=name==='cascade',D=cascade?2.9:1.23,H=cascade?.88:2.65;
 const amount=[25,36,48,60][tier]||36;
 for(let i=0;i<amount;i++){
  const u=((t*(cascade?.46:.75)+i*.618034)%1+1)%1,xx=((i*3.886)%1-.5)*1.44;
  const y=cascade?D*u:.33*u+.87*u**4;
  const z=.125+(cascade?H*(1-u)**1.4+.16*S(u*PI*5)*(1-u):H*(1-u));
  const long=cascade?.084:.126;
  part('spore',m,[xx+.038*S(u*8+i),z,-y],[.014+(.01*(i%3)),long,.022],[cascade?1.10:.30,0,0],[.42,.81,.94],1.0);
 }
 for(let j=0;j<18;j++){
  const u=((t*.47+j*.681)%1+1)%1,b=.03+u*.071,r=j*2.4;
  part('spore',m,[.69*S(r)+.20*u*C(r),.13+u*.29*S(j),-D-.08-.67*u],[b,b*.48,b],[0,0,0],[.47,.84,.95],.55*(1-u));
 }
}
function drawLandmarks(t,p,tier){
 if(t>nextLandmarkCheck){
  nextLandmarkCheck=t+.19;nearLandmarks=worldDetailSelection(p,tier);
  for(const [,q] of nearLandmarks)queueModel(q.id,q.index===0);
 }
 for(const [d,q] of nearLandmarks){
  const group=loadedModels.get(q.id);if(!group)continue;
  const m=mm(tr(q.x,q.y,q.z),mm(ry(q.a),sc(q.k,q.k,q.k)));
  if(d<42&&(q.name==='waterfall'||q.name==='cascade'))paintFlow(q.name,m,t,tier);
  if(d<42&&q.name==='ventcluster')for(let i=0;i<21;i++){
   const phase=((t*.25+i*.427)%1+1)%1;
   part('spore',m,[.64*S(i*2.4)+.24*phase,1.05+phase*2.4,.64*C(i*2.4)],[.026,.045,.026],[0,0,0],[.26,.67,.72],.75*(1-phase));
  }
  for(const g of group){
   const v=g.axis==='none'?0:.04*S(t*.9+q.a);
   const x=mm(m,mm(tr(...g.pivot),rx(v)));
   for(const p0 of g.parts)place(p0.name,x,[1,1,1],p0.em*faunaEmission(p0.pulse,t,q.a));
  }
 }
}
