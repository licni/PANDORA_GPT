const species=[
['vaerun','翼龍座騎','Vaerun','fly',5,44,'538dbe',1,6,'四肢、寬大翼膜與分叉尾羽，適合騎乘'],
['rilak','暮光飛鳥','Rilak','fly',1.5,24,'d99b52',0,20,'橙金翼膜，群飛'],
['sylath','絲帶飛鳥','Sylath','fly',2.1,31,'b778d5',0,8,'狹長翅膀及流動尾絲'],
['nemeth','浮空水母','Nemeth','float',3,8,'a8a3ff',0,9,'透明傘狀體與發光觸鬚'],
['thalor','天空魟魚','Thalor','rayfly',9,28,'4287d8',1,5,'廣闊翼膜，緩慢滑翔'],
['karveth','峭壁獵鷹','Karveth','fly',4,42,'8a764e',1,4,'彎喙與骨冠，峭壁巡邏'],
['veltharon','天空霸主','Veltharon','fly',25,67,'b85b3b',1,2,'巨型雙翼掠食者，巡遊高空'],
['nimbora','雲海巨鯨','Nimbora','whalefly',62,22,'4b8dbe',1,2,'巨大流線身體，低頻擺尾'],
['gravethorn','骨甲獵獸','Gravethorn','fly',11,38,'827b69',1,3,'骨質背刺與鉤爪'],
['shadowkel','暗影翼獸','Shadowkel','fly',6,43,'7a438b',1,4,'紫色翼膜、伏擊型獵食者'],
['thraesk','雷暴飛龍','Thraesk','serpentfly',24,53,'5576bc',1,2,'長蛇形體，多組發光翼鰭'],
['skydragon','天空巨龍','Sky Dragon','fly',35,55,'a56286',1,1,'極稀有巨龍，寬翼長尾'],
['veyrath','長頸森林巨獸','Veyrath','longneck',12,9,'64858a',1,5,'長頸、六足與背部光鰭'],
['tharel','六足草食獸','Tharel','walk',5,13,'6c9b81',1,12,'六足成群、低重心'],
['korun','重甲犀獸','Korun','armor',7,10,'8b9485',1,6,'厚重甲板及巨大前角'],
['sarnex','森林獵獸','Sarnex','predator',4.5,22,'4b637a',1,6,'六足掠食者，低伏長尾'],
['neravi','發光角鹿','Neravi','deer',4,19,'aa9874',1,12,'分枝發光角與細長腿'],
['urrik','掘地獸','Urrik','armor',1.4,7,'96735c',0,10,'小型甲背與掘地足'],
['direhorse','六足座騎','Hexapod','walk',4,26,'426c9d',1,10,'修長頸部、六足，地面快速座騎'],
['titan','森林泰坦','Titan','longneck',28,7,'778a73',1,2,'巨大森林草食生物'],
['sailback','脊帆奔跑獸','Sailback','deer',6,28,'cb8152',1,7,'橙色背帆'],
['crawler','多足森林獵蟲','Crawler','bug',1.4,11,'8d69a5',0,10,'節肢與感應觸角'],
['beetle','水晶甲蟲','Crystal Beetle','bug',.65,5,'737bdb',0,12,'硬殼晶體、發光背部'],
['moth','發光飛蛾','Lumicave Moth','fly',.45,9,'ba85ed',0,16,'透明小翼、夜間群飛'],
['amphi','河岸兩棲獸','Amphibian','amphi',3,14,'468f8f',1,8,'腳蹼與長尾，水陸皆可'],
['veilkhar','海洋巨鯨','Veilkhar','whale',56,22,'4776a9',1,3,'巨大濾食者、藍色發光紋路'],
['stormdrake','雷電海龍','Stormdrake','serpent',24,37,'3d8da7',1,3,'發光蛇形身體、長鰭'],
['reefstrider','礁岩巨獸','Reefstrider','seacrab',10,7,'799792',1,5,'海床六足甲殼生物'],
['lumenray','光翼魟魚','Lumenray','ray',14,25,'786cd2',1,6,'寬大半透明翼鰭'],
['coralbastion','珊瑚巨龜','Coralbastion','turtle',22,9,'4d8f83',1,3,'背負共生珊瑚群落'],
['tharak','遠洋獵食者','Tharak','fish',8,32,'527d95',1,7,'流線身體與尖銳頭部'],
['glassdrifter','玻璃水母','Glassdrifter','jelly',2,5,'93a0ff',0,12,'半透明傘體、長觸手'],
['reefstalker','虹彩礁魚','Reef Stalker','fish',1.3,12,'e6a04e',0,22,'虹彩條紋與細長魚鰭'],
['crystalcrab','水晶背甲蟹','Crystalback','seacrab',2,6,'7789c9',0,10,'晶狀甲板、多節肢體'],
['ribbonfish','絲帶魚群','Vayalith','fish',2,17,'6299dc',0,36,'群游的流線魚類'],
['nayra','遠洋魟魚','Nayra','ray',7,20,'5bb9c5',1,7,'成群滑游'],
['kelith','共生小魚','Kelith','fish',.5,9,'7bd8dd',0,48,'小型群游魚'],
['zherel','管水母群','Zherel','serpent',12,5,'cc86ee',0,4,'長鏈狀發光體'],
['lurserpent','深淵誘光巨蛇','Lure Serpent','serpent',12,20,'735b9d',1,3,'深海發光誘餌'],
['ceph','翼膜頭足類','Cephalopod','jelly',4,9,'9d6ce2',0,8,'多觸鬚與大型膜翼'],
['ventcrab','深海熱泉獸','Vent Scavenger','seacrab',3,5,'b68865',0,6,'海床長足與發光甲殼'],
['abyssjelly','深淵水母','Abyss Jelly','jelly',5,5,'587ce1',0,6,'幽藍囊體與觸鬚']
].map(([id,name,en,type,size,speed,color,mount,count,desc])=>({id,name,en,type,size,speed,color:hex(color),mount:!!mount,count,desc}));
const SpeciesRegistry=new Map(species.map(s=>[s.id,s])),entities=[];
const air=t=>['fly','float','rayfly','whalefly','serpentfly'].includes(t),sea=t=>['fish','whale','ray','serpent','jelly','seacrab','turtle'].includes(t),land=t=>!air(t)&&!sea(t);
function spawn(s,i){let t=s.type,x=rand(-650,650),z,y;if(air(t)){z=rand(-650,170);y=rand(65,290)+(s.size>20?90:0)}else if(sea(t)){z=rand(190,790);let floor=terrain(x,z);y=t==='seacrab'?floor+s.size*.35:rand(floor+s.size*.45,-s.size*.28);if(s.id.startsWith('abyss')||s.id==='lurserpent'||s.id==='ventcrab')y=Math.max(floor+s.size*.3,-100)}else{z=rand(-650,-25);y=terrain(x,z)}if(s.id==='direhorse'&&i===0){x=10;z=-65;y=terrain(x,z)}if(s.id==='vaerun'&&i===0){x=-16;z=-85;y=terrain(x,z)+12}
return {s,p:[x,y,z],home:[x,y,z],yaw:rand(0,TAU),pitch:0,roll:0,phase:rand(0,TAU),scale:rand(.85,1.15),speed:0,vel:[0,0,0],state:'漫遊',timer:rand(2,9),target:rand(0,TAU)}}
for(let s of species)for(let i=0;i<s.count;i++)entities.push(spawn(s,i));

