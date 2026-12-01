const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),src=n=>fs.readFileSync(path.join(root,'src',n),'utf8');
const folder=path.join(root,'assets/models'),records=JSON.parse(fs.readFileSync(path.join(folder,'world-manifest.json')));
let draws=new Set(),queues=new Set(),particles=0,triangles=0;
const meshes=new Set();
const ctx=vm.createContext({species:[],window:{},TextDecoder,
 mesh(name,v,ind){assert(v.every(Number.isFinite));assert(v.length%9===0&&ind.length%3===0);assert(ind.every(x=>x<v.length/9));meshes.add(name);triangles+=ind.length/3;},
 place(name,m,c,e){assert(meshes.has(name),name);assert(m.length===16&&m.every(Number.isFinite)&&Number.isFinite(e));draws.add(name);},
 part(name,m,p,s){assert.equal(name,'spore');assert(p.every(Number.isFinite)&&s.every(x=>x>0));particles++;},
 queue:(id)=>queues.add(id)
});
vm.runInContext(src('01_math.js').slice(src('01_math.js').indexOf('const PI=')),ctx);
vm.runInContext(src('04b_assets.js'),ctx);vm.runInContext(src('04c_gardens.js'),ctx);vm.runInContext(src('04d_landmarks.js'),ctx);vm.runInContext('queueModel=queue',ctx);
assert.equal(records.length,22);
assert(vm.runInContext('landmarkTours.length===6',ctx));
assert.deepEqual(new Set(Array.from(vm.runInContext('landmarkPoints.filter(p=>p.id.startsWith("env_")).map(p=>p.id)',ctx))),new Set(records.map(x=>x.id)));
for(const r of records){
 const raw=fs.readFileSync(path.join(folder,r.id+'.glb'));assert.equal(raw.length,r.bytes);assert(r.triangles<250000);
 const j=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));assert.match(j.asset.generator,/Blender/);
 assert.equal(j.asset.extras.habitat,r.habitat);
 assert(j.meshes.length>0);
 ctx.id=r.id;ctx.raw=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);
 vm.runInContext('loadedModels.set(id,parseModelGLB(raw,id))',ctx);
}
assert(vm.runInContext('landmarkPoints.length',ctx)>=45);
for(let i=0;i<6;i++){
 ctx.site=i;draws.clear();queues.clear();
 const count=vm.runInContext('worldDetailSelection(landmarkTours[site].p,3).length',ctx);
 assert(count>=5&&count<=13);
 assert.equal(vm.runInContext('worldDetailSelection(landmarkTours[site].p,3)[0][1].site',ctx),i);
 vm.runInContext('nextLandmarkCheck=-1;drawLandmarks(1.57,landmarkTours[site].p,3)',ctx);
 assert(draws.size>=2&&queues.size>=4);
}
assert(particles>=60);
console.log(`${records.length} Blender GLBs / ${triangles} triangles; 6 landmark tours and water/vent draw paths pass`);
