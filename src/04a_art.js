
// Atlas sculpting: each species has its own curved body profile and material.
const atlasModels=new Map();
const atlasCyan=hex('26c9fa'),atlasPink=hex('d466f1'),atlasGold=hex('efb46a');
const atlasBlend=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
function atlasSpline(points,t){
 let x=clamp(t,0,1)*(points.length-1),i=Math.min(points.length-2,Math.floor(x)),q=x-i;
 let a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)];
 return b.map((v,k)=>.5*(2*v+(-a[k]+c[k])*q+(2*a[k]-5*v+4*c[k]-d[k])*q*q+(-a[k]+3*v-3*c[k]+d[k])*q*q*q));
}
function atlasTube(name,points,base,accent,detail=32){
 gridMesh(name,detail,Math.max(32,points.length*8),(u,t)=>{
 let q=atlasSpline(points,t),a=atlasSpline(points,t-.001),b=atlasSpline(points,t+.001),dir=unit(sub(b.slice(0,3),a.slice(0,3))),x=unit(sub([1,0,0],mul(dir,dir[0]))),y=unit(cross(dir,x)),an=u*TAU;
 if(len(x)<.01){x=[0,0,1];y=unit(cross(dir,x))}
 let rr=1+.035*S(an*13+t*45)+.016*C(an*23-t*60);
 let p=add(q.slice(0,3),add(mul(x,C(an)*Math.max(.001,q[3])*rr),mul(y,S(an)*Math.max(.001,q[4])*rr)));
 let stripe=.5+.5*S(t*43+S(an*2.5)*3),cell=.5+.5*C(an*39+t*80)*S(t*131-an*19),shade=.64+.32*stripe+.12*cell;
 let col=atlasBlend(mul(base,shade),accent,Math.pow(stripe,18)*.65);
 return [...p,...col];
 });
}
function atlasWing(name,kind,base,accent){
 gridMesh(name,44,26,(u,v)=>{
 let ray=kind==='ray',bat=kind==='bat',bird=kind==='bird',x=.065+u*(ray?.82:.88),lead=ray?-.21-.26*S(u*PI*.85):-.13-.27*S(u*PI*.80)+.09*u;
 let trail=ray?.34+.23*S(u*PI)-.31*u: .35+.11*S(u*PI)-.23*u-(bat?.11*Math.abs(S(u*PI*5)):0);
 let w=Math.pow(Math.max(0,1-u),.52),z=mix(lead,lead+(trail-lead)*w,v),y=.11*S(u*PI)+.065*S(v*PI)*w;
 let vein=Math.pow(.5+.5*C(v*PI*10-u*PI*2),23),small=.5+.5*S(u*67+v*37)*C(v*47-u*15);
 let color=atlasBlend(base,accent,clamp(.18+.35*small+.28*Math.pow(v,8),0,1));color=mul(color,1-.65*vein);
 if(bird){let feather=Math.pow(.5+.5*C(u*PI*32+v*3),9);color=mul(color,1-.35*feather);z+=.085*S(u*PI*23)*v*v*v*w;}
 return [x,y,z,...color];
 });
}
const atlasProfiles={
 vaerun:[[-.64,.01,.003,.004],[-.51,.036,.038,.030],[-.37,.065,.065,.050],[-.23,.035,.053,.045],[-.08,.015,.12,.10],[.11,0,.13,.105],[.29,-.01,.068,.06],[.43,0,.014,.018]],
 veltharon:[[-.68,.02,.004,.004],[-.52,.055,.073,.054],[-.36,.055,.091,.084],[-.19,.015,.112,.100],[.02,0,.165,.14],[.20,-.01,.125,.105],[.43,-.02,.028,.029]],
 nimbora:[[-.69,-.025,.005,.01],[-.57,-.01,.15,.11],[-.39,0,.23,.18],[-.10,.02,.25,.20],[.15,.005,.19,.15],[.41,0,.085,.065],[.62,0,.021,.025]],
 tharak:[[-.62,-.012,.002,.003],[-.48,.006,.085,.054],[-.30,.02,.14,.10],[-.05,.015,.16,.13],[.21,0,.085,.065],[.44,0,.018,.020]],
 ray:[[-.45,0,.002,.004],[-.31,.01,.089,.045],[-.12,0,.19,.078],[.13,0,.14,.060],[.39,0,.021,.018]],
 flying:[[-.55,0,.002,.003],[-.43,.04,.052,.045],[-.26,.025,.063,.057],[-.07,0,.12,.095],[.13,0,.13,.102],[.36,0,.022,.023]],
 fish:[[-.48,0,.003,.005],[-.32,0,.081,.07],[-.15,.01,.12,.14],[.07,0,.11,.13],[.28,0,.055,.077],[.43,0,.012,.018]]
};
function buildAtlas(s){
 let id=s.id,T=s.type,base=atlasBlend(s.color,hex('263545'),.22),accent=['sylath','shadowkel','neravi','abyssjelly','ceph','zherel'].includes(id)?atlasPink:atlasCyan;
 let n='atlas_'+id,model={body:n+'_body',base,accent};
 if(T==='float'||T==='jelly'||id==='zherel'){
 gridMesh(model.body,48,28,(u,v)=>{let a=u*TAU,q=v*PI*.5,r=.33*S(q)*(1+.055*C(a*12));let stripe=Math.pow(.5+.5*C(a*12),12);return [r*C(a),.22*C(q),r*S(a),...atlasBlend(base,accent,.28+.57*stripe)]});
 model.kind=id==='zherel'?'colony':'jelly';
 }else if(T.includes('serpent')){
 let p=[[0,0,-.62,.002,.004],[0,.02,-.47,.099,.077],[0,0,-.28,.102,.08],[.025,0,-.03,.086,.074],[-.02,0,.23,.064,.054],[.05,.015,.48,.04,.036],[-.04,0,.72,.021,.020],[.04,0,1.01,.001,.001]];
 atlasTube(model.body,p,base,accent,36);model.kind='snake';model.profile=p;
 }else if(air(T)||['fish','whale','ray'].includes(T)){
 let whale=T.includes('whale'),ray=T.includes('ray'),kind=ray?'ray':['rilak','karveth','moth'].includes(id)?'bird':['shadowkel','gravethorn'].includes(id)?'bat':'dragon';
 let p=atlasProfiles[id]||(whale?atlasProfiles.nimbora:ray?atlasProfiles.ray:air(T)?atlasProfiles.flying:atlasProfiles.fish);
 let ratio=id==='sylath'||id==='ribbonfish'?.66:id==='gravethorn'?1.2:1;
 p=p.map(q=>[0,q[1],q[0],q[2]*ratio,q[3]*ratio]);
 atlasTube(model.body,p,base,accent,36);model.profile=p;model.kind='winged';
 model.wing=n+'_wing';model.wingBase=['vaerun','veltharon','rilak','skydragon'].includes(id)?atlasBlend(base,atlasGold,.68):atlasBlend(base,accent,.35);atlasWing(model.wing,kind,model.wingBase,accent);
 model.tail=n+'_tail';let l=whale?.47:ray?.70:id==='sylath'||id==='ribbonfish'?.85:.60;
 atlasTube(model.tail,[[0,0,0,.036,.039],[.005,.005,l*.30,.028,.027],[.025,.02,l*.75,.013,.013],[.04,0,l,.001,.001]],base,accent,20);model.tailLength=l;model.tailAt=p[p.length-1][2]-.02;
 }else{
 let crab=T==='seacrab'||T==='bug',long=T==='longneck',deer=T==='deer',pred=T==='predator',armor=T==='armor'||crab||T==='turtle',horse=id==='direhorse',small=id==='urrik';
 let h=crab?.22:long?.42:deer?.42:pred?.28:small?.20:.33,w=crab?.25:armor?.22:deer?.10:long?.18:.15;
 let p=[[0,h,-.38,.01,.019],[0,h+.025,-.25,w*.83,.12],[0,h,.015,w,.16],[0,h-.015,.23,w*.88,.12],[0,h-.025,.37,.015,.02]];
 atlasTube(model.body,p,base,accent,34);model.profile=p;model.kind='land';model.h=h;model.w=w;
 let neck=long?[[0,h,-.23,.12,.11],[0,h+.18,-.33,.087,.08],[0,h+.39,-.39,.053,.05],[0,h+.57,-.46,.038,.034],[0,h+.61,-.53,.033,.032]]:deer||horse?[[0,h,-.23,.073,.08],[0,h+.12,-.32,.052,.052],[0,h+.23,-.41,.040,.043]]:[[0,h,-.23,.089,.084],[0,h+.055,-.36,.074,.075],[0,h+.018,-.46,.057,.055]];
 model.neck=n+'_neck';atlasTube(model.neck,neck,base,accent,25);let a=neck[neck.length-1];model.headAt=[0,a[1],a[2]];
 model.head=n+'_head';atlasTube(model.head,[[0,-.015,-.18,.002,.003],[0,-.012,-.12,.042,.031],[0,.014,-.055,.074,.059],[0,.025,.023,.084,.065],[0,0,.10,.036,.040]],base,accent,30);
 model.leg=n+'_leg';let ll=h-.02;atlasTube(model.leg,[[0,0,0,.064,.063],[.021,-ll*.26,.015,.057,.060],[.036,-ll*.57,.032,.034,.039],[.021,-ll*.83,-.005,.026,.028],[.025,-ll,-.04,.041,.044]],base,accent,22);
 model.tail=n+'_tail';model.tailLength=pred?.69:long?.57:armor?.35:.43;let l=model.tailLength;atlasTube(model.tail,[[0,0,0,.063,.060],[0,-.045,l*.35,.044,.04],[.02,-.07,l*.70,.020,.019],[.03,-.055,l,.001,.001]],base,accent,22);model.tailAt=.30;
 model.plate=n+'_plate';gridMesh(model.plate,22,18,(u,v)=>{let a=u*2-1,q=Math.pow(Math.max(0,S(v*PI)),.6);let p=[a*.10*q,.13*S(v*PI*.84)*(1-.37*a*a),v*.17];return [...p,...atlasBlend(base,accent,.13+.54*Math.pow(Math.abs(a),6)+.16*S(v*25+a*5))]});
 }
 atlasModels.set(id,model);
}
for(let s of species)buildAtlas(s);
function creature(e,t,rider=false){
 if(drawAssetCreature(e,t,rider))return;
 let s=e.s,m=atlasModels.get(s.id),k=s.size*e.scale,ph=e.phase;
 if(!m||(e!==active&&len(sub(e.p,cam.p))>Math.max(95,k*12))){legacyCreature(e,t,rider);return}
 let T=s.type,root=mm(tr(...e.p),mm(ry(-e.yaw),mm(rx(e.pitch*.5),mm(rz(e.roll),sc(k,k,k))))),col=m.base,lit=m.accent;
 const put=(n,p=[0,0,0],sz=[1,1,1],r=[0,0,0],em=.13)=>part(n,root,p,sz,r,[1,1,1],em);
 const ball=(p,sz,c,em=0)=>part('ball',root,p,sz,[0,0,0],c,em);
 const line=(a,b,r,c=lit,em=.85)=>segment(root,a,b,r,r,c,em);
 const eyes=(y,z,x)=>{for(let d of [-1,1]){ball([d*x,y,z],[.027,.023,.030],hex('101c28'));ball([d*(x+.012),y,z-.007],[.013,.015,.017],atlasGold,.9);ball([d*(x+.022),y,z-.011],[.005,.011,.006],hex('09111d'));}};
 const markings=(p)=>{for(let d of [-1,1])for(let j=1;j<p.length-2;j++){let a=p[j],b=p[j+1];line([d*a[3]*.93,a[1]+a[4]*.26,a[2]],[d*b[3]*.93,b[1]+b[4]*.26,b[2]],.005,lit,1.4);line([d*a[3]*.93,a[1]+a[4]*.20,a[2]],[d*a[3]*.65,a[1]+a[4]*.77,a[2]-.05],.004,lit,1.25);}};
 if(m.kind==='jelly'||m.kind==='colony'){
 let count=m.kind==='colony'?7:1;
 for(let i=0;i<count;i++){let z=(i-(count-1)*.5)*.24,q=count>1?.42:1,pulse=1+.08*S(ph+i*.5);put(m.body,[0,0,z],[q*pulse,q,q*pulse],[0,0,0],.8);
 for(let j=0;j<12;j++){let a=j*TAU/12;part('tentacle',root,[C(a)*.30*q,0,z+S(a)*.30*q],[q*.72,q*(.55+.18*S(ph+j*.5)),q*.7],[0,a+.2*S(ph),0],j%3?lit:atlasPink,1.15);}}
 return;
 }
 put(m.body);markings(m.profile);
 if(m.kind==='snake'){
 eyes(.055,-.49,.078);for(let j=0;j<9;j++){let q=atlasSpline(m.profile,j/10),f=1-j/10;part('horn',root,[q[0],q[1]+q[4],q[2]],[.12,.15*f+.02,.12],[-.8,0,0],lit,.45);for(let d of [-1,1])part('wingBone',root,[q[0],q[1],q[2]],[d*(.26*f+.04),.24,.23],[0,0,d*S(ph-j*.6)*.38],col,.35);}return;
 }
 if(m.kind==='winged'){
 let ray=T.includes('ray'),whale=T.includes('whale'),fly=air(T),eye=m.profile[2],amp=whale?.13:fly?.52:.28,flap=S(ph)*amp;
 eyes(eye[1]+eye[4]*.42,eye[2]-.03,eye[3]*.84);
 for(let d of [-1,1]){let w=whale?.48:ray?1.10:fly?1:.34;put(m.wing,[0,0,0],[d*w,1,ray?1.20:whale?.77:fly?1:.67],[0,0,d*flap],.32);
 if(fly&&!ray&&!whale){let a=[d*.08,.02,-.11],b=[d*.48,C(flap)*.06+S(flap)*.32,-.24],c=[d*.83,S(flap)*.69,-.04];line(a,b,.016,col,.04);line(b,c,.009,col,.03);for(let j=0;j<3;j++)line(b,[d*(.35+j*.16),S(flap)*(.31+j*.13),.13+j*.04],.004,lit,.95);
 if(['vaerun','veltharon','shadowkel'].includes(s.id))put(m.wing,[0,-.02,.25],[d*.42,.70,.43],[0,0,d*flap*.76],.27);
 for(let j=0;j<3;j++)line([d*.07,-.065,.09],[d*(.08+j*.014),-.15,.25+j*.018],.016,col,.02);}
 }
 if(fly&&!ray&&!whale){for(let j=0;j<(s.id==='veltharon'?9:5);j++)part('horn',root,[0,.079,-.43+j*.038],[.10,.075+.035*S(j*.5),.13],[-.65,0,0],j%3?col:lit,.23);}
 if(whale){for(let j=0;j<12;j++){let x=(j-5.5)*.025;line([x,-.10,-.52],[x*1.35,-.158,-.28],.006,j%2?col:lit,j%2?.05:1.2);line([x*1.35,-.158,-.28],[x*1.14,-.16,-.05],.005,lit,.8);}}
 if(s.id==='tharak'){for(let d of [-1,1])for(let j=0;j<8;j++)line([d*.082,-.035,-.48+j*.025],[d*.079,-.066,-.47+j*.025],.006,hex('e6d9bd'),0);}
 let yaw=S(ph*.85)*.27,l=m.tailLength,z=m.tailAt;put(m.tail,[0,0,z],[1,1,1],[0,yaw,0],.12);let tip=[S(yaw)*l,0,z+C(yaw)*l];
 for(let d of [-1,1]){part('wingBone',root,tip,[d*(whale?.29:.16),.3,whale?.25:.32],[0,yaw,0],m.wingBase,.35);if(['vaerun','sylath','ribbonfish'].includes(s.id))part('ribbon',root,[d*.02,0,z+l*.52],[.16,l*.70,.15],[PI/2,yaw+d*.22,0],lit,1.15);}
 if(rider){ball([0,.20,0],[.046,.095,.042],hex('829eac'));ball([0,.32,-.02],[.032,.036,.030],hex('829eac'))}return;
 }
 let [hx,hy,hz]=m.headAt,h=m.h,w=m.w,armor=T==='armor'||T==='seacrab'||T==='bug',deer=T==='deer',long=T==='longneck',pred=T==='predator',crab=T==='seacrab'||T==='bug';
 put(m.neck);put(m.head,m.headAt);eyes(hy+.04,hz-.045,.065);
 let count=crab?4:deer||long||pred||s.id==='korun'||s.id==='urrik'?2:3;
 for(let j=0;j<count;j++)for(let d of [-1,1]){let z=mix(-.22,.23,j/Math.max(1,count-1)),x=d*w*.75,a=e.speed>.3?S(ph+j*2.1+(d===1?0:PI))*.30:0;put(m.leg,[x,h-.02,z],[d,1,1],[a,0,0],.13);if(crab)line([x,h,z],[d*w*1.7,.13,z+.04],.035,col,.02);}
 for(let j=0;j<(armor?8:6);j++){let z=-.25+j*.075,hh=h+.11-.012*Math.abs(j-3);if(armor){for(let d of [-1,0,1])put(m.plate,[d*w*.55,hh-.035*Math.abs(d),z],[w*5,1,.87],[0,0,d*-.35],.18);}else{put(m.plate,[0,hh,z],[.45,long?1.10:pred?.95:.75,.85],[0,0,0],.42);}}
 if(deer){for(let d of [-1,1]){let pts=[[d*.04,hy+.06,hz],[d*.11,hy+.18,hz+.02],[d*.21,hy+.26,hz+.08],[d*.28,hy+.28,hz+.17]];for(let j=1;j<pts.length;j++){let a=pts[j-1],b=pts[j];line(a,b,.014,atlasPink,1.4);line(b,[b[0]+d*.055,b[1]+.085,b[2]-.035],.009,atlasPink,1.5);}}}
 if(armor&&!crab){for(let d of [-1,0,1])part('horn',root,[d*.045,hy+.035,hz-.11],[.27,.24,.27],[-.92,0,d*.27],hex('a69a80'),.12);}
 if(pred){for(let d of [-1,1])part('horn',root,[d*.047,hy-.023,hz-.13],[.10,.087,.10],[PI,0,0],hex('e4d3aa'),0);}
 if(long||s.id==='direhorse')for(let j=0;j<5;j++)put(m.plate,[0,hy+.035,hz+j*.036],[.30,.48,.52],[-.4,0,0],.40);
 put(m.tail,[0,h,m.tailAt],[1,1,1],[0,S(ph)*.25,0],.15);
 if(T==='turtle'){part('shell',root,[0,h+.03,0],[.32,.23,.39],[0,0,0],col,.12);for(let j=0;j<9;j++){let a=j*TAU/9;part('petal',root,[C(a)*.2,h+.17,S(a)*.25],[.12,.16,.13],[-.65,a,0],lit,.8);}}
 if(rider){ball([0,h+.20,0],[.052,.09,.045],hex('9bb0ba'));ball([0,h+.32,-.02],[.035,.037,.034],hex('9bb0ba'))}
}
