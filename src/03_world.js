place('terrain',ident(),[1,1,1],0,true);place('water',ident(),[1,1,1],0,true);
const bark=hex('58614b'),leaf=hex('467d56'),moss=hex('769755'),stone=hex('798c91'),glow=hex('36e7d2'),purple=hex('a76aff'),pink=hex('f47db8'),blue=hex('438be2');
function tree(x,y,z,h,type=0){let root=tr(x,y,z),b=rand(-.17,.17)*h,base=type===1?purple:leaf;
segment(root,[0,-1,0],[b*.4,h*.64,0],h*.07,h*.065,bark,0,true);segment(root,[b*.4,h*.55,0],[b,h,0],h*.045,h*.045,bark,0,true);
for(let i=0;i<5;i++){let a=i*TAU/5+rand(-.4,.4),r=h*rand(.20,.39),p=[C(a)*r,h*rand(.68,.96),S(a)*r];segment(root,[b*.4,h*.55,0],p,h*.025,h*.025,bark,0,true);part('ball',root,p,[h*.22,h*.075,h*.20],[0,a,0],base.map(x=>x*rand(.8,1.15)),type===1?.15:0,true);for(let j=0;j<2;j++){let q=add(p,[rand(-h*.13,h*.13),rand(-h*.04,h*.07),rand(-h*.13,h*.13)]);part('ball',root,q,[h*.13,h*.045,h*.11],[0,rand(0,TAU),0],type===1?blue:moss,type===1?.18:0,true)}
if(type===1){let q=add(p,[rand(-3,3),-h*.26,rand(-3,3)]);segment(root,p,q,.25,.25,glow,.7,true)}let k=[C(a)*h*.16,0,S(a)*h*.16];segment(root,[0,h*.13,0],k,h*.035,h*.035,bark,0,true)}
}
function flora(x,y,z,size,type){let root=mm(tr(x,y,z),ry(rand(0,TAU))),col=[glow,purple,pink,hex('e9af57')][type%4];if(type===0||type===1){segment(root,[0,0,0],[0,size,0],size*.08,size*.08,bark,0,true);part('cap',root,[0,size,0],[size*.6,size*.65,size*.6],[0,0,0],col,.85,true);for(let i=0;i<4;i++){let a=i*PI/2;segment(root,[C(a)*size*.39,size,S(a)*size*.39],[C(a)*size*.40,size*.5,S(a)*size*.40],size*.018,size*.018,col,.6,true)}}else{for(let i=0;i<6;i++){let a=i*TAU/6;part('leaf',root,[0,.05,0],[size,size,size],[rand(-1.15,-.55),a,0],i%2?col:leaf,i%2?.6:.05,true)}part('ball',root,[0,size*.34,0],[size*.12,size*.19,size*.12],[0,0,0],col,1,true)}}
function coral(x,y,z,s){let r=tr(x,y,z),col=[purple,pink,glow,hex('eb9872')][Math.floor(rnd()*4)];for(let i=0;i<6;i++){let a=rand(0,TAU),p=[S(a)*s*.45,s*rand(.5,1),C(a)*s*.45];segment(r,[0,0,0],p,s*.06,s*.06,col,.45,true);for(let j=0;j<2;j++){let b=add(p,[rand(-.3,.3)*s,s*.35,rand(-.3,.3)*s]);segment(r,p,b,s*.035,s*.035,col,.65,true);part('ball',r,b,[s*.065,s*.075,s*.065],[0,0,0],col,.9,true)}}}
for(let i=0;i<530;i++){let x=rand(-780,780),z=rand(-780,110),y=terrain(x,z);if(y>14&&!(Math.abs(x)<22&&Math.abs(z+65)<30)){tree(x,y,z,rand(9,34)*(rnd()<.045?2:1),rnd()<.18?1:0)}}
for(let i=0;i<1050;i++){let x=rand(-760,760),z=rand(-760,150),y=terrain(x,z);if(y>1)flora(x,y,z,rand(.7,4.5),Math.floor(rnd()*4))}
for(let i=0;i<410;i++){let x=rand(-800,800),z=rand(90,800),y=terrain(x,z);if(y<-2){coral(x,y,z,rand(1.1,5));if(rnd()<.4)part('ball',ident(),[x,y-1,z],[rand(4,10),rand(3,8),rand(4,10)],[0,rand(0,TAU),0],stone,0,true)}}
for(let i=0;i<140;i++){let x=rand(-790,790),z=rand(-780,100),y=terrain(x,z);if(y>0)part('ball',ident(),[x,y-2,z],[rand(3,12),rand(3,14),rand(3,10)],[0,rand(0,TAU),rand(-.4,.4)],stone,0,true)}
const falls=[];
for(let id=0;id<islands.length;id++){let a=islands[id],[x,y,z,r,h]=a;
gridMesh('island'+id,48,28,(u,w)=>{let t=u*TAU,rad,yy,c;if(w<.42){let q=w/.42;rad=q;yy=12*(1-q*q);c=moss.map(n=>n*(.8+.2*S(t*7+q*9)))}else{let q=(w-.42)/.58;rad=(1-q)**.67;yy=-h*q;c=stone.map(n=>n*(.7+.18*S(t*13+q*8)+.10*C(t*21-q*11)))}let rr=r*rad*(1+.08*S(t*5)+.045*C(t*11));return [x+rr*C(t),y+yy+noise(x+rr*C(t),z+rr*S(t))*3,z+rr*S(t),...c]});
place('island'+id,ident(),[1,1,1],0,true);
for(let j=0;j<30;j++){let t=rand(0,TAU),rr=r*rand(.12,.78),xx=x+C(t)*rr,zz=z+S(t)*rr,yy=islandTop(a,xx,zz);tree(xx,yy,zz,rand(8,21),rnd()<.25?1:0);flora(xx+1,yy,zz,rand(1,3),j%4)}
for(let j=0;j<7;j++){let t=j*TAU/7,xx=x+C(t)*r*.89,zz=z+S(t)*r*.89;segment(ident(),[xx,y-3,zz],[xx+rand(-4,4),y-h*.55,zz+rand(-4,4)],.7,.7,leaf,.12,true)}
let fx=x+r*.89,fz=z+rand(-.2,.2)*r,fy=y+2;falls.push([fx,fy,fz,Math.max(30,fy-terrain(fx,fz))]);}
for(let i=0;i<5;i++){let x=-430+i*195,z=-445;let y=terrain(x,z);for(let j=0;j<12;j++){let a=j/11*PI,rx=x+C(a)*24,yy=y+S(a)*35;part('ball',ident(),[rx,yy,z],[8,10,9],[0,0,a],stone,0,true)}}
function effects(t){for(const [x,y,z,h]of falls){for(let j=0;j<4;j++){let dx=(j-1.5)*1.2;segment(ident(),[x+dx,y,z],[x+dx+.9,y-h*.82,z+1.8],.45,.7,hex('a3e8eb'),.15)}for(let j=0;j<10;j++){let f=(t*.32+j*.099)%1;part('ball',ident(),[x+S(j*7+t)*1.8,y-f*h,z+C(j*4)*1.2],[.32,1.9,.32],[0,0,0],glow,.45)}}}
