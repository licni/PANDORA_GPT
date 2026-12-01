const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),src=n=>fs.readFileSync(path.join(root,'src',n),'utf8');
const folder=path.join(root,'assets/models'),records=JSON.parse(fs.readFileSync(path.join(folder,'flora-manifest.json')));
let draws=new Set(),queues=new Set(),particles=0,triangles=0;
const meshes=new Set();
const ctx=vm.createContext({species:[],window:{},TextDecoder,
 mesh(name,v,ind){assert(v.every(Number.isFinite));assert(v.length%9===0&&ind.length%3===0);assert(ind.every(x=>x<v.length/9));meshes.add(name);triangles+=ind.length/3;},
 place(name,m,c,e){assert(meshes.has(name),name);assert(m.length===16&&m.every(Number.isFinite)&&Number.isFinite(e));draws.add(name);},
 part(name,m,p,s){assert.equal(name,'spore');assert(p.every(Number.isFinite)&&s.every(x=>x>0));particles++;},
 queue:(id)=>queues.add(id)
});
vm.runInContext(src('01_math.js').slice(src('01_math.js').indexOf('const PI=')),ctx);
vm.runInContext(src('04b_assets.js'),ctx);vm.runInContext(src('04c_gardens.js'),ctx);vm.runInContext('queueModel=queue',ctx);
assert.equal(records.length,12);
assert.deepEqual(Array.from(vm.runInContext('gardenLibrary.map(x=>x.id)',ctx)),records.map(x=>x.id));
for(const r of records){
 const raw=fs.readFileSync(path.join(folder,r.id+'.glb'));assert.equal(raw.length,r.bytes);assert(r.triangles<130000);
 const j=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));assert.match(j.asset.generator,/Blender/);
 assert.equal(j.asset.extras.habitat,r.habitat);
 assert(j.materials.some(m=>m.extras?.em>=1&&m.extensions?.KHR_materials_emissive_strength));
 ctx.id=r.id;ctx.raw=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);
 vm.runInContext('loadedModels.set(id,parseModelGLB(raw,id))',ctx);
}
assert.equal(vm.runInContext('gardenSites.length',ctx),4);
assert(vm.runInContext('gardenPoints.length',ctx)>=90);
assert(vm.runInContext('gardenLibrary.every(x=>gardenPoints.some(p=>p.id===x.id))',ctx));
for(let i=0;i<4;i++){
 ctx.site=i;draws.clear();queues.clear();
 const count=vm.runInContext('gardenSelection(gardenSites[site].p,3).length',ctx);
 assert(count>=5&&count<=17);
 vm.runInContext('lastGardenCheck=-100;drawGardens(1.57,gardenSites[site].p,3,"mist")',ctx);
 assert(draws.size>5&&queues.size>0);
}
assert(particles>0);
console.log(`${records.length} Blender GLBs / ${triangles} triangles; all 4 garden tours place assets; wind/current and spore draw paths pass`);
