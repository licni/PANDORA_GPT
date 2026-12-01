
// GLB model pack: actual mesh assets with articulated node groups.
// build.py embeds the binary pack; GitHub Pages branch builds can fetch it.
const modelPack=/*MODEL_PACK*/{};
const modelIDs=['vaerun','veltharon','veyrath','korun','neravi','veilkhar','lumenray','nimbora'];
const loadedModels=new Map(), modelLoads=new Map();
window.__PANDORA_MODELS={loaded:[],failed:[]};
function parseModelGLB(buffer,id){
 const d=new DataView(buffer);if(d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2||d.getUint32(8,true)!==buffer.byteLength)throw Error('Invalid GLB '+id);
 const jsonLen=d.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,jsonLen))),bin=28+jsonLen;
 function read(i){let a=j.accessors[i],v=j.bufferViews[a.bufferView],off=bin+(v.byteOffset||0)+(a.byteOffset||0),n=a.count*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type]);if(a.componentType===5126)return new Float32Array(buffer,off,n);if(a.componentType===5125)return new Uint32Array(buffer,off,n);if(a.componentType===5121)return new Uint8Array(buffer,off,n);throw Error('Unsupported accessor');}
 let result=[];
 for(let [ni,node] of j.nodes.entries()){if(node.mesh===undefined)continue;let group={name:node.name,pivot:node.translation||[0,0,0],axis:node.extras?.axis||'none',sign:node.extras?.sign||1,parts:[]};
 for(let [pi,p] of j.meshes[node.mesh].primitives.entries()){let pos=read(p.attributes.POSITION),nor=read(p.attributes.NORMAL),col=read(p.attributes.COLOR_0),ind=read(p.indices),m=j.materials[p.material],mat=m.extras?.renderMaterial||5,name='asset_'+mat+'_'+id+'_'+ni+'_'+pi,v=new Float32Array(pos.length*3);
 for(let k=0;k<pos.length/3;k++){let a=k*3,c=k*4,o=k*9;v.set([pos[a],pos[a+1],pos[a+2],nor[a],nor[a+1],nor[a+2],col[c]/255,col[c+1]/255,col[c+2]/255],o)}
 mesh(name,v,ind);group.parts.push({name,em:m.extras?.em||0});
 }result.push(group);}
 return result;
}
function loadModel(id){if(modelLoads.has(id))return modelLoads.get(id);const p=(async()=>{try{let data;if(modelPack[id]){let s=atob(modelPack[id]);data=Uint8Array.from(s,c=>c.charCodeAt(0)).buffer}else{let response=await fetch('assets/models/'+id+'.glb');if(!response.ok)throw Error('HTTP '+response.status);data=await response.arrayBuffer()}let g=parseModelGLB(data,id);loadedModels.set(id,g);window.__PANDORA_MODELS.loaded.push(id);return true}catch(e){window.__PANDORA_MODELS.failed.push(id);console.warn('GLB fallback',id,e);return false}})();modelLoads.set(id,p);return p;}
async function loadModelPack(){for(let id of modelIDs)await loadModel(id)}
function drawAssetCreature(e,t,rider=false){
 let s=e.s,groups=loadedModels.get(s.id),k=s.size*e.scale,ph=e.phase;if(!groups)return false;
 if(e!==active&&len(sub(e.p,cam.p))>Math.max(75,k*9))return false;
 let root=mm(tr(...e.p),mm(ry(-e.yaw),mm(rx(e.pitch*.5),mm(rz(e.roll),sc(k,k,k))))),m=atlasModels.get(s.id);
 for(let g of groups){let a=0,r=ident();if(g.axis==='z'){let amp=s.type.includes('whale')?.13:air(s.type)?.46:.25;a=S(ph)*amp*g.sign*(g.name.startsWith('wingRear')?.72:1);r=rz(a)}
 else if(g.axis==='y')r=ry(S(ph*.85)*.23);
 else if(g.axis==='x'){let q=Number(g.name.slice(4))||0;a=e.speed>.3?S(ph+(q/100)*8+(g.sign<0?PI:0))*.30:0;r=rx(a)}
 let model=mm(root,mm(tr(...g.pivot),r));for(let p of g.parts)place(p.name,model,[1,1,1],p.em);
 }
 if(rider){let h=m?.h||.18;part('ball',root,[0,h+.20,0],[.048,.090,.040],[0,0,0],hex('9bb0ba'));part('ball',root,[0,h+.32,-.02],[.032,.035,.032],[0,0,0],hex('9bb0ba'))}
 return true;
}
