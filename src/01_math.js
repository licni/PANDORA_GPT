'use strict';
const $=id=>document.getElementById(id);let canvas=$('world'),gl=null,gpu=null,engine='WebGL2';
const forcedGL=new URLSearchParams(location.search).get('renderer')==='webgl2';
if(!forcedGL&&navigator.gpu){try{gpu=await initGPU(canvas);engine='WebGPU';}catch(e){console.warn('WebGPU fallback:',e);let replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;}}
if(!gpu){gl=canvas.getContext('webgl2',{antialias:true,alpha:false});if(!gl)throw Error('此裝置不支援 WebGPU 或 WebGL2。');}
window.__PANDORA_ENGINE=engine;
const PI=Math.PI,TAU=2*PI,S=Math.sin,C=Math.cos,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const v=(x=0,y=0,z=0)=>[x,y,z], add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),len=a=>Math.hypot(...a),unit=a=>mul(a,1/Math.max(len(a),1e-8)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
let seed=4271;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}const rand=(a,b)=>mix(a,b,rnd());
const ident=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function mm(a,b){let o=Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++)o[j*4+i]=a[i]*b[j*4]+a[4+i]*b[j*4+1]+a[8+i]*b[j*4+2]+a[12+i]*b[j*4+3];return o}
function tr(x,y,z){let m=ident();m[12]=x;m[13]=y;m[14]=z;return m}
function sc(x,y,z){return [x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1]}
function ry(a){return [C(a),0,-S(a),0,0,1,0,0,S(a),0,C(a),0,0,0,0,1]}
function rx(a){return [1,0,0,0,0,C(a),S(a),0,0,-S(a),C(a),0,0,0,0,1]}
function rz(a){return [C(a),S(a),0,0,-S(a),C(a),0,0,0,0,1,0,0,0,0,1]}
function xf(p,s=[1,1,1],r=[0,0,0]){return mm(tr(...p),mm(ry(r[1]),mm(rx(r[0]),mm(rz(r[2]),sc(...s)))))}
function persp(f,aspect,n,far){let k=1/Math.tan(f/2);return [k/aspect,0,0,0,0,k,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0]}
function look(eye,d){let z=mul(unit(d),-1),x=unit(cross([0,1,0],z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]}
function hex(h){return [parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255]}
function direction(yaw,pitch=0){return [S(yaw)*C(pitch),S(pitch),-C(yaw)*C(pitch)]}
function noise(x,z){return S(x*.017+S(z*.013)*1.8)*.5+C(z*.023+S(x*.011)*2)*.3+S(x*.069+z*.047)*.13+C(z*.12-x*.083)*.07}
function terrainBase(x,z){let coast=65+42*S(x*.008)+19*S(x*.023);let land=1-smooth(coast-25,coast+85,z);let hills=30+noise(x,z)*25+95*Math.exp(-((x+250)**2+(z+260)**2)/44000)+125*Math.exp(-((x-270)**2+(z+320)**2)/58000);let canyon=28*Math.exp(-((x-20*S(z*.014))**2)/1100)*smooth(-20,-180,z);let sea=-5-120*smooth(coast,coast+480,z)+noise(x,z)*8;return mix(sea,hills-canyon,land)}
// Continuous detail shared by the terrain mesh and ground collision.
function terrain(x,z){let h=terrainBase(x,z),a=smooth(0,12,Math.abs(h)),ridge=1-Math.abs(S(x*.039+S(z*.026)*1.7));return h+a*(noise(x*2.3,z*2.3)*3.8+noise(x*5.1,z*5.1)*.9+ridge*ridge*4.4*smooth(35,90,h))}
const islands=[[-125,155,-160,59,75],[105,225,-310,85,115],[-285,265,-420,75,103],[300,180,-130,56,83],[-15,340,-560,100,130],[430,310,-470,72,95],[-430,185,15,48,70],[135,118,105,33,47],[-355,385,-650,64,150],[210,425,-680,76,165],[-565,285,-345,48,116],[520,235,-210,40,95]];
function islandTop(a,x,z){let d=Math.hypot(x-a[0],z-a[2])/a[3];return a[1]+12*(1-d*d)+noise(x,z)*3}
function ground(x,z,y=0){let h=terrain(x,z);for(const a of islands)if(Math.hypot(x-a[0],z-a[2])<a[3]*.93&&y> a[1]-9)h=Math.max(h,islandTop(a,x,z));return h}