const referenceSites={vaerun:[-25,-95,28],rilak:[-58,-110,62],sylath:[85,-145,105],nemeth:[-82,-185,120],thalor:[150,-215,110],karveth:[-270,-300,75],veltharon:[85,-170,155],nimbora:[-210,-330,235],gravethorn:[-255,-255,80],shadowkel:[-90,-145,48],thraesk:[250,-350,180],skydragon:[-130,-280,170],veyrath:[-32,-115,0],tharel:[38,-85,0],korun:[-54,-60,0],sarnex:[-65,-130,0],neravi:[54,-105,0],urrik:[-12,-72,0],direhorse:[10,-65,0],titan:[-120,-160,0],sailback:[78,-65,0],amphi:[60,85,0],veilkhar:[-90,355,-36],lumenray:[105,260,-20],coralbastion:[150,310,-24],stormdrake:[-130,425,-48],tharak:[-25,295,-28],ribbonfish:[80,245,-13],nayra:[-40,280,-19],kelith:[120,240,-12],glassdrifter:[50,235,-18],zherel:[-80,540,-55],abyssjelly:[80,710,-82],lurserpent:[110,680,-76],reefstalker:[135,245,-10],reefstrider:[120,275,-25],crystalcrab:[105,235,-12]};
const siteCounts={};
for(let e of entities){
 let a=referenceSites[e.s.id],n=siteCounts[e.s.id]||0;
 siteCounts[e.s.id]=n+1;
 if(!a||n>=Math.min(e.s.count,Math.max(1,Math.ceil(e.s.count*.6))))continue;
 let radius=n===0?0:e.s.size>20?65:Math.min(46,8+e.s.size*1.8);
 let x=a[0]+rand(-radius,radius),z=a[1]+rand(-radius,radius),floor=terrain(x,z),y=floor;
 if(air(e.s.type))y=floor+a[2]+rand(-5,5);
 else if(sea(e.s.type))y=Math.max(floor+e.s.size*.25,Math.min(-e.s.size*.15,a[2]+rand(-4,4)));
 e.p=[x,y,z];e.home=e.p.slice();e.yaw=Math.atan2(x,-z)+PI*.5;e.target=e.yaw;
}

