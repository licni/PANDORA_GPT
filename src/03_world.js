place('terrain',ident(),[1,1,1],0,true);place('water',ident(),[1,1,1],0,true);
const bark=hex('58614b'),leaf=hex('467d56'),moss=hex('769755'),stone=hex('798c91'),glow=hex('36e7d2'),purple=hex('a76aff'),pink=hex('f47db8'),blue=hex('438be2');
function tree(x,y,z,h,type=0){let root=tr(x,y,z),b=rand(-.17,.17)*h,base=type===1?hex('62588e'):hex('305a38');
segment(root,[0,-1,0],[b*.4,h*.64,0],h*.10,h*.085,bark,0,true);segment(root,[b*.4,h*.55,0],[b,h,0],h*.045,h*.045,bark,0,true);
for(let i=0;i<5;i++){let a=i*TAU/5+rand(-.4,.4),r=h*rand(.20,.39),p=[C(a)*r,h*rand(.68,.96),S(a)*r];segment(root,[b*.4,h*.55,0],p,h*.025,h*.025,bark,0,true);part('foliage',root,p,[h*.29,h*.15,h*.26],[0,a,0],base.map(x=>x*rand(.8,1.15)),type===1?.15:0,true);for(let j=0;j<2;j++){let q=add(p,[rand(-h*.13,h*.13),rand(-h*.04,h*.07),rand(-h*.13,h*.13)]);part('foliage',root,q,[h*.19,h*.10,h*.16],[0,rand(0,TAU),0],type===1?blue:moss,type===1?.18:0,true)}
if(type===1){for(let k=0;k<5;k++){let q=add(p,[rand(-h*.12,h*.12),-h*.09,rand(-h*.12,h*.12)]);part('ribbon',root,[q[0],q[1]-h*.32,q[2]],[h*.10,h*.32,h*.13],[0,a,0],k%2?glow:blue,.64,true)}}let k=[C(a)*h*.16,0,S(a)*h*.16];segment(root,[0,h*.13,0],k,h*.035,h*.035,bark,0,true)}
}
function flora(x,y,z,size,type){let root=mm(tr(x,y,z),ry(rand(0,TAU))),col=[glow,purple,pink,hex('e9af57')][type%4];if(type===0||type===1){segment(root,[0,0,0],[0,size,0],size*.08,size*.08,bark,0,true);part('cap',root,[0,size,0],[size*.6,size*.65,size*.6],[0,0,0],col,.85,true);for(let i=0;i<4;i++){let a=i*PI/2;segment(root,[C(a)*size*.39,size,S(a)*size*.39],[C(a)*size*.40,size*.5,S(a)*size*.40],size*.018,size*.018,col,.6,true)}}else{for(let i=0;i<6;i++){let a=i*TAU/6;part('leaf',root,[0,.05,0],[size,size,size],[rand(-1.15,-.55),a,0],i%2?col:leaf,i%2?.6:.05,true)}part('ball',root,[0,size*.34,0],[size*.12,size*.19,size*.12],[0,0,0],col,1,true)}}
function coral(x,y,z,s){let r=tr(x,y,z),col=[purple,pink,glow,hex('eb9872')][Math.floor(rnd()*4)];for(let i=0;i<6;i++){let a=rand(0,TAU),p=[S(a)*s*.45,s*rand(.5,1),C(a)*s*.45];segment(r,[0,0,0],p,s*.06,s*.06,col,.45,true);for(let j=0;j<2;j++){let b=add(p,[rand(-.3,.3)*s,s*.35,rand(-.3,.3)*s]);segment(r,p,b,s*.035,s*.035,col,.65,true);part('ball',r,b,[s*.065,s*.075,s*.065],[0,0,0],col,.9,true)}}}
for(let i=0;i<530;i++){let x=rand(-780,780),z=rand(-780,110),y=terrain(x,z);if(y>14&&!(Math.abs(x)<22&&Math.abs(z+65)<30)){tree(x,y,z,rand(9,34)*(rnd()<.045?2:1),rnd()<.18?1:0)}}
for(let i=0;i<1050;i++){let x=rand(-760,760),z=rand(-760,150),y=terrain(x,z);if(y>1)flora(x,y,z,rand(.7,4.5),Math.floor(rnd()*4))}
for(let i=0;i<410;i++){let x=rand(-800,800),z=rand(90,800),y=terrain(x,z);if(y<-2){coral(x,y,z,rand(1.1,5));if(rnd()<.4)part('rock',ident(),[x,y-1,z],[rand(4,10),rand(3,8),rand(4,10)],[0,rand(0,TAU),0],stone,0,true)}}
for(let i=0;i<140;i++){let x=rand(-790,790),z=rand(-780,100),y=terrain(x,z);if(y>0)part('rock',ident(),[x,y-2,z],[rand(3,12),rand(3,14),rand(3,10)],[0,rand(0,TAU),rand(-.4,.4)],stone,0,true)}
const falls=[];
for(let id=0;id<islands.length;id++){let a=islands[id],[x,y,z,r,h]=a;
gridMesh('island'+id,72,44,(u,w)=>{let t=u*TAU,rad,yy,c;if(w<.42){let q=w/.42;rad=q;yy=12*(1-q*q);c=moss.map(n=>n*(.8+.2*S(t*7+q*9)))}else{let q=(w-.42)/.58;rad=(1-q)**.47*(.87+.13*C(q*PI*2)+.09*S(t*7+q*6));yy=-h*q*(1+.10*S(t*5+q*4));c=stone.map(n=>n*(.7+.18*S(t*13+q*8)+.10*C(t*21-q*11)))}let rr=r*rad*(1+.14*S(t*5)+.075*C(t*11)+.045*S(t*23+w*9));return [x+rr*C(t),y+yy+noise(x+rr*C(t),z+rr*S(t))*3,z+rr*S(t),...c]});
place('island'+id,ident(),[1,1,1],0,true);
for(let j=0;j<30;j++){let t=rand(0,TAU),rr=r*rand(.12,.78),xx=x+C(t)*rr,zz=z+S(t)*rr,yy=islandTop(a,xx,zz);tree(xx,yy,zz,rand(8,21),rnd()<.25?1:0);flora(xx+1,yy,zz,rand(1,3),j%4)}
for(let j=0;j<7;j++){let t=j*TAU/7,xx=x+C(t)*r*.89,zz=z+S(t)*r*.89;segment(ident(),[xx,y-3,zz],[xx+rand(-4,4),y-h*.55,zz+rand(-4,4)],.7,.7,leaf,.12,true)}
for(let j=0;j<8;j++){let t=j*TAU/8+rand(-.3,.3),rr=r*rand(.46,.86);part('rock',ident(),[x+C(t)*rr,y-h*rand(.19,.42),z+S(t)*rr],[r*rand(.12,.22),h*rand(.21,.42),r*rand(.13,.25)],[rand(-.22,.22),t,rand(-.35,.35)],stone,0,true)}
for(let j=0;j<13;j++){let a=j*TAU/13+rand(-.15,.15),rr=r*rand(.55,.88),px=x+C(a)*rr,pz=z+S(a)*rr;part('cliffColumn',ident(),[px,y-h*rand(.65,.98),pz],[r*rand(.07,.14),h*rand(.56,.88),r*rand(.08,.14)],[0,a,rand(-.10,.10)],stone,0,true);if(j%2===0)part('ribbon',ident(),[px,y-h*.45,pz],[3,h*.43,3],[0,a,0],leaf,.12,true)}let fx=x+r*.89,fz=z+rand(-.2,.2)*r,fy=y+2;falls.push([fx,fy,fz,Math.max(30,fy-terrain(fx,fz))]);}
// Continuous stone arches, sea stacks, cliff walls and sheltered cave-like openings.
for(let i=0;i<5;i++){let x=-430+i*195,z=-445,y=terrain(x,z);part('stoneArch',ident(),[x,y-3,z],[36,45,33],[0,rand(-.35,.35),0],stone,0,true)}
for(let i=0;i<3;i++){let x=-330+i*300,z=100+i*24,y=terrain(x,z);part('stoneArch',ident(),[x,y-5,z],[35,42,28],[0,rand(-.6,.6),0],stone,0,true)}
for(let i=0;i<32;i++){let x=-530+i*18,z=-310+S(i*.19)*55,y=terrain(x,z);part('cliffColumn',ident(),[x,y-5,z],[rand(8,17),rand(25,65),rand(9,18)],[0,rand(0,TAU),rand(-.08,.08)],stone,0,true)}
for(let i=0;i<5;i++){let x=-490+i*240,z=150+S(i)*30;part('rock',ident(),[x,-5,z],[rand(13,22),rand(25,45),rand(12,18)],[0,rand(0,TAU),rand(-.2,.2)],stone,0,true)}
// Two enormous ancient trees with buttress roots and hanging luminous vines.
for(let [x,z,h] of [[-65,-150,77],[72,-205,91]]){let y=terrain(x,z);tree(x,y,z,h,1);let root=tr(x,y,z);for(let j=0;j<11;j++){let a=j*TAU/11;segment(root,[0,h*.10,0],[C(a)*h*.24,-1,S(a)*h*.24],h*.055,h*.055,bark,0,true);for(let k=0;k<3;k++)part('fern',root,[C(a)*h*.19,0,S(a)*h*.19],[5,5,6],[-.9,a+k,0],moss,.05,true)}}

