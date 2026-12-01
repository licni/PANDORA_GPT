const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'), folder=path.resolve(process.argv[2]||path.join(root,'assets/models'));
const records=JSON.parse(fs.readFileSync(path.join(folder,'manifest.json')));
const fauna=fs.readFileSync(path.join(root,'src/04_fauna.js'),'utf8');
const ids=Array.from(fauna.matchAll(/^\['([a-z]+)'/gm),x=>x[1]);
assert.deepEqual(records.map(m=>m.id),ids);
let meshCount=0,total=0;
const context=vm.createContext({species:ids.map(id=>({id})), window:{}, TextDecoder,S:Math.sin,
 mesh(name,v,ind){
  assert(v.length%9===0 && ind.length%3===0,name);assert(v.every(Number.isFinite),name);
  assert(ind.every(x=>x<v.length/9),name);
  meshCount++;total+=ind.length/3;
 }});
vm.runInContext(fs.readFileSync(path.join(root,'src/04b_assets.js'),'utf8'),context);
const names=new Set();
for (const m of records){
 const raw=fs.readFileSync(path.join(folder,m.id+'.glb'));assert.equal(raw.length,m.bytes);
 const j=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
 assert.match(j.asset.generator,/Blender/);assert.equal(j.asset.extras.species,m.id);
 assert(j.materials.some(m=>m.extras?.pulseMode>0 && m.extensions?.KHR_materials_emissive_strength?.emissiveStrength>1),m.id+' emission');
 assert.ok(j.animations.some(a=>a.name==='Locomotion'&&a.channels.length>=1),m.id);
 const sig=j.accessors.filter(a=>a.type==='VEC3'&&a.min&&a.max).map(a=>[a.count,a.min,a.max]);
 const key=JSON.stringify(sig);assert(!names.has(key),m.id+' duplicate geometry');names.add(key);
 context.bytes=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);context.id=m.id;
 const groups=vm.runInContext('parseModelGLB(bytes,id)',context);
 assert.equal(groups.length,m.nodes);
 assert(groups.some(g=>g.parts.some(p=>p.pulse>0&&p.em>1)),m.id+' parsed pulse');
 if(['nemeth','glassdrifter','abyssjelly','ceph'].includes(m.id)){
   assert.equal(groups.filter(g=>g.name.startsWith('tendril')).length,8);
   assert(j.materials.some(m=>m.name==='Lantern'));
   assert(j.animations[0].channels.length>=8);
 }
}
console.log(ids.length+' Blender GLBs parsed by PANDORA renderer; '+meshCount+' material primitives, '+total+' exported triangles');

for(let mode=1;mode<=3;mode++){
 context.mode=mode;
 const curve=vm.runInContext('Array.from({length:60},(_,i)=>faunaEmission(mode,i/10,.7))',context);
 assert(Math.min(...curve)>0&&Math.max(...curve)-Math.min(...curve)>.2);
}
console.log('All species retain emissive materials, and pulse curves and jelly tendril groups passed');
