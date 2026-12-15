'use strict';
const scene=$('scene'),ctx=scene.getContext('2d'),guide=$('guide'),salon=$('salon');
const actors=[],dogs=[],keys=new Set();
let time=0,route=[],target=null,targetRequest,hand=null,companion=null,toast=0,closePet=null;
function create(name,u,v,range=0){
 const a={name,u,v,home:[u,v],range,phase:rand()*12,facing:pick([-1,1]),walk:0,heart:0,next:rand()*3};
 actors.push(a);return a
}
const bele=create('Bele',72,0),mom=create('Mom',272,-38,14);
bele.facing=1;dogs.push(create('Hana',62,23),create('Mia',98,9));
create('Mr. Mustache',26,-52,12);
const bogie=create('Bogie',-273,-58);
create('Oli',266,19,10);
create('Brute',-305,-249,29);create('Little Foot',-273,-187,29);create('Nibbles',-236,-311,25);
const crusty=create('Crusty',mulchPlayground.u,mulchPlayground.v,18);
for(let i=0;i<7;i++){let a=create('Chicken',-17+i*13,-294+(i%3)*37,10);a.hen=i}
const areas=[...places,['Back Yard',-247,-23],['Back Deck',-145,27]];
const dist=(a,b)=>hypot(a.u-b.u,a.v-b.v);
function clearAt(u,v,pad=4){
 if(u<bounds.west||u>bounds.east||v<bounds.north||v>bounds.south||inWater(u,v,pad))return false;
 for(let i=0;i<walls.length;i++){let b=walls[i];if(u>b[0]-pad&&v>b[1]-pad&&u<b[2]+pad&&v<b[3]+pad)return false}
 return true
}
// Precompute walkable ground. Diagonal steps cannot cut through fence corners.
const radius=Math.ceil(max(...Object.values(bounds).map(Math.abs))/6);
const N=2*radius+1,grid=new Uint8Array(N*N);
const indexOfAxis=x=>clamp(R(x/6)+radius,0,N-1);
const cell=(u,v)=>indexOfAxis(u)+N*indexOfAxis(v);
const point=id=>({u:(id%N-radius)*6,v:(floor(id/N)-radius)*6});
for(let i=0;i<grid.length;i++){let p=point(i);grid[i]=+clearAt(p.u,p.v,4.4)}
function straight(a,b,pad=3.9){
 let n=Math.ceil(dist(a,b)/2);
 for(let i=1;i<=n;i++)if(!clearAt(a.u+(b.u-a.u)*i/n,a.v+(b.v-a.v)*i/n,pad))return false;
 return true
}
function walkTo(u,v,animal=null,request){
 if(watching)stopWatching();
 targetRequest=request;
 if(swing.since!==null)leaveSwing();
 target=animal;route=[];let end={u,v};
 if(straight(bele,end)){route=[end];return}
 let start=cell(bele.u,bele.v),best=start,score=Infinity,queue=[start],parent=new Int32Array(grid.length).fill(-1);
 parent[start]=start;
 for(let i=0;i<queue.length;i++){
  let k=queue[i],p=point(k),d=dist(p,end);
  if(d<score){best=k;score=d;if(d<4.3)break}
  for(let step of [1,-1,N,-N,N+1,N-1,1-N,-N-1]){
   let q=k+step;if(!grid[q]||parent[q]!==-1||abs(k%N-q%N)>1)continue;
   if(abs(step)>N-2&&abs(step)!==N&&(!grid[k+Math.sign(step)*N]||!grid[q-Math.sign(step)*N]))continue;
   if(k===start&&!straight(bele,point(q)))continue;
   parent[q]=k;queue.push(q)
  }
 }
 let next=point(best);
 for(let k=best;k!==start;k=parent[k]){
  if(!straight(point(parent[k]),next)){route.unshift(next);next=point(k)}
 }
 if(best!==start)route.unshift(next)
}
function move(a,du,dv,step,pad=4){
 let len=hypot(du,dv);if(len<.001)return;
 let f=min(1,step/len),x=du*f,y=dv*f;
 if(!clearAt(a.u+x,a.v+y,pad)){
  if(clearAt(a.u+x,a.v,pad))y=0;else if(clearAt(a.u,a.v+y,pad))x=0;else return
 }
 a.u+=x;a.v+=y;
 if(abs(x-y)>.02)a.facing=Math.sign(x-y);
 a.back=x+y<-.03;a.phase+=hypot(x,y)*.26;a.walk=sin(a.phase)
}
// Keep a distance-sampled trail so dog spacing is independent of frame rate.
const historyPath=[{u:72,v:0}];
function leaveTrail(){
 let last=historyPath[0],len=dist(last,bele);
 while(len>=2){
  last={u:last.u+(bele.u-last.u)*2/len,v:last.v+(bele.v-last.v)*2/len};
  historyPath.unshift(last);len=dist(last,bele)
 }
 if(historyPath.length>80)historyPath.length=80
}
function pet(a){
 if(!a)return;
 a.heart=time+1.6;a.next=time+2.8;a.goal=null;companion=a;toast=time+2.5;
 a.facing=(bele.u-bele.v>a.u-a.v)?1:-1;
 react(a)
}
function update(dt){
 time+=dt;advanceSky(dt);
 if(winter.building!==null){
  if(time-winter.building>=2.3)finishSnowman();
  return
 }
 let dx=+(keys.has('d')||keys.has('arrowright'))-+(keys.has('a')||keys.has('arrowleft'));
 let dy=+(keys.has('s')||keys.has('arrowdown'))-+(keys.has('w')||keys.has('arrowup'));
 if(hand&&hand.drag){dx=hand.dx;dy=hand.dy}
 bele.walk=0;
 if(dx||dy){
  if(watching)stopWatching();
  if(swing.since!==null)leaveSwing();
  route=[];target=null;
  let mag=hypot(dx,dy),k=hand?.drag?min(1,mag/29):1;
  move(bele,dx+2*dy,2*dy-dx,dt*92*k)
 }else if(route.length){
  let a=route[0];
  move(bele,a.u-bele.u,a.v-bele.v,dt*92,3.8);
  if(dist(bele,a)<.2)route.shift()
 }
 if(target===snowman){
  if(!route.length){target=null;arriveAtSnowman();return}
 }else if(target===shedDoor){
  if(!route.length){
   target=null;
   if(dist(bele,shedDoor)<8){openShed();return}
  }
 }else if(target===swing){
  if(!route.length){
   target=null;
   if(dist(bele,swing)<5)sitOnSwing()
  }
 }else if(target&&((dist(bele,target)<29&&straight(bele,target,1))||!route.length)){
  const visitor=target;
  target=null;route=[];
  if(dist(bele,visitor)<41&&straight(bele,visitor,1)){
    talkTo(visitor,targetRequest);
    if(talk.open)return
  }
 }
 collectRequests();
 collectWinter();
 growGreens();
 changeStops();
 idle=dx||dy||route.length?0:idle+dt;
 leaveTrail();
 startSearch();
 for(let i=0;i<2;i++){
  let a=dogs[i];a.walk=0;
  if(searchStep(a,dt)||time<a.heart-.65||a===target||companionIdle(a,i,dt))continue;
  const lag=(i?24:12)+(crusty.stage==='following'?14:0);
  if(historyPath.length<=lag)continue;
  let follow=historyPath[lag];
  if(!straight(a,follow,2)){
   for(let j=historyPath.length-1;j>=0;j--)if(straight(a,historyPath[j],2)){follow=historyPath[j];break}
  }
  if(dist(a,follow)>2)move(a,follow.u-a.u,follow.v-a.v,dt*(dist(a,follow)>30?126:97),2)
 }
 let near=null,limit=40;
 for(let a of actors){
  if(a===bele)continue;
  if(a.range||a===bogie)tend(a,dt);
  let d=dist(a,bele)+(dogs.includes(a)?9:0);
  if(a!==mom&&d<limit){near=a;limit=d}
 }
 if(near!==closePet||time===0){closePet=near;$('pet').disabled=!near;$('pet').querySelector('span').textContent=near?.name||''}
 const focus=watching||bele;
 let label=areas.reduce((best,p)=>hypot(focus.u-p[1],focus.v-p[2])<hypot(focus.u-best[1],focus.v-best[2])?p:best);
 const locationName=watching===mom&&mom.planting?'Planting '+mom.planting.bed.name.toLowerCase():label[0];
 if($('location').textContent!==locationName)$('location').textContent=locationName;
 const showSwing=dist(bele,swing)<72&&swing.since===null;
 const hint=showSwing?'Tap the seat to swing':time<visitorHintUntil?'Find BTS on the map':'Tap Mom or an animal to talk';
 if($('hint').textContent!==hint)$('hint').textContent=hint;
 $('hint').style.opacity=!route.length&&!dx&&!dy&&(showSwing||max(6,visitorHintUntil)>time&&swing.since===null)?1:0;
 sounds()
}
let ox,oy,W,H;
function resize(){
 let s=clamp(min(innerWidth/520,innerHeight/338),1.6,3.4);
 if(innerWidth<600&&innerHeight>innerWidth)s=clamp(innerWidth/254,1.28,2.25);
 W=scene.width=R(innerWidth/s);H=scene.height=R(innerHeight/s);
 ctx.imageSmoothingEnabled=false;
 if(document.querySelector("dialog[open]"))render()
}
function drawActor(a){
 if(a===bele&&swing.since!==null)return;
 let {name,walk}=a,blink=(time+a.phase)%4.3<.14;
 g.save();g.translate(a.x,a.y);g.scale(a.facing,1);
 oval(0,-1,a.hen!=null?8:13,4,'#34282961');
 g.translate(0,-pose(a));
 if(a===bele||a===mom)human(a===mom,walk,a.back,blink,a===mom&&!a.trip&&!a.planting&&sin(time*2)>.5);
 else if(a.hen!=null)hen(a.hen,walk,time);
 else if(a===bogie&&a.play)playingHusky(time,blink,a.play,walk);
 else animal(name,walk,time+a.phase,blink,a.heart-time,name==='Nibbles'&&!a.goal&&a.u>-221&&a.heart<time,a.search?.phase==='sniff');
 specialDetails(a);
 drawReceived(a);
 g.restore()
 if(a===mom&&a.planting)drawSowing(a);
 if(a===mom&&a.trip){
  g.save();g.translate(a.x,a.y);drawMulchWork();g.restore()
 }
}
function drawFire(x,y){
 for(let i=-5;i<=5;i++){
  let t=time*6+i*8,h=11+sin(t)*4-abs(i)+sin(t*.6)*4;
  oval(x+i*2,y-h/2,4,h*.75,'#d74420');oval(x+i*2,y-h/3,3,h*.6,'#ff9125');oval(x+i*2,y-2,2,h*.32,'#fff393')
 }
 for(let j=0;j<8;j++){let k=(time*17+j*6)%46;dot(x+sin(j+k*.13)*9,y-k,'#ffe85b',2,2)}
}
const masks=new WeakMap();
function occludes(c,x,y){
 if(!masks.has(c))masks.set(c,c.getContext('2d').getImageData(0,0,c.width,c.height).data);
 return masks.get(c)[4*(y*c.width+x)+3]>0
}
function render(){
 const focus=watching||bele;
 let [cx,cy]=iso(focus.u,focus.v);
 const sideTalk=talk.open&&matchMedia('(orientation:landscape) and (max-height:520px)').matches;
 let focusY=H*.57;
 if(talk.open&&!sideTalk){
  // Frame Bele and her friend in the space above the actual conversation.
  const room=talk.getBoundingClientRect().top*H/innerHeight;
  focusY=min(H*.48,room*.62+16,room-36)
 }
 ox=R(W*(sideTalk ? .28 : .5))-cx;oy=R(focusY)-cy;
 g=ctx;g.save();g.fillStyle='#275542';g.fillRect(0,0,W,H);
 g.translate(ox,oy);g.drawImage(snowing()?winterSprite(background):background,-OX,-OY);
 const shown=props.filter(p=>abs(p.x+ox-W/2)<W/2+p.sprite.width/2&&p.y> -oy-68&&p.y<H-oy+p.sprite.height);
 groundMotion(shown);streamMotion();trailRabbit();
 if(snowing())addWinterScenery(shown);
 if(bogie.play)drawBogieTrail();
 for(const a of currentVisitors()){
  if(a.x+ox>-20&&a.x+ox<W+20&&a.y+oy>-10&&a.y+oy<H+50)shown.push(a)
 }
 if(wagon.delivered)mulchBed();
 let seat;
 if(abs(swingX+ox-W/2)<W/2+48&&swingY+oy>-24&&branchY+oy<H){
  seat=swingPose();
  oval(seat.x,seat.groundY,19,5,'#36253555');
  shown.push({seat,z:max(swingY,seat.groundY)})
 }
 for(let a of actors){
  [a.x,a.y]=iso(a.u,a.v,porchHeight(a.u,a.v));
  if(a.trip?.phase==='jump')oliJump(a);
  a.z=a.y+1;
  if(abs(a.x+ox-W/2)<W/2+32&&a.y+oy>-20&&a.y+oy<H+55)shown.push(a)
 }
 let [fx,fy]=iso(...fire);shown.push({x:fx,y:fy,z:fy,fire:true});
 if(route.length){
  let a=route.at(-1),[x,y]=iso(a.u,a.v,porchHeight(a.u,a.v));
  for(let i=0;i<12;i++)dot(x+cos(i*.524)*10,y+sin(i*.524)*5,cream,3,2)
 }
 const nearby=actors.filter(a=>dist(focus,a)<55).sort((a,b)=>a.z-b.z);
 let hiding=false,houseVisible=false;
 for(let p of shown.sort((a,b)=>a.z-b.z)){
  if(p.festive){p.festive();continue}
  if(p.shovel&&shovel.state!=='new')continue;
  if(p.seat){drawSwing(p.seat);continue}
  if(p.fire){drawFire(fx,fy);continue}
  if(!p.sprite){drawActor(p);continue}
  let x=R(p.x-p.sprite.width/2),y=p.y-p.sprite.height+p.base;
  const coversSwing=seat&&p.tree&&p.z>swingY&&dist(bele,swing)<100&&
    abs(p.x-swingX)<p.sprite.width/2+24&&swingY>y&&
    [-24,0,24].some(offset=>occludes(p.sprite,swingX+offset-x,swingY-18-y));
  const coversTools=mom.trip&&p.tree&&p.z>mom.z&&abs(p.x-mom.x)<90&&mom.y>y&&
    [-34,34].some(offset=>occludes(p.sprite,mom.x+offset-x,mom.y-6-y));
  if(p.fade&&(coversSwing||coversTools||nearby.some(a=>{
   let head=a.y-(a===bele||a===mom?20:9);
   return p.z>a.z&&a.x>x&&a.x<x+p.sprite.width&&head>y&&head<p.y+4&&occludes(p.sprite,a.x-x,head-y)
  }))){g.globalAlpha=.32;hiding=true}
  if(p.house)houseVisible=g.globalAlpha===1;
  if(p.tree)drawTree(p,x,y);
  else g.drawImage(snowing()&&p.house?winterSprite(p.sprite):p.sprite,x,y);
  g.globalAlpha=1
 }
 if(hiding){
  // Keep companions readable when the back deck or canopy is between them and the camera.
  if(seat&&dist(bele,swing)<100)drawSwing(seat);
  for(let a of nearby)drawActor(a)
 }
 if(!watching)drawFinds();
 illumination(houseVisible);
 if(snowing())holidayLights(houseVisible);else wildlife();
 drawRequests();
 if(!watching)drawWinterItems();
 for(let a of actors)if(time<a.heart)heart(a.x,a.y-46+R((a.heart-time)*5));
 g.restore();weatherLayer(shown);
 winterBanners();
 positionGuestNames();
 if(talk.open||watching)return;
 const label=crustyLabel();
 if(label)bubble('Crusty',label.x,label.y);
 else if(companion&&time<toast)bubble(companion.name,companion.x+ox,companion.y+oy-53);
 if(dist(bele,mom)<44)bubble('Mom',mom.x+ox,mom.y+oy-46);
 drawFindNotice()
}
function bubble(label,x,y){
 g.font='bold 11px Georgia';g.textAlign='center';let w=R(g.measureText(label).width)+12;
 x=clamp(x,w/2+3,W-w/2-3);
 dot(x-w/2,y-11,ink,w,16);dot(x-w/2+1,y-10,cream,w-2,14);g.fillStyle=ink;g.fillText(label,x,y+1)
}
function portraits(){
 for(let [id,x,y] of [['sun',14,40],['preview',21,42]]){
  let c=$(id);c.getContext('2d').clearRect(0,0,c.width,c.height);
  paint(c,x,y,()=>human(false,0,false,false))
 }
 paint($('sun'),0,0,()=>{line(18,26,26,18,ink,3);line(19,26,26,19,'#f8ab3c',2);dot(26,18,'#d24d49',2,2)});
 for(let b of $('swatches').children)b.setAttribute('aria-pressed',b.textContent===hair)
}
for(let [name,p] of Object.entries(colors)){
 let b=document.createElement('button');b.innerHTML='<i></i>'+name;b.firstChild.style.background=p[2];
 b.onclick=()=>{hair=name;try{localStorage.setItem('bele.hair',hair)}catch{}portraits()};
 $('swatches').append(b)
}
portraits();
paint($('map').firstChild,0,0,()=>{
 for(let i=0;i<3;i++){
  let h=i===1?1:-1,x=2+5*i;
  for(let j=0;j<=5;j++){
   let y=R(3+h*(j-2.5)*.6);dot(x+j,y,ink,1,14);if(i+j!==0&&i+j!==7)dot(x+j,y+1,i===1?'#e3ab5f':'#ffe7a6',1,12)
  }
 }
 line(3,10,8,13,'#74a342',2);line(8,13,13,7,'#639540',2);dot(12,5,'#ae3831',4,4);dot(13,6,cream)
});
paint($('pet').firstChild,0,0,()=>{
 for(let [x,y] of [[3,9],[8,5],[13,5],[18,9]])oval(x,y,2,3,'#603929');
 oval(10,14,5,4,'#603929');oval(7,16,3,3,'#603929');oval(13,16,3,3,'#603929')
});