// Hand-composed near-field groves and cliff silhouettes.
for(let i=0;i<54;i++){let a=rand(0,TAU),r=rand(23,155),x=C(a)*r,z=-65+S(a)*r,y=terrain(x,z);if(y>7)tree(x,y,z,rand(16,42),i%6===0?1:0)}
for(let i=0;i<410;i++){let a=rand(0,TAU),r=Math.sqrt(rnd())*175,x=C(a)*r,z=-65+S(a)*r,y=terrain(x,z);if(y<2)continue;let root=mm(tr(x,y+.02,z),ry(rand(0,TAU))),h=rand(.45,2.0);for(let j=0;j<5;j++){let ang=j*TAU/5;part('frond',root,[0,0,0],[h,h,h],[rand(-1.1,-.5),ang,0],j%3===0?hex('78936a'):hex('386c4b'),0,true)}if(i%9===0){let c=i%2?pink:glow;for(let j=0;j<7;j++)part('petal',root,[0,h*.14,0],[h*.75,h*.75,h*.75],[-.42,j*TAU/7,0],c,.5,true)}}
for(let j=0;j<37;j++){let x=-370+j*20,z=-230+S(j*.36)*55,y=terrain(x,z);part('rock',ident(),[x,y+rand(8,19),z],[rand(7,14),rand(16,39),rand(8,19)],[rand(-.12,.12),rand(0,TAU),rand(-.23,.23)],stone,0,true)}
// Sea fans and ribbon kelp at the accessible reef.
for(let j=0;j<140;j++){let x=130+rand(-110,110),z=245+rand(-100,100),y=terrain(x,z);if(y>-2)continue;let r=tr(x,y,z),h=rand(1.8,7);for(let k=0;k<4;k++)part('frond',r,[0,0,0],[h*.7,h,h],[-1.1,k*TAU/4+rand(-.3,.3),0],k%2?hex('4d9d79'):hex('7c587d'),.10,true);if(j%5===0)coral(x,y,z,h*.75)}
// Diverse flowers, spiral fronds, grass tufts and tide-pool vegetation.
for(let i=0;i<290;i++){let x=rand(-190,190),z=rand(-280,20),y=terrain(x,z);if(y<3)continue;let s=rand(.7,2.8),r=mm(tr(x,y,z),ry(rand(0,TAU)));for(let j=0;j<4;j++)part('fern',r,[0,0,0],[s,s,s],[-.8,j*PI*.5,0],j%2?leaf:moss,.035,true);if(i%6===0){segment(r,[0,0,0],[0,s*.72,0],s*.055,s*.055,bark,0,true);part('flowerCup',r,[0,s*.72,0],[s*.55,s*.7,s*.55],[0,0,0],i%2?purple:pink,.48,true)}}
for(let i=0;i<130;i++){let x=rand(-260,260),z=rand(75,245),y=terrain(x,z);if(y<-1&&y>-32){let h=rand(2,8),r=tr(x,y,z);for(let j=0;j<3;j++)part('ribbon',r,[j*.25,0,0],[h*.65,h,h*.4],[0,j*2.1,0],j%2?hex('467963'):hex('8b426e'),.14,true);if(i%7===0)part('flowerCup',r,[0,.3,0],[h*.3,h*.45,h*.3],[0,0,0],glow,.4,true)}}

