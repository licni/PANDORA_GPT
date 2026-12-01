
// GLB model pack: actual mesh assets with articulated node groups.
// build.py embeds the binary pack; GitHub Pages branch builds can fetch it.
const modelPack=/*MODEL_PACK*/{};
const modelIDs=new Set(species.map(s=>s.id));
const waitingModels=new Map();let inFlightModels=0;
function queueModel(id,urgent=false){
 if(!modelIDs.has(id)||modelLoads.has(id))return;
 if(waitingModels.has(id)&&!urgent)return;
 waitingModels.set(id,urgent);pumpModels();
}
function pumpModels(){
 while(inFlightModels<2&&waitingModels.size){
  const next=Array.from(waitingModels).find(([,urgent])=>urgent)||waitingModels.entries().next().value;
  const id=next[0];waitingModels.delete(id);inFlightModels++;
  loadModel(id).finally(()=>{inFlightModels--;pumpModels()});
 }
}
const loadedModels=new Map(), modelLoads=new Map();
window.__PANDORA_MODELS={loaded:[],failed:[],drawn:[],total:76};
function parseModelGLB(buffer,id){
 const d=new DataView(buffer);if(d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2||d.getUint32(8,true)!==buffer.byteLength)throw Error('Invalid GLB '+id);
 const jsonLen=d.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,jsonLen))),bin=28+jsonLen;
 function read(i){
  const a=j.accessors[i],v=j.bufferViews[a.bufferView],off=bin+(v.byteOffset||0)+(a.byteOffset||0),width={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type];
  const T={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];
  if(!T||!width||v.byteStride||a.sparse)throw Error('Unsupported packed accessor '+id);
  return {data:new T(buffer,off,a.count*width),width,scale:a.normalized?(a.componentType===5121?255:a.componentType===5123?65535:1):1};
 }
 let result=[];
 for(let [ni,node] of j.nodes.entries()){if(node.mesh===undefined)continue;let group={name:(node.name||'').replace(/\.\d{3}$/,''),pivot:node.translation||[0,0,0],axis:node.extras?.axis||'none',sign:node.extras?.sign||1,parts:[]};
 for(let [pi,p] of j.meshes[node.mesh].primitives.entries()){
  const pos=read(p.attributes.POSITION).data,nor=read(p.attributes.NORMAL).data;
  const col=p.attributes.COLOR_0==null?null:read(p.attributes.COLOR_0);
  const ind=read(p.indices).data,m=j.materials?.[p.material],mat=m?.extras?.renderMaterial||5;
  const name='asset_'+mat+'_'+id+'_'+ni+'_'+pi,v=new Float32Array(pos.length*3);
  for(let k=0;k<pos.length/3;k++){
   const a=k*3,o=k*9,c=k*(col?.width||0);
   v.set(pos.subarray(a,a+3),o);v.set(nor.subarray(a,a+3),o+3);
   for(let ch=0;ch<3;ch++)v[o+6+ch]=col?col.data[c+ch]/col.scale:1;
  }
  mesh(name,v,new Uint32Array(ind));group.parts.push({name,em:m?.extras?.em||0,pulse:m?.extras?.pulseMode||0});
 }result.push(group);}
 return result;
}
function loadModel(id){if(modelLoads.has(id))return modelLoads.get(id);const p=(async()=>{try{let data;if(modelPack[id]){let s=atob(modelPack[id]);data=Uint8Array.from(s,c=>c.charCodeAt(0)).buffer}else{let response=await fetch('assets/models/'+id+'.glb');if(!response.ok)throw Error('HTTP '+response.status);data=await response.arrayBuffer()}let g=parseModelGLB(data,id);loadedModels.set(id,g);window.__PANDORA_MODELS.loaded.push(id);return true}catch(e){window.__PANDORA_MODELS.failed.push(id);console.warn('GLB fallback',id,e);return false}})();modelLoads.set(id,p);return p;}
function faunaEmission(mode,t,offset){
 if(mode===1)return .77+.23*S(t*1.85+offset);
 if(mode===2){const crest=Math.max(0,S(t*2.9-offset));return .50+.71*crest**4;}
 if(mode===3)return .80+.23*S(t*2.1+offset)+.09*S(t*5.6-offset);
 return 1;
}
function drawAssetCreature(e,t,rider=false){
 let s=e.s,groups=loadedModels.get(s.id),k=s.size*e.scale,ph=e.phase;
 if(e!==active&&len(sub(e.p,cam.p))>Math.min(110,Math.max(27,k*4)))return false;
 if(!groups){queueModel(s.id,e===active);return false;}
 let root=mm(tr(...e.p),mm(ry(-e.yaw),mm(rx(e.pitch*.5),mm(rz(e.roll),sc(k,k,k))))),m=atlasModels.get(s.id);
 for(let [ix,g] of groups.entries()){let a=0,r=ident(),offset=ix*.61+e.home[0]*.037+e.home[2]*.019;if(g.axis==='z'){let amp=s.type.includes('whale')?.13:air(s.type)?.46:.25;a=S(ph)*amp*g.sign*(g.name.startsWith('wingRear')?.72:1);r=rz(a)}
 else if(g.axis==='y')r=ry(S(ph*.85)*.23);
 else if(g.axis==='x'){let q=Number(g.name.slice(4))||0;a=(e.speed>.3||g.name.startsWith('tendril'))?S(ph+(q/100)*8+(g.sign<0?PI:0))*.30:0;r=rx(a)}
 if(g.name.startsWith('tendril')){
  const q=Number(g.name.slice(7))||0, wave=t*1.6-q*.59+offset*.31;
  r=mm(rx(.15*S(wave)),ry(.15*C(wave*.73+q*.22)));
 }
 let model=mm(root,mm(tr(...g.pivot),r));for(let p of g.parts)place(p.name,model,[1,1,1],p.em*faunaEmission(p.pulse,t,offset));
 }
 if(rider){let h=m?.h||.18;part('ball',root,[0,h+.20,0],[.048,.090,.040],[0,0,0],hex('9bb0ba'));part('ball',root,[0,h+.32,-.02],[.032,.035,.032],[0,0,0],hex('9bb0ba'))}
 return true;
}