const human={s:{id:'human',name:'探索者',type:'human',size:1.8,speed:9,color:hex('7398aa')},p:[0,terrain(0,-65),-65],yaw:0,pitch:0,roll:0,phase:0,scale:1,speed:0,vel:[0,0,0],state:'步行'};
function legacyCreature(e,t,rider=false){let s=e.s,k=s.size*e.scale,T=s.type,col=s.color,lit=col.map((x,i)=>mix(x,glow[i],.52)),dark=col.map(x=>x*.48),p=e.p,ph=e.phase, root=mm(tr(...p),mm(ry(-e.yaw),mm(rx(e.pitch*.5),mm(rz(e.roll),sc(k,k,k)))));
const ball=(p,sz,c=col,em=0,r=[0,0,0])=>part('ball',root,p,sz,r,c,em),seg=(a,b,r,c=col,em=0)=>segment(root,a,b,r,r,c,em),wing=(p,s,r,c=col,em=.15)=>part('wing',root,p,s,r,c,em);
function eyes(y,z,x=.12){for(let d of [-1,1]){ball([d*x,y,z],[.036,.032,.035],dark);ball([d*x*1.12,y,z-.01],[.019,.019,.019],glow,1.2)}}
function markings(y,z,wide=.23){for(let i=0;i<5;i++)for(let d of [-1,1])ball([d*wide*(1-i*.1),y+.03*S(i),z+i*.11],[.022,.025,.055],lit,.65)}
function tail(start,length,amp=.16,count=8){let old=start;for(let i=1;i<=count;i++){let f=i/count,q=[start[0]+S(ph*.9-f*5)*amp*f,start[1]+.04*S(ph-f*3)*f,start[2]+length*f];seg(old,q,.095*(1-f)+.012,col);if(i%2===0)ball(q,[.025,.027,.035],lit,.6);old=q}return old}
if(T==='human'){ball([0,.62,0],[.16,.24,.105],col);ball([0,.88,-.01],[.095,.115,.09],col);for(let d of [-1,1]){let a=S(ph+d*PI)*.13;seg([d*.07,.48,0],[d*.085,.24,a],.047,dark);seg([d*.085,.24,a],[d*.085,.035,-a],.041,dark);seg([d*.16,.74,0],[d*.22,.50,-a],.037,col)}return}
if(T==='float'||T==='jelly'){let pulse=1+.09*S(ph);part('cap',root,[0,0,0],[.45*pulse,.64,.45*pulse],[0,0,0],col,.7);for(let j=0;j<12;j++){let a=j*TAU/12;part('tentacle',root,[C(a)*.29,0,S(a)*.29],[.6,.65+.14*S(ph+j),.65],[0,a+ph*.10,0],lit,.55)}ball([0,.08,0],[.19,.13,.19],lit,1);for(let i=0;i<10;i++){let a=i*TAU/10,old=[C(a)*.34,0,S(a)*.34];for(let j=1;j<=7;j++){let q=[C(a)*(.34+.055*S(ph+j*.7)), -j*.095,S(a)*(.34+.07*C(ph+j*.6))];seg(old,q,.012,lit,.9);old=q}}return}
if(T==='serpent'||T==='serpentfly'){part('serpentBody',root,[0,0,0],[1,1,1],[0,S(ph)*.10,0],col,.30);part('beastHead',root,[0,0,-.42],[1.2,1.1,1.15],[0,0,0],col,.2);eyes(.065,-.53,.082);for(let i=0;i<8;i++){let f=i/8,z=-.35+f*1.15;for(let d of [-1,1])wing([0,0,z],[d*.24*(1-f)+d*.04,.2,.26],[0,0,d*S(ph-i)*.32],lit,.45);part('horn',root,[0,.06*(1-f),z],[.13,.14*(1-f)+.025,.11],[-.55,0,0],lit,.45)}return}
if(['fly','rayfly','whalefly','fish','ray','whale','turtle'].includes(T)){let ray=T.includes('ray'),whale=T.includes('whale'),fly=air(T),turtle=T==='turtle';let b=ray?.13:whale?.17:turtle?.25:.125;
part(ray?'rayBody':whale?'whaleBody':fly?'raptorBody':'fishBody',root,[0,0,0],[turtle?1.5:1,1,1],[0,0,0],col,.12);
eyes(whale?.065:.048,whale?-.43:fly?-.45:-.31,whale?.14:ray?.075:.07);
if(fly&&!ray&&!whale){for(let d of [-1,1]){part('petal',root,[d*.045,.075,-.31],[.14,.24,.25],[-.65,d*.55,0],lit,.3);seg([d*.04,-.055,-.33],[d*.027,-.07,-.48],.013,dark);if(s.size>9)for(let j=0;j<4;j++)part('petal',root,[0,.075,-.25+j*.11],[.12,.25,.21],[-.9,0,0],lit,.32)}}
if(whale){for(let d of [-1,1])for(let j=0;j<5;j++)seg([d*.19,-.045,-.34+j*.075],[d*.17,-.12,-.31+j*.075],.008,lit,.7)}
markings(.02,-.18,b*.86);
if(turtle){part('shell',root,[0,.08,.04],[.28,.25,.34],[0,0,0],dark,.08);for(let i=0;i<7;i++){let a=i*TAU/7;ball([C(a)*.15,.25,S(a)*.19],[.06,.07,.06],i%2?pink:glow,.65)}} 
let flap=S(ph)*(fly?.52:ray?.28:.20);for(let d of [-1,1]){let span=ray?.54:fly?.61:whale?.25:turtle?.24:.16;part(fly&&!ray&&!whale?'wingBone':'wing',root,[d*b*.62,0,-.04],[d*span,.42,ray?.72:fly?.63:.31],[0,0,d*flap],fly?lit:col,.32);if(fly&&!ray&&!whale){let a=[d*b*.62,0,-.04],b2=[d*span*.65,S(flap)*.19,-.17],c=[d*span*.93,S(flap)*.28,.03];seg(a,b2,.018,col);seg(b2,c,.012,col);for(let j=0;j<3;j++)seg(b2,[d*span*(.4+j*.18),S(flap)*(.1+j*.07),.16+j*.03],.009,dark)}if(fly&&!ray&&!whale&&s.size>3)wing([d*.06,-.015,.17],[d*.24,.25,.24],[0,0,d*flap*.7],col,.2);if(turtle)wing([d*.14,-.02,.21],[d*.19,.2,.22],[0,0,d*flap],lit,.15)}
let tailLen=whale?.42:fly?.66:.36;let tailAngle=S(ph*.8)*.30;part('tailCurve',root,[0,0,whale?.43:.30],[1,1,tailLen/.82],[0,tailAngle,0],col,.14);let end=[S(tailAngle)*tailLen,0,(whale?.43:.30)+C(tailAngle)*tailLen];if(whale||ray)for(let d of [-1,1])wing(end,[d*.24,.14,.23],[0,0,d*.13],lit,.30);else if(!fly)part('tail',root,end,[.6,.20,.18],[0,0,S(ph)*.18],lit,.3);if(!ray&&!whale)wing([0,.09,.04],[.16,.14,.26],[0,0,PI/2],lit,.25);if(rider){ball([0,.17,0],[.055,.10,.045],hex('90a8a8'));ball([0,.29,-.02],[.038,.04,.038],hex('90a8a8'))}return}
let crab=T==='seacrab'||T==='bug',long=T==='longneck',armor=T==='armor'||crab,deer=T==='deer',pred=T==='predator',amphi=T==='amphi',h=crab?.21:long?.34:deer?.37:.29,b=crab?.28:armor?.22:.15,bl=crab?.25:.32;
part('beastBody',root,[0,h,0],[b/.17,armor?1.3:1,bl/.32],[0,0,0],col,.10);if(armor)for(let i=0;i<5;i++)ball([0,h+.10,-.2+i*.1],[b*.92,.12,.09],i%2?dark:lit,.12);
let hy=long?.88:deer?.59:h+.07;seg([0,h,-.19],[0,hy-.02,-.35],long?.07:.085,col);part('beastHead',root,[0,hy,-.37],[1,1,1],[0,0,0],col,.12);eyes(hy+.025,-.43,.08);markings(h,-.12,b*.91);
for(let i=0;i<(crab?4:3);i++)for(let d of [-1,1]){let z=-.23+i*(crab?.15:.22),a=S(ph+i*2.1+(d===1?0:PI)),stride=e.speed>.3?.13:0,hip=[d*b*.82,h-.015,z],knee=[d*(crab?.35:b*.95),h*.52+Math.max(0,a)*stride,z+a*stride],foot=[d*(crab?.43:b*1.13),Math.max(.02,a*stride*.56),z-a*stride];seg(hip,knee,crab?.028:.042,col);if(!crab){let m=mixPoint(hip,knee,.39);ball(m,[.052,.076,.054],col,.02,[0,0,d*.12])}seg(knee,foot,crab?.022:.032,dark);ball(foot,[.041,.025,.057],dark);if(pred||armor)for(let j=0;j<3;j++)part('horn',root,[foot[0]+(j-1)*.022,foot[1],foot[2]-.035],[.065,.048,.055],[-1.3,0,0],hex('c4bbab'),.01)}
if(deer){for(let d of [-1,1]){let a=[d*.055,hy+.055,-.32],b=[d*.15,hy+.24,-.29];seg(a,b,.014,lit,.8);for(let i=0;i<3;i++)seg(mixPoint(a,b,.45+i*.2),[d*(.20+i*.03),hy+.15+i*.055,-.23+i*.055],.011,lit,.8)}}
if(armor||pred)for(let i=0;i<5;i++){let z=-.22+i*.105;seg([0,h+.12,z],[0,h+.22+(i%2)*.04,z+.035],.035,lit,.35)}if(armor)part('horn',root,[0,hy,-.48],[.30,.23,.25],[-1.05,0,0],lit,.1);if(pred)for(let d of [-1,1])part('horn',root,[d*.047,hy-.025,-.51],[.10,.075,.10],[PI,0,0],hex('e0d4ad'),.02);if(s.id==='sailback')for(let j=0;j<7;j++)part('petal',root,[0,h+.08,-.22+j*.075],[.14,.27*S((j+1)*PI/8)+.07,.18],[-1.1,0,0],lit,.42);
part('tailCurve',root,[0,h,.25],[.8,.8,pred?.78:amphi?.82:.35],[0,S(ph)*.25,0],col,.1);if(rider){ball([0,h+.22,-.04],[.065,.12,.05],hex('8eb8bb'));ball([0,h+.37,-.06],[.043,.045,.04],hex('8eb8bb'))}
}
function mixPoint(a,b,t){return a.map((x,i)=>mix(x,b[i],t))}