// Luminous coastal vegetation composition.
for(let i=0;i<240;i++){let x=rand(-145,155),z=rand(-25,112),y=terrain(x,z);if(y<2||y>45)continue;let r=mm(tr(x,y,z),ry(rand(0,TAU))),h=rand(.65,3.5),c=i%3===0?hex('dd56d3'):hex('28bde7');for(let j=0;j<5;j++){part('fern',r,[0,.03,0],[h,h,h],[-.65,j*TAU/5,0],j%2?hex('204f35'):hex('568843'),.03,true);if(i%4===0)part('petal',r,[0,h*.20,0],[h*.66,h*.66,h*.66],[-.6,j*TAU/5,0],c,.48,true)}if(i%8===0){segment(r,[0,0,0],[0,h*1.1,0],h*.10,h*.08,hex('8d4760'),.2,true);part('flowerCup',r,[0,h*1.1,0],[h*.7,h*.7,h*.7],[0,0,0],hex('f4a85a'),1.2,true)}}

const ambientSeeds=Array.from({length:230},()=>[rand(-1,1),rand(-1,1),rand(-1,1),rand(0,TAU)]);
function effects(t){for(const [x,y,z,h]of falls){part('waterfall',ident(),[x,y,z],[6,h*.98,5],[0,.2,0],hex('b8e9ea'),.18);for(let j=0;j<10;j++){let f=(t*.32+j*.099)%1;part('ball',ident(),[x+S(j*7+t)*1.8,y-f*h,z+C(j*4)*1.2],[.32,1.9,.32],[0,0,0],glow,.45)}}}

function ambientEffects(t,cam,day,weather){let p=cam.p,wet=weather==='rain'||weather==='storm',under=p[1]<0;let count=wet?190:under?80:day<.45?110:55;for(let i=0;i<count;i++){let a=ambientSeeds[i],r=wet?32:24,x=p[0]+a[0]*r+S(t*.25+a[3])*3,z=p[2]+a[2]*r+C(t*.18+a[3])*3,y=p[1]+(wet?((a[1]*14-t*16)%28+28)%28-14:a[1]*12+S(t*.7+a[3])*1.8);if(wet&&!under){part('spore',ident(),[x,y,z],[.018,.38,.018],[0,0,.12],hex('93b6cc'),.12)}else if(y>terrain(x,z)){let k=under?.035:.035+.025*S(a[3]+t);part('spore',ident(),[x,y,z],[k,k*(under?1.4:1),k],[0,0,0],under?blue:glow,day<.45||under?.95:.18)}}}
