// Native WebGPU backend. Shares scene meshes, instances, camera and simulation with WebGL2.
async function initGPU(canvas){
 const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'});if(!adapter)throw Error('No WebGPU adapter');
 const device=await adapter.requestDevice(),context=canvas.getContext('webgpu');if(!context){device.destroy();throw Error('No WebGPU canvas context')}
 const format=navigator.gpu.getPreferredCanvasFormat();
 const commonWGSL=`
struct Globals { vp:mat4x4f, eye:vec4f, sun:vec4f, fog:vec4f, params:vec4f, forward:vec4f, right:vec4f, up:vec4f, lightVP:mat4x4f, effects:vec4f };
@group(0) @binding(0) var<uniform> g:Globals;
fn hash(p0:vec3f)->f32{let p=fract(p0*.3183099+vec3f(.13,.37,.71))*17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
fn noise3(p:vec3f)->f32{let i=floor(p);let q=fract(p);let f=q*q*(3.-2.*q);return mix(mix(mix(hash(i),hash(i+vec3f(1,0,0)),f.x),mix(hash(i+vec3f(0,1,0)),hash(i+vec3f(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3f(0,0,1)),hash(i+vec3f(1,0,1)),f.x),mix(hash(i+vec3f(0,1,1)),hash(i+vec3f(1,1,1)),f.x),f.y),f.z);}
fn fb(p:vec3f)->f32{return .58*noise3(p)+.28*noise3(p*2.1)+.14*noise3(p*4.3);}
`;
 const geometry=commonWGSL+`
struct Obj { material:u32, water:u32, pad0:u32, pad1:u32 };
@group(1) @binding(0) var<uniform> o:Obj;
@group(2) @binding(0) var shadowMap:texture_depth_2d;
@group(2) @binding(1) var shadowSampler:sampler_comparison;
@group(2) @binding(2) var sceneColor:texture_2d<f32>;
@group(2) @binding(3) var sceneSampler:sampler;
struct Vin { @location(0) p:vec3f, @location(1) n:vec3f, @location(2) tint:vec3f, @location(3) a:vec4f, @location(4) b:vec4f, @location(5) c:vec4f, @location(6) d:vec4f, @location(7) paint:vec4f };
struct Vout { @builtin(position) clip:vec4f, @location(0) pos:vec3f, @location(1) normal:vec3f, @location(2) color:vec3f, @location(3) local:vec3f, @location(4) em:f32 };
fn worldPos(i:Vin)->vec4f{let m=mat4x4f(i.a,i.b,i.c,i.d);var local=i.p;let t=g.params.x;if(o.material==5u){local.x+=sin(t*1.8+local.z*7.+i.d.x*.03)*.018*max(0.,local.z);}if(o.material==6u){local.y+=sin(t*2.2+local.x*3.+i.d.z*.04)*.045*abs(local.x);}var w=m*vec4f(local,1);
if(o.water==1u){w.y+=.24*sin(w.x*.12+t*1.8)+.15*sin(w.z*.18-t*1.4);}
if(o.material==4u){w.x+=sin(t*.8+w.z*.025)*.10*abs(i.p.y);w.z+=cos(t*.7+w.x*.035)*.08*abs(i.p.y);}
return w;}
@vertex fn shadowVS(i:Vin)->@builtin(position) vec4f{return g.lightVP*worldPos(i);}
@vertex fn vs(i:Vin)->Vout{var v:Vout;let w=worldPos(i);let a=i.a.xyz;let b=i.b.xyz;let c=i.c.xyz;let det=dot(a,cross(b,c));let signDet=select(-1.,1.,det>=0.);let n=(cross(b,c)*i.n.x+cross(c,a)*i.n.y+cross(a,b)*i.n.z)*signDet;
v.clip=g.vp*w;v.pos=w.xyz;v.normal=normalize(n+vec3f(0,.000001,0));v.color=i.tint*i.paint.rgb;v.local=i.p;v.em=i.paint.a;return v;}
fn shadeShadow(p:vec3f,n:vec3f)->f32{let clip=g.lightVP*vec4f(p+n*.16,1);let uv=vec2f(clip.x*.5+.5,.5-clip.y*.5);if(any(uv<vec2f(.002))||any(uv>vec2f(.998))||clip.z<0.||clip.z>1.){return 1.;}let texel=1./vec2f(textureDimensions(shadowMap));var sum=0.;for(var x:i32=-1;x<=1;x++){for(var y:i32=-1;y<=1;y++){sum+=textureSampleCompareLevel(shadowMap,shadowSampler,uv+vec2f(f32(x),f32(y))*texel,clip.z-.0008);}}return mix(.29,1.,sum/9.);}
@fragment fn fs(i:Vout,@builtin(front_facing) front:bool)->@location(0) vec4f{
var N=normalize(i.normal);if(!front){N=-N;}let V=normalize(g.eye.xyz-i.pos);let dist=length(g.eye.xyz-i.pos);let sun=g.sun.xyz;let day=g.params.y;let t=g.params.x;let under=g.params.z>0.5;
let detail=fb(i.pos*1.8);let d0=fb(i.pos*.11);let fine=noise3(i.local*38.);var base=i.color;var rough=.7;var trans=0.;var pattern=0.;
switch o.material {
case 1u:{let grass=smoothstep(.33,.68,d0+detail*.19);let slope=1.-abs(N.y);let moss=mix(vec3f(.37,.51,.28),vec3f(.12,.26,.15),grass);let rock=mix(vec3f(.32,.36,.35),vec3f(.61,.62,.53),detail);if(i.pos.y>4.){base=mix(base*moss*2.4,rock,smoothstep(.24,.72,slope));}else{base*=mix(.76,1.18,detail);}base*=.84+.28*d0;}
case 2u:{let strata=.5+.5*sin(i.pos.y*.43+fb(i.pos*.075)*8.);let crack=pow(1.-abs(2.*noise3(i.pos*vec3f(.16,1.2,.16))-1.),9.);base*=.60+.40*detail+.24*strata;base*=1.-crack*.38;let moss=smoothstep(.45,.82,d0)*smoothstep(.28,.87,N.y);base=mix(base,vec3f(.18,.32,.16),moss*.7);}
case 3u:{let bark=fb(i.local*vec3f(22,2,22));base*=.50+.7*bark;let streak=pow(.5+.5*sin(atan2(i.local.z,i.local.x)*19.+i.local.y*3.+bark*4.),9.);base*=1.-streak*.28;}
case 4u:{base*=.63+.45*fine+.18*detail;trans=.32;rough=.85;}
case 5u:{let stripe=.5+.5*sin(i.local.z*27.+sin(i.local.x*15.+i.local.y*11.)*2.3);let scales=noise3(i.local*145.);let ridges=pow(.5+.5*sin(i.local.z*170.+noise3(i.local*52.)*5.),7.);base*=.79+.17*stripe+.22*scales-.12*ridges;pattern=pow(.5+.5*sin(i.local.z*30.+sin(i.local.x*17.)*3.),17.);rough=.42;}
case 7u:{let streak=.65+.35*sin(i.local.x*65.+i.local.y*13.+t*9.);base*=streak;trans=.65;rough=.25;}
case 8u:{base*=1.35;rough=.4;}
case 6u:{let vein=pow(.5+.5*sin(atan2(i.local.x+.002,i.local.z+.002)*24.+i.local.z*13.),12.);base*=.70+.30*fine+.16*vein;trans=.68;pattern=vein;rough=.32;}
default:{base*=.84+.22*fine;}
}
let nd=max(0.,dot(N,sun));let hemi=.5+.5*N.y;let ambient=mix(vec3f(.12,.16,.22),vec3f(.40,.49,.46),day)*mix(.52,1.16,hemi);let direct=mix(vec3f(.13,.17,.29),vec3f(1.,.91,.73),day)*nd*shadeShadow(i.pos,N);
let rim=pow(1.-max(0.,dot(N,V)),3.);let spec=pow(max(0.,dot(N,normalize(V+sun))),mix(70.,12.,rough))*(1.-rough)*nd;
var c=base*(ambient+direct)+vec3f(.95,.90,.77)*spec*.4*day+base*trans*max(0.,dot(-N,sun))*.66*day;
c+=base*rim*vec3f(.10,.23,.31)*(.5+day*.4);c+=i.color*i.em*(.45+pattern*.55)*(1.65-day*.85);
if(g.params.w>.5){c+=base*max(0.,dot(N,V))*exp(-dist*.065)*.9;}
if(i.pos.y<0.&&o.water==0u){let ca=pow(.5+.5*sin(i.pos.x*.32+sin(i.pos.z*.21+t)*2.)*sin(i.pos.z*.33-t*.8),6.);c*=vec3f(.48,.91,1.);c+=vec3f(.06,.19,.20)*ca*exp(i.pos.y*.045)*day;}
if(o.water==1u){let wave=sin(i.pos.x*.13+i.pos.z*.037+t*1.4)+.4*sin(i.pos.z*.31-t*1.8);N=normalize(vec3f(.20*cos(i.pos.x*.13+i.pos.z*.037+t*1.4)+.06*cos(i.pos.z*.58+t),1.,.12*cos(i.pos.z*.31-t*1.8)+.035*sin(i.pos.x*.8+t)));let fre=pow(1.-abs(dot(N,V)),4.);let sparkle=pow(max(0.,dot(reflect(-sun,N),V)),100.);let streak=smoothstep(.67,.96,noise3(vec3f(i.pos.xz*.38,t*.18)))*smoothstep(.45,1.1,wave);let dim=vec2f(textureDimensions(sceneColor));let uv=i.clip.xy/dim;let refr=textureSampleLevel(sceneColor,sceneSampler,clamp(uv+N.xz*.009,vec2f(0),vec2f(1)),0.).rgb;let reflectSky=mix(g.fog.xyz,vec3f(.12,.32,.57),max(0.,reflect(-V,N).y));c=mix(refr*vec3f(.56,.91,.91)+vec3f(.01,.08,.09),reflectSky,fre*.90)+sparkle*vec3f(1.,.86,.58)*day+streak*vec3f(.17,.28,.27)*day;return vec4f(mix(c,g.fog.xyz,1.-exp(-dist*.001)),.94);}
let density=select(.00105+max(0.,1.-(i.pos.y+g.eye.y)/320.)*.00072,.010,under);let fc=select(g.fog.xyz,mix(vec3f(.008,.045,.085),vec3f(.025,.23,.27),exp(min(0.,g.eye.y)*.045)),under);let haze=1.-exp(-dist*density*(1.+g.effects.x*2.2));let shaft=pow(max(0.,dot(-V,sun)),16.)*day*haze*.19;c=mix(c,fc,haze)+vec3f(1.,.82,.50)*shaft;return vec4f(max(c,vec3f(0)),1.);
}`;
 const skyWGSL=commonWGSL+`
struct SkyOut{@builtin(position) pos:vec4f,@location(0) uv:vec2f};
@vertex fn vs(@builtin(vertex_index) id:u32)->SkyOut{var o:SkyOut;let p=vec2f(f32((id<<1u)&2u),f32(id&2u))*2.-1.;o.pos=vec4f(p,0,1);o.uv=p;return o;}
@fragment fn fs(i:SkyOut)->@location(0) vec4f{let day=g.params.y;let d=normalize(g.forward.xyz+g.right.xyz*i.uv.x*g.right.w*g.forward.w+g.up.xyz*i.uv.y*g.forward.w);let y=max(d.y,0.);if(g.params.z>.5){return vec4f(mix(vec3f(.008,.04,.08),vec3f(.025,.25,.31),y),1.);}let horizon=mix(vec3f(.07,.10,.20),vec3f(.61,.78,.94),day);let zenith=mix(vec3f(.012,.022,.075),vec3f(.045,.22,.56),day);var c=mix(horizon,zenith,pow(y,.45));let sd=max(0.,dot(d,g.sun.xyz));c+=vec3f(1.,.60,.24)*pow(sd,18.)*(.35+day*.25)+vec3f(1.,.9,.65)*pow(sd,1700.)*2.;let planet=normalize(vec3f(-.42,.65,-.72));let pd=dot(d,planet);if(pd>.948){let r=sqrt(max(0.,1.-pd*pd))/.319;let stripe=fb(vec3f(d.x*12.,d.y*45.,2.));let shade=.35+.65*sqrt(max(0.,1.-r*r));c=mix(c,mix(vec3f(.29,.51,.69),vec3f(.85,.88,.83),stripe)*shade,.85);}let star=hash(floor(d*420.));c+=step(.998,star)*pow(1.-day,2.)*1.4;let p=d.xz/max(.15,d.y+.14)*2.8+vec2f(g.params.x*.011,0.);let cl=fb(vec3f(p,2.1));let clouds=smoothstep(.42,.72,cl)*smoothstep(-.04,.14,d.y);let cloudColor=mix(vec3f(.12,.17,.28),vec3f(.91,.94,.91),day);c=mix(c,cloudColor*(.68+.40*fb(vec3f(p+vec2f(.1),2.3))),clouds*.92);c=mix(c,vec3f(.27,.35,.42),g.effects.x*.55);c+=vec3f(.65,.78,1.)*g.effects.y;return vec4f(c,1.);}
`;
 // Render to linear HDR; a second pass performs tone mapping and a bounded glow convolution.
 const postWGSL=`
@group(0) @binding(0) var tex:texture_2d<f32>;
@group(0) @binding(1) var samp:sampler;
@group(0) @binding(2) var depthTex:texture_depth_2d;
struct O{@builtin(position) pos:vec4f,@location(0) uv:vec2f};
@vertex fn vs(@builtin(vertex_index) id:u32)->O{var o:O;let p=vec2f(f32((id<<1u)&2u),f32(id&2u));o.pos=vec4f(p*2.-1.,0,1);o.uv=vec2f(p.x,1.-p.y);return o;}
fn bright(c:vec3f)->vec3f{return max(c-vec3f(.83),vec3f(0));}
@fragment fn fs(i:O)->@location(0) vec4f{let px=1./vec2f(textureDimensions(tex));var c=textureSample(tex,samp,i.uv).rgb;var glow=vec3f(0);for(var k:i32=1;k<=4;k++){let d=px*f32(k)*2.;glow+=bright(textureSample(tex,samp,i.uv+vec2f(d.x,0)).rgb)+bright(textureSample(tex,samp,i.uv-vec2f(d.x,0)).rgb)+bright(textureSample(tex,samp,i.uv+vec2f(0,d.y)).rgb)+bright(textureSample(tex,samp,i.uv-vec2f(0,d.y)).rgb);}let dims=vec2i(textureDimensions(depthTex));let loc=clamp(vec2i(i.uv*vec2f(dims)),vec2i(1),dims-vec2i(2));let z=textureLoad(depthTex,loc,0);var ao=0.;for(var j:i32=0;j<4;j++){let v=select(vec2i(0,3),vec2i(3,0),j<2)*select(-1,1,(j%2)==0);let neighbor=textureLoad(depthTex,clamp(loc+v,vec2i(0),dims-vec2i(1)),0);ao+=smoothstep(.00003,.0015,z-neighbor);}c*=1.-ao*.055;c+=glow*.045;c=max(c,vec3f(0));c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return vec4f(pow(clamp(c,vec3f(0),vec3f(1)),vec3f(1./2.2)),1.);}
`;
 const module=async(code,label)=>{let m=device.createShaderModule({code,label});let info=await m.getCompilationInfo();let errors=info.messages.filter(m=>m.type==='error');if(errors.length)throw Error(label+': '+errors.map(e=>e.lineNum+': '+e.message).join('; '));return m};
 const [gm,sm,pm]=await Promise.all([module(geometry,'world'),module(skyWGSL,'sky'),module(postWGSL,'HDR')]);
 const globalLayout=device.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:'uniform'}}]});
 const objectLayout=device.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:'uniform'}}]});
 const shadowLayout=device.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:'depth'}},{binding:1,visibility:GPUShaderStage.FRAGMENT,sampler:{type:'comparison'}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:'float'}},{binding:3,visibility:GPUShaderStage.FRAGMENT,sampler:{type:'filtering'}}]});
 const pipelineLayout=device.createPipelineLayout({bindGroupLayouts:[globalLayout,objectLayout,shadowLayout]});
 const vertexBuffers=[{arrayStride:36,attributes:[0,1,2].map(i=>({shaderLocation:i,offset:i*12,format:'float32x3'}))},{arrayStride:80,stepMode:'instance',attributes:[0,1,2,3,4].map(i=>({shaderLocation:i+3,offset:i*16,format:'float32x4'}))}];
 const target='rgba16float',depthFormat='depth24plus';
 const depth={format:depthFormat,depthWriteEnabled:true,depthCompare:'less-equal'};
 const desc={layout:pipelineLayout,vertex:{module:gm,entryPoint:'vs',buffers:vertexBuffers},fragment:{module:gm,entryPoint:'fs',targets:[{format:target}]},primitive:{topology:'triangle-list',cullMode:'none'},depthStencil:depth};
 const blend={color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha',operation:'add'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha',operation:'add'}};
 const [opaque,water,sky,post,shadowPipeline]=await Promise.all([
 device.createRenderPipelineAsync(desc),
 device.createRenderPipelineAsync({...desc,fragment:{...desc.fragment,targets:[{format:target,blend}]},depthStencil:{...depth,depthWriteEnabled:false}}),
 device.createRenderPipelineAsync({layout:device.createPipelineLayout({bindGroupLayouts:[globalLayout]}),vertex:{module:sm,entryPoint:'vs'},fragment:{module:sm,entryPoint:'fs',targets:[{format:target}]},primitive:{topology:'triangle-list'},depthStencil:{...depth,depthWriteEnabled:false,depthCompare:'always'}}),
 device.createRenderPipelineAsync({layout:'auto',vertex:{module:pm,entryPoint:'vs'},fragment:{module:pm,entryPoint:'fs',targets:[{format}]},primitive:{topology:'triangle-list'}}),device.createRenderPipelineAsync({layout:device.createPipelineLayout({bindGroupLayouts:[globalLayout,objectLayout]}),vertex:{module:gm,entryPoint:'shadowVS',buffers:vertexBuffers},primitive:{topology:'triangle-list',cullMode:'none'},depthStencil:{format:'depth32float',depthWriteEnabled:true,depthCompare:'less',depthBias:2,depthBiasSlopeScale:1.5}})]);
 context.configure({device,format,alphaMode:'opaque'});
 const uniform=device.createBuffer({size:256,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),globalBind=device.createBindGroup({layout:globalLayout,entries:[{binding:0,resource:{buffer:uniform}}]});
 const sampler=device.createSampler({magFilter:'linear',minFilter:'linear'}),binds=new Map();
 function objectBind(material,water){let key=material+':'+water;if(binds.has(key))return binds.get(key);let b=device.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});device.queue.writeBuffer(b,0,new Uint32Array([material,water,0,0]));let bind=device.createBindGroup({layout:objectLayout,entries:[{binding:0,resource:{buffer:b}}]});binds.set(key,bind);return bind}
 function buffer(data,usage){let b=device.createBuffer({size:Math.max(4,data.byteLength),usage:usage|GPUBufferUsage.COPY_DST});device.queue.writeBuffer(b,0,data);return b}
 let serial=0;let hdr=null,zbuf=null,sceneCopy=null,postBind=null,shadowBind=null,w=0,h=0,first=true,firstError=null;const shadowSize=1024;const shadowTex=device.createTexture({size:[shadowSize,shadowSize],format:'depth32float',usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING});const shadowSampler=device.createSampler({compare:'less-equal',minFilter:'linear',magFilter:'linear'});
 device.addEventListener('uncapturederror',e=>{console.error(e.error);firstError=e.error;});
 device.lost.then(info=>{if(info.reason!=='destroyed')pandoraError('WebGPU device lost: '+info.message)});
 function size(){if(w===canvas.width&&h===canvas.height&&hdr)return;w=canvas.width;h=canvas.height;hdr?.destroy();zbuf?.destroy();sceneCopy?.destroy();hdr=device.createTexture({size:[w,h],format:target,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_SRC});zbuf=device.createTexture({size:[w,h],format:depthFormat,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING});sceneCopy=device.createTexture({size:[w,h],format:target,usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING});postBind=device.createBindGroup({layout:post.getBindGroupLayout(0),entries:[{binding:0,resource:hdr.createView()},{binding:1,resource:sampler},{binding:2,resource:zbuf.createView()}]});shadowBind=device.createBindGroup({layout:shadowLayout,entries:[{binding:0,resource:shadowTex.createView()},{binding:1,resource:shadowSampler},{binding:2,resource:sceneCopy.createView()},{binding:3,resource:sampler}]})}
 function mesh(verts,indices){return {vb:buffer(new Float32Array(verts),GPUBufferUsage.VERTEX),ib:buffer(new Uint32Array(indices),GPUBufferUsage.INDEX),count:indices.length,static:[],dynamic:[],instance:null,capacity:0,staticRef:null,staticCount:0,dyn:null,dynCapacity:0}}
 function draw(pass,name,m){let a=m.visible||m.static,n=a.length/20,k=m.dynamic.length/20;if(!n&&!k)return;pass.setBindGroup(1,objectBind(materialId(name),name==='water'?1:0));pass.setVertexBuffer(0,m.vb);pass.setIndexBuffer(m.ib,'uint32');
 if(n){if(!m.instance||m.capacity<a.length*4){m.instance?.destroy();m.capacity=Math.max(80,a.length*4);m.instance=device.createBuffer({size:m.capacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});m.staticRef=null;}if(m.staticRef!==a){device.queue.writeBuffer(m.instance,0,new Float32Array(a));m.staticRef=a;}pass.setVertexBuffer(1,m.instance);pass.drawIndexed(m.count,n);}
 if(k){let bytes=m.dynamic.length*4;if(!m.dyn||m.dynCapacity<bytes){m.dyn?.destroy();m.dynCapacity=Math.max(80,Math.ceil(bytes*1.5/4)*4);m.dyn=device.createBuffer({size:m.dynCapacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});}if(m.uploadSerial!==serial){device.queue.writeBuffer(m.dyn,0,new Float32Array(m.dynamic));m.uploadSerial=serial;}pass.setVertexBuffer(1,m.dyn);pass.drawIndexed(m.count,k);}}
 function render(cam,t,day,lamp){serial++;if(first){device.pushErrorScope('validation');first=false;}size();let d=direction(cam.yaw,cam.pitch),right=unit(cross(d,[0,1,0])),up=cross(right,d),sun=unit([.45,.12+day*.8,-.55]),aspect=w/h,zoom=Math.tan(cam.fov/2),fc=[mix(.07,.62,day),mix(.10,.77,day),mix(.18,.79,day)];let projection=persp(cam.fov,aspect,.12,2600);projection[10]=(projection[10]-1)*.5;projection[14]*=.5;const vp=mm(projection,look(cam.p,d));let center=add(cam.p,mul(d,55)),lightEye=add(center,mul(sun,260)),radius=165,near=.1,far=650;let ortho=[1/radius,0,0,0,0,1/radius,0,0,0,0,1/(near-far),0,0,0,near/(near-far),1],lightVP=mm(ortho,look(lightEye,mul(sun,-1)));let wet=weather==='rain'||weather==='storm',mist=weather==='mist'?.65:wet?.8:0,flash=weather==='storm'&&S(t*1.9)> .985? .45:0;let values=new Float32Array([...vp,...cam.p,0,...sun,0,...fc,0,t,day,cam.p[1]<-.15?1:0,lamp?1:0,...d,zoom,...right,aspect,...up,0,...lightVP,mist,flash,0,0]);device.queue.writeBuffer(uniform,0,values);updateVisibility(cam,d,aspect);
 let enc=device.createCommandEncoder();let sh=enc.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:shadowTex.createView(),depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'store'}});sh.setPipeline(shadowPipeline);sh.setBindGroup(0,globalBind);for(let [name,m] of Object.entries(meshes))if(!['water','waterfall','spore','petal','ribbon','fern','leaf','frond','tentacle','horn','tail'].includes(name))draw(sh,name,m);sh.end();let p=enc.beginRenderPass({colorAttachments:[{view:hdr.createView(),clearValue:{r:0,g:0,b:0,a:1},loadOp:'clear',storeOp:'store'}],depthStencilAttachment:{view:zbuf.createView(),depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'store'}});
 p.setPipeline(sky);p.setBindGroup(0,globalBind);p.draw(3);p.setPipeline(opaque);p.setBindGroup(0,globalBind);p.setBindGroup(2,shadowBind);for(let [name,m]of Object.entries(meshes))if(name!=='water')draw(p,name,m);p.end();enc.copyTextureToTexture({texture:hdr},{texture:sceneCopy},[w,h,1]);let wp=enc.beginRenderPass({colorAttachments:[{view:hdr.createView(),loadOp:'load',storeOp:'store'}],depthStencilAttachment:{view:zbuf.createView(),depthLoadOp:'load',depthStoreOp:'store'}});wp.setPipeline(water);wp.setBindGroup(0,globalBind);wp.setBindGroup(2,shadowBind);draw(wp,'water',meshes.water);wp.end();
 let q=enc.beginRenderPass({colorAttachments:[{view:context.getCurrentTexture().createView(),clearValue:{r:0,g:0,b:0,a:1},loadOp:'clear',storeOp:'store'}]});q.setPipeline(post);q.setBindGroup(0,postBind);q.draw(3);q.end();device.queue.submit([enc.finish()]);}
 async function firstFrame(){let err=await device.popErrorScope();await device.queue.onSubmittedWorkDone();if(err||firstError)throw Error((err||firstError).message);}
 return {mesh,render,firstFrame};
}