function speaker(){
 let c=$('audio').firstChild;c.getContext('2d').clearRect(0,0,19,19);
 paint(c,0,0,()=>{
  dot(1,7,ink,5,6);poly(ink,[4,7],[10,2],[10,17],[4,12]);dot(2,8,'#cc7d35',3,4);
  if(enabled)for(let i of [0,3])path(ink,2,[12+i,6-i],[14+i,9],[12+i,12+i]);
  else{line(12,7,17,12,'#b33931',2);line(12,12,17,7,'#b33931',2)}
 });$('audio').setAttribute('aria-pressed',enabled)
}
$('audio').onclick=toggleAudio;
speaker();
const mapScale=.207,mapX=324,mapY=189;
const mapXY=(x,y)=>[R(mapX+x*mapScale),R(mapY+y*mapScale)];
const friends=actors.filter(a=>a!==mom&&a!==bele&&(a.hen==null||a.hen===0));
let mapTab='areas';
function showMap(){if(watching)stopWatching();drawMap('areas');guide.showModal()}
function drawMap(tab){
 mapTab=tab;
 const animals=tab==='friends',members=tab==='visitors';
 $('visitors').hidden=!currentVisitors().length;
 for(const id of ['areas','friends','visitors'])$(id).setAttribute('aria-pressed',id===tab);
 $('mapTip').textContent=members?'Choose a member to walk over and talk. Their stops change while you explore.':'Choose a place or animal to visit. Tap Bele’s portrait to change her hair.';
 $('places').replaceChildren();$('places').classList.toggle('animals',animals);
 $('places').classList.toggle('members',members);
 if(members)drawVisitorList();
 else if(animals){
  for(let a of friends){
   let b=document.createElement('button'),icon=canvas(44,34);
   paint(icon,22,31,()=>{
    if(isGoat(a.name))g.scale(.8,.8);
    if(a.hen==null)animal(a.name,0,0,false);else hen(0,0,0)
   });
   b.append(icon,a.hen==null?a.name:'Chickens (7)');
   b.onclick=()=>{guide.close();visitCharacter(a)};
   $('places').append(b)
  }
 }else for(let [i,p] of places.entries()){
  let b=document.createElement('button');b.innerHTML='<b>'+(i+1)+'</b>'+p[0];b.onclick=()=>choose(i);$('places').append(b)
 }
 paint($('overview'),0,0,()=>{
  g.drawImage(snowing()?winterSprite(background):background,...mapXY(-OX,-OY),background.width*mapScale,background.height*mapScale);
  for(let p of [...props].sort((a,b)=>a.z-b.z)){
   let c=snowing()&&(p.tree||p.house)?winterSprite(p.sprite):p.sprite;
   g.drawImage(c,...mapXY(p.x-c.width/2,p.y-c.height+p.base),c.width*mapScale,c.height*mapScale)
  }
  if(members)visitorPins();
  else if(animals){
   for(let a of actors){
    if(a===bele||a===mom)continue;
    let [x,y]=mapXY(...iso(a.u,a.v));oval(x,y,7,7,ink);oval(x,y,5,5,'#fff5c5');oval(x,y,3,3,'#ff7352')
   }
  }else for(let [i,[name,u,v]] of places.entries()){
   let [x,y]=mapXY(...iso(u,v));oval(x,y,16,16,cream);oval(x,y,14,14,'#71432e');g.fillStyle='#fff5c5';g.font='bold 21px system-ui';g.textAlign='center';g.fillText(i+1,x,y+7)
  }
  let [x,y]=mapXY(...iso(bele.u,bele.v));oval(x,y-25,11,11,white);oval(x,y-25,8,8,'#9d3aae');poly('#9d3aae',[x-6,y-22],[x+6,y-22],[x,y-12])
 })
}
function choose(i){guide.close();if(places[i][0]==='Shed')visitShed();else walkTo(...places[i].slice(1))}
for(const tab of ['areas','friends','visitors'])$(tab).onclick=()=>drawMap(tab);
$('overview').onclick=e=>{
 let r=e.target.getBoundingClientRect(),x=(e.clientX-r.x)/r.width*600,y=(e.clientY-r.y)/r.height*398;
 if(mapTab!=='areas'){
  let best=null,d=30;
  for(let pet of mapTab==='visitors'?currentVisitors():actors){
   if(pet===mom||pet===bele)continue;
   let [px,py]=mapXY(...iso(pet.u,pet.v)),distance=hypot(px-x,py-y);
   if(distance<d){best=pet;d=distance}
  }
  if(best){guide.close();visitCharacter(best);return}
 }else {
  let best=-1,d=26;
  for(let [i,[name,u,v]] of places.entries()){
   let [a,b]=mapXY(...iso(u,v)),delta=hypot(a-x,b-y);
   if(delta<d){best=i;d=delta}
  }
  if(best>=0){choose(best);return}
 }
 guide.close();x=(x-mapX)/mapScale;y=(y-mapY)/mapScale;walkTo(y+x/2,y-x/2)
};
$('map').onclick=showMap;$('close').onclick=()=>guide.close();
$('look').onclick=()=>salon.showModal();$('done').onclick=()=>salon.close();
for(let panel of [guide,salon])panel.onclick=e=>{if(e.target===panel)panel.close()};
$('pet').onclick=()=>pet(closePet);
function release(){hand=null;$('nub').style.transform=''}
scene.onpointerdown=e=>{
 if(winter.building!==null)return;
 if(watching){stopWatching();return}
 if(hand)return;
 let r=$('stick').getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,on=hypot(x-e.clientX,y-e.clientY)<r.width*.55;
 scene.setPointerCapture(e.pointerId);hand={x:on?x:e.clientX,y:on?y:e.clientY,id:e.pointerId,drag:on};
 scene.onpointermove(e)
};
scene.onpointermove=e=>{
 if(!hand||hand.id!==e.pointerId)return;
 hand.dx=e.clientX-hand.x;hand.dy=e.clientY-hand.y;
 let d=hypot(hand.dx,hand.dy);if(d>7)hand.drag=true;
 if(hand.drag){let f=min(1,28/d);$('nub').style.transform='translate('+hand.dx*f+'px,'+hand.dy*f+'px)'}
};
scene.onpointerup=e=>{
 if(!hand||hand.id!==e.pointerId)return;
 if(!hand.drag){
  let x=R(e.clientX*W/innerWidth-ox),y=R(e.clientY*H/innerHeight-oy),hit=null,limit=18;
  for(let a of actors){
   let d=hypot(a.x-x,a.y-y-pose(a)-(a===bele||a===mom?21:10));
   if(d<limit){hit=a;limit=d}
  }
  for(const a of currentVisitors()){
   const d=hypot(a.x-x,a.y-y-22);
   if(d<limit){hit=a;limit=d}
  }
  const item=clickedItem(x,y),holiday=winterHit(x,y);
  const label=crustyLabel();
  if(label&&abs(x+ox-label.x)<25&&abs(y+oy-label.y+3)<11)visitCharacter(crusty);
  else if(hitShed(x,y))visitShed();
  else if(item)walkTo(item.u,item.v);
  else if(holiday===snowman)visitSnowman();
  else if(holiday)walkTo(holiday.u,holiday.v);
  else if(hitSwing(x,y)){
   if(swing.since!==null)leaveSwing();
   else walkTo(swing.u,swing.v,swing)
  }
  else if(hit===bele)salon.showModal();
  else if(hit)visitCharacter(hit);
  else walkTo(y+x/2,y-x/2)
 }
 release()
};
scene.onpointercancel=release;
window.onblur=()=>{keys.clear();release()};
window.onkeydown=e=>{
 let k=e.key.toLowerCase();
 if(clockPanel.open||talk.open||shedPanel.open||arrival.open||resetPanel.open||winterPanel.open||winter.building!==null)return;
 if(watching&&k==='escape'){stopWatching();return}
 if(k==='j'&&!e.repeat&&!guide.open&&!salon.open){journal.open?journal.close():openJournal();return}
 if(journal.open)return;
 if(k==='m'&&!salon.open&&!e.repeat){guide.open?guide.close():showMap();return}
 if(salon.open||guide.open)return;
 if(k===' '){e.preventDefault();if(!e.repeat)pet(closePet)}
 if(k.startsWith('arrow')||['a','s','w','d'].includes(k)){keys.add(k);e.preventDefault()}
};
window.onkeyup=e=>keys.delete(e.key.toLowerCase());
window.onresize=resize;resize();loadRequests();loadWinter();loadCrusty();
let last=performance.now();
function frame(t){
 let dt=clamp((t-last)*.001,0,.05);last=t;
 if(!document.hidden&&!guide.open&&!salon.open&&!clockPanel.open&&!talk.open&&!journal.open&&!shedPanel.open&&!arrival.open&&!winterPanel.open){
  update(dt);render()
 }
 requestAnimationFrame(frame)
}
frame(last)
if(visitPending())showVisit()
