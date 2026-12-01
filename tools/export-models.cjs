/* Editable, animated glTF 2.0 models for PANDORA. Node.js, no packages. */
const ids=['vaerun','veltharon','veyrath','korun','neravi','veilkhar','lumenray','nimbora'];
const names=['01_math.js','02_render.js','04_fauna.js','04a_art.js'];
function captureModels(src,ids){
 const math=src[0].slice(src[0].indexOf('const PI='));
 const geo=src[1].slice(src[1].indexOf("gridMesh('ball'"),src[1].indexOf('const materialId'));
 const stub="const meshes={};const glow=hex('36e7d2'),cam={p:[0,0,0]};let active=null,items=[];function mesh(n,v,i){return meshes[n]={v,i}};function place(n,m,c=[1,1,1],em=0){items.push({n,m,c,em})}function part(n,root,p,s,r,c,em=0){place(n,mm(root,xf(p,s,r)),c,em)}function segment(root,a,b,r1,r2,c,em=0){let d=sub(b,a),l=len(d);if(l<.00001)return;let y=unit(d),x=unit(cross(y,Math.abs(y[1])>.9?[0,0,1]:[0,1,0])),z=cross(x,y);place('tube',mm(root,[...mul(x,r1),0,...mul(y,l),0,...mul(z,r2),0,...a,1]),c,em)}";
 const grid=function(name,nu,nv,fn){if(name==='terrain'||name==='water')return;let a=[],idx=[];const f=(u,v)=>fn(clamp(u,0,1),clamp(v,0,1));for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){let u=i/nu,w=j/nv,p=f(u,w),du=sub(f(u+.0003,w).slice(0,3),f(u-.0003,w).slice(0,3)),dw=sub(f(u,w+.0003).slice(0,3),f(u,w-.0003).slice(0,3)),n=unit(cross(dw,du));if(n.some(x=>!Number.isFinite(x))||len(n)<.00001)n=[0,1,0];if(p.slice(0,3).some(x=>!Number.isFinite(x)))throw Error('invalid position '+name);a.push(...p.slice(0,3),...n,...(p.length>=6?p.slice(3,6).map(x=>Number.isFinite(x)?x:1):[1,1,1]));}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){let k=j*(nu+1)+i;idx.push(k,k+nu+1,k+1,k+1,k+nu+1,k+nu+2)}return mesh(name,a,idx)};
 const build=function(ids){
  let result={};
  gridMesh('sculptPlate',26,18,(u,v)=>{let a=2*u-1,q=S(v*PI);return [a*q*.5,.30*q*(1-.6*a*a)+.025*C(a*PI*8)*q,v-.5,.65+.35*q,.72+.28*q,.78+.22*q]});
  gridMesh('sculptClaw',16,22,(u,v)=>{let a=u*TAU,r=.10*Math.max(0,1-v)**.65+.0005;return [r*C(a)+.24*v*v,-v,r*S(a)-.25*v*v,.65+.35*v,.71+.29*v,.70+.30*v]});
  gridMesh('sculptFilament',10,36,(u,v)=>{let a=u*TAU,r=.06*(1-v)+.0002;return [r*C(a)+.22*S(v*7),r*S(a)+.14*S(v*4),v,.75+.25*S(v*PI),.85+.15*S(v*PI),1]});
  for(let id of ids){
   let s=species.find(x=>x.id===id),model=atlasModels.get(id),e={s:{...s,size:1},p:[0,0,0],scale:1,yaw:0,pitch:0,roll:0,phase:0,speed:0};
   active=e;items=[];creature(e,0,false);
   let root=ident(),cyan=hex('1bc9fa'),pink=hex('c67bff'),gold=hex('e6a35a'),bone=hex('a39982');
   if(id==='vaerun'||id==='veltharon'){
    for(let j=0;j<9;j++)part('sculptPlate',root,[0,.08+j*.003,-.44+j*.046],[.065,.22,.13],[-.45,0,0],j%3?model.base:gold,.08);
    for(let d of [-1,1]){
     for(let j=0;j<7;j++){let u=j/7;part('sculptPlate',root,[d*(.12+.70*u),.055+.09*S(u*PI),-.12-.18*S(u*PI)],[.075,.12,.13],[0,d*.2,d*.13],model.base,.03)}
     for(let j=0;j<4;j++)part('sculptClaw',root,[d*(.04+j*.022),-.12,.23+j*.008],[d*.07,.14,.09],[-.5,0,0],bone,0);
     for(let j=0;j<3;j++)part('sculptFilament',root,[d*.025,0,.63],[d*.19,.14,id==='vaerun'?.74:.40],[0,d*(.12+j*.18),0],j===1?pink:cyan,1.4);
    }
   }
   if(['korun','veyrath','neravi'].includes(id)){
    let h=model.h,w=model.w,heavy=id==='korun';
    for(let j=0;j<(heavy?10:8);j++)for(let d of heavy?[-1,0,1]:[0])part('sculptPlate',root,[d*w*.62,h+.14-.04*Math.abs(d),-.29+j*.058],[heavy?w*1.04:.12,heavy?.29:.36,heavy?.19:.14],[-.17,0,d*-.42],heavy?hex('81776a'):hex('626b92'),.15);
    for(let d of [-1,1])for(let j=0;j<4;j++){let z=-.22+j*.15;segment(root,[d*w*.94,h+.01,z],[d*w*.72,h+.105,z-.025],.007,.007,cyan,1.4)}
   }
   if(id==='veilkhar'||id==='nimbora'){
    for(let j=0;j<18;j++){let x=(j-8.5)*.021;segment(root,[x,-.074,-.54],[x*1.2,-.158,-.31],.005,.005,j%3?hex('58728a'):cyan,j%3?.02:1.2);segment(root,[x*1.2,-.158,-.31],[x*.85,-.18,-.10],.004,.004,cyan,.5)}
   }
   if(id==='lumenray')for(let d of [-1,1])for(let j=0;j<5;j++)part('sculptFilament',root,[d*(.05+j*.025),0,.39],[d*.08,.06,.46+j*.06],[0,d*.22,0],j%2?pink:cyan,1.6);
   let groups=new Map();
   for(let a of items){
    let m=a.m,n=a.n,x=m[12],y=m[13],z=m[14],d=x<0?-1:1,g='body',pivot=[0,0,0],axis='none',sign=1;
    if(n===model.wing){d=m[0]<0?-1:1;g=(z>.15?'wingRear':'wing')+(d<0?'L':'R');pivot=[x,y,z];axis='z';sign=d}
    else if(n===model.leg){g='leg'+(d<0?'L':'R')+Math.round((z+.5)*100);pivot=[x,y,z];axis='x';sign=d}
    else if(n===model.tail||n==='sculptFilament'||n==='ribbon'||n==='wingBone'&&z>.45){g='tail';pivot=[0,model.h||0,model.tailAt||.35];axis='y'}
    else if((id==='vaerun'||id==='veltharon')&&Math.abs(x)>.13&&z<.32&&y>-.08){g='wing'+(d<0?'L':'R');axis='z';sign=d}
    if(!groups.has(g))groups.set(g,{name:g,pivot,axis,sign,prims:{}});
    let group=groups.get(g),mat=a.em>=.65?(a.c[0]>.6&&a.c[2]<.6?4:a.c[0]>.45?5:3):n===model.wing||n==='wingBone'||n==='ribbon'?2:n==='sculptPlate'||n===model.plate||n==='sculptClaw'||n==='horn'?1:0;
    let dst=group.prims[mat]||(group.prims[mat]={p:[],n:[],c:[],i:[]}),src=meshes[n];if(!src)continue;
    let A=m.slice(0,3),B=m.slice(4,7),D=m.slice(8,11),ca=cross(B,D),cb=cross(D,A),cc=cross(A,B),det=dot(A,ca),sgn=det<0?-1:1,start=dst.p.length/3;
    for(let i=0;i<src.v.length;i+=9){let p=src.v.slice(i,i+3),nn=src.v.slice(i+3,i+6),c=src.v.slice(i+6,i+9),pos=sub(add(add(add(mul(A,p[0]),mul(B,p[1])),mul(D,p[2])),m.slice(12,15)),group.pivot),normal=unit(mul(add(add(mul(ca,nn[0]),mul(cb,nn[1])),mul(cc,nn[2])),sgn));if(normal.some(x=>!Number.isFinite(x))||len(normal)<.01)normal=[0,1,0];if(pos.some(x=>!Number.isFinite(x)))throw Error('bad transform '+id+' '+n);dst.p.push(...pos);dst.n.push(...normal);dst.c.push(...c.map((q,j)=>Math.round(clamp(q*a.c[j],0,1)*255)),255)}
    for(let i=0;i<src.i.length;i+=3){let a=src.i[i]+start,b=src.i[i+1]+start,c=src.i[i+2]+start;dst.i.push(a,sgn<0?c:b,sgn<0?b:c)}
   }
   result[id]=Array.from(groups.values());
  }
  return result;
 };
 return new Function('ids',[math,stub,'const gridMesh='+grid.toString()+';',geo,src[2],src[3],"return ("+build.toString()+")(ids);"].join('\n'))(ids);
}
function encodeGLB(groups,id){
 let mats=[['skin',[0,0,0],.63,.04,5,.035],['armor',[0,0,0],.46,.14,5,.025],['membrane',[.025,.05,.09],.35,.02,6,.24],['cyan',[.02,.72,1],.38,0,8,1.4],['gold',[1,.44,.08],.38,0,8,1.4],['pink',[.72,.10,1],.38,0,8,1.4]];
 let j={asset:{version:'2.0',generator:'Pandora Model Workshop',extras:{species:id}},scene:0,scenes:[{nodes:[0]}],nodes:[{name:id,children:[]}],meshes:[],materials:mats.map(([name,em,rough,metal,renderMaterial,strength])=>({name,pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],roughnessFactor:rough,metallicFactor:metal},emissiveFactor:em,doubleSided:true,extras:{renderMaterial,em:strength}})),accessors:[],bufferViews:[],buffers:[{byteLength:0}]};
 let chunks=[],offset=0;
 function acc(data,type,ct,normalized=false,bounds=false,target){let a=ct===5126?new Float32Array(data):ct===5125?new Uint32Array(data):new Uint8Array(data);let bytes=new Uint8Array(a.buffer),pad=new Uint8Array(Math.ceil(bytes.length/4)*4);pad.set(bytes);let v=j.bufferViews.length;j.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.length,...(target?{target}:{})});chunks.push(pad);offset+=pad.length;let n=type==='SCALAR'?1:type==='VEC3'?3:4,q={bufferView:v,componentType:ct,count:data.length/n,type};if(normalized)q.normalized=true;if(bounds){q.min=Array(n).fill(Infinity);q.max=Array(n).fill(-Infinity);for(let i=0;i<data.length;i++){let k=i%n;q.min[k]=Math.min(q.min[k],data[i]);q.max[k]=Math.max(q.max[k],data[i])}}j.accessors.push(q);return j.accessors.length-1}
 let samplers=[],channels=[],vertices=0,triangles=0;
 for(let g of groups){let prims=[];for(let [mat,p] of Object.entries(g.prims)){if(!p.i.length)continue;if(p.p.some(x=>!Number.isFinite(x))||p.n.some(x=>!Number.isFinite(x))||p.i.some(x=>x<0||x>=p.p.length/3))throw Error('invalid geometry '+id);vertices+=p.p.length/3;triangles+=p.i.length/3;prims.push({attributes:{POSITION:acc(p.p,'VEC3',5126,false,true,34962),NORMAL:acc(p.n,'VEC3',5126,false,false,34962),COLOR_0:acc(p.c,'VEC4',5121,true,false,34962)},indices:acc(p.i,'SCALAR',5125,false,false,34963),material:+mat,mode:4})}
 let mi=j.meshes.length,ni=j.nodes.length;j.meshes.push({name:g.name,primitives:prims});j.nodes.push({name:g.name,mesh:mi,translation:g.pivot,extras:{axis:g.axis,sign:g.sign}});j.nodes[0].children.push(ni);
 if(g.axis!=='none'){let times=[0,.5,1,1.5,2],values=[],amp=g.axis==='z'?.45:g.axis==='x'?.30:.22;for(let t of times){let theta=Math.sin(t*Math.PI+(g.axis==='x'&&ni%2?Math.PI:0))*amp*g.sign/2;values.push(g.axis==='x'?Math.sin(theta):0,g.axis==='y'?Math.sin(theta):0,g.axis==='z'?Math.sin(theta):0,Math.cos(theta))}let si=samplers.length;samplers.push({input:acc(times,'SCALAR',5126,false,true),output:acc(values,'VEC4',5126),interpolation:'LINEAR'});channels.push({sampler:si,target:{node:ni,path:'rotation'}})}
 }
 if(channels.length)j.animations=[{name:'locomotion',samplers,channels}];j.buffers[0].byteLength=offset;
 let str=JSON.stringify(j),json=new Uint8Array(Math.ceil(str.length/4)*4);json.fill(32);for(let i=0;i<str.length;i++)json[i]=str.charCodeAt(i);
 let out=new Uint8Array(28+json.length+offset),dv=new DataView(out.buffer);dv.setUint32(0,0x46546c67,true);dv.setUint32(4,2,true);dv.setUint32(8,out.length,true);dv.setUint32(12,json.length,true);dv.setUint32(16,0x4e4f534a,true);out.set(json,20);let k=20+json.length;dv.setUint32(k,offset,true);dv.setUint32(k+4,0x004e4942,true);k+=8;for(let chunk of chunks){out.set(chunk,k);k+=chunk.length}return {bytes:out,vertices,triangles,nodes:j.nodes.length,animated:channels.length}
}
function b64(a){let table='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',out='',s='';for(let i=0;i<a.length;i+=3){let x=(a[i]<<16)|((a[i+1]||0)<<8)|(a[i+2]||0);s+=table[(x>>18)&63]+table[(x>>12)&63]+(i+1<a.length?table[(x>>6)&63]:'=')+(i+2<a.length?table[x&63]:'=');if(s.length>=16384){out+=s;s=''}}return out+s}

if(typeof require!=='undefined'&&typeof module!=='undefined'&&require.main===module){const fs=require('node:fs'),path=require('node:path');const root=path.resolve(__dirname,'..');const src=names.map(p=>fs.readFileSync(path.join(root,'src',p),'utf8'));const models=captureModels(src,ids);fs.mkdirSync(path.join(root,'assets/models'),{recursive:true});let manifest=[];for(let id of ids){let a=encodeGLB(models[id],id);fs.writeFileSync(path.join(root,'assets/models',id+'.glb'),a.bytes);manifest.push({id,bytes:a.bytes.length,vertices:a.vertices,triangles:a.triangles,nodes:a.nodes,animated:a.animated});}fs.writeFileSync(path.join(root,'assets/models/manifest.json'),JSON.stringify(manifest,null,2));console.log(manifest);}
