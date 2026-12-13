// Watch a trip without moving Bele, interrupting a request or advancing a menu.
let watching=null,watchTopic=null;
function watchTrip(a,topic){
  watching=a;
  watchTopic=topic;
  if(!a.trip&&topic!==seedPacket)a.tripAt=time;
  $('watchExit').hidden=false
}
function stopWatching(){
  watching=null;
  watchTopic=null;
  $('watchExit').hidden=true
}
$('watchExit').onclick=stopWatching;

// Everyone follows the middle of the aisles and passes through the gates.
// A waypoint is consumed on arrival so a pet or conversation can pause the walk.
const aisle=[271,0], gate=[141,0];
const drive=[aisle,gate,[85,0],[59,164],[10,318],[-39,394]];
const bankV=64,bankU=creekCenter(bankV)-creekWidth(bankV)-8;
const creekPath=[aisle,[490,0],[490,bankV],[bankU,bankV]];
const rinsePath=[...creekPath.slice(0,-1).reverse(),gate,[pool.u,pool.v]];
function beginTrip(a,phase,points=[]){
  a.goal=null;
  a.trip={phase,points,index:0,elapsed:0}
}
function travel(a,dt,speed){
  const t=a.trip;
  if(t.index===t.points.length)return true;
  const [u,v]=t.points[t.index];
  move(a,u-a.u,v-a.v,dt*speed,3);
  if(hypot(a.u-u,a.v-v)<.1)t.index++;
  return t.index===t.points.length
}
function endTrip(a){
  if(watching===a&&watchTopic!==seedPacket)stopWatching();
  a.trip=null;
  a.tripAt=time+55+rand()*25;
  a.next=time+1
}
function oliRoutine(a,dt){
  if(!a.trip){
    if(time>=(a.tripAt??12)&&(watching===a||sky.rain<.3&&sky.night<.4)){
      beginTrip(a,'creek',creekPath)
    }else{
      if(!a.goal&&time>=a.next){
        const v=mom.trip?18:clamp(mom.v+21,-90,91);
        aim(a,{u:270,v},20);a.next=time+1.5
      }
      advanceGoal(a,dt);return
    }
  }
  const t=a.trip;
  t.elapsed+=dt;
  switch(t.phase){
    case 'creek':
      if(travel(a,dt,48)){beginTrip(a,'jump');a.facing=1}
      break;
    case 'jump':
      if(t.elapsed>.52)a.mud=1;
      if(t.elapsed>=5)beginTrip(a,'muddy',rinsePath);
      break;
    case 'muddy':
      if(travel(a,dt,44)){
        beginTrip(a,'wash');a.splash=time+5;
        if(dist(bele,a)<120||watching===a)animalVoice(a)
      }
      break;
    case 'wash':
      a.mud=clamp(1-(t.elapsed-1)/3,0,1);
      if(t.elapsed>=5){a.splash=0;beginTrip(a,'home',[gate,aisle])}
      break;
    case 'home':
      if(travel(a,dt,46))endTrip(a);
      break
  }
}
// The jump starts and lands on the walkable bank. Project the airborne and
// paddling positions over the water without routing Bele into it on a visit.
function oliJump(a){
  const t=a.trip.elapsed;
  const f=clamp(min(t,5-t)/.55,0,1);
  const reach=R(f*25);
  a.x+=reach;a.y+=R(reach/2);
  a.lift=R(16*4*f*(1-f)+f*abs(sin(t*5))*3);
  a.facing=t>3.9?-1:1
}
function oliDetails(a){
  const phase=a.trip?.phase;
  if(a.mud){
    g.save();g.globalAlpha=a.mud;
    for(const [x,y,w,h] of [[-8,-5,3,3],[1,-7,4,2],[6,-10,2,3],[-4,-12,3,2],[11,-12,2,1],[-9,-2,2,2],[6,-3,3,2]]){
      oval(x,y,w,h,'#553123');dot(x-1,y-1,'#ac6c36',2)
    }
    g.restore()
  }
  if(phase==='wash'||phase==='jump'&&a.trip.elapsed>.48&&a.trip.elapsed<4.52){
    oval(0,1,14,3,'#9be5d5');oval(0,0,12,2,'#52bbbc');
    for(let i=0;i<10;i++){
      const f=(time*1.65+i*.37)%1;
      dot((i%2?1:-1)*(9+f*12),-11*sin(f*3.14),i%2?'#a7f6ff':'#fffaf2',2,2)
    }
  }
}

const emptyWagon=()=>({load:0,side:1,delivered:false,rolling:0});
const wagon=emptyWagon();
function resetChores(){
  Object.assign(wagon,emptyWagon());
  // A trip can leave Mom halfway down the driveway, far from her garden paths.
  Object.assign(mom,{u:mom.home[0],v:mom.home[1],trip:null,planting:null,goal:null,
    tripAt:0,next:time+1,walk:0,heart:0,waitUntil:0})
}
const park=[279,-14];
function mulchRoutine(a,dt){
  if(!a.trip){
    if(shovel.state!=='done'||time<(a.tripAt??0))return false;
    if(wagon.delivered)beginTrip(a,'pickup',[aisle,park]);
    else beginTrip(a,'drive',drive)
  }
  const t=a.trip;
  t.elapsed+=dt;
  switch(t.phase){
    case 'pickup':
      if(travel(a,dt,24))beginTrip(a,'drive',drive);
      break;
    case 'drive':
      if(wagon.delivered)wagon.side=2*smooth(t.elapsed)-1;
      if(travel(a,dt,37))beginTrip(a,'load');
      break;
    case 'load':
      wagon.load=min(4,floor(t.elapsed/1.5));
      wagon.side=1-2*smooth(t.elapsed-6);
      if(t.elapsed>=7)beginTrip(a,'pull',[...drive.slice(0,-1).reverse(),park]);
      break;
    case 'pull':
      if(travel(a,dt,32))beginTrip(a,'spread');
      break;
    case 'spread':
      wagon.load=max(0,4-floor(t.elapsed/1.5));
      if(wagon.load<4)wagon.delivered=true;
      if(t.elapsed>=6){
        wagon.side=1;endTrip(a);
      }
      break
  }
  if(t.phase!=='pickup')wagon.rolling+=abs(a.walk)*dt*9;
  return true
}
function drawWagon(x,y,load){
  g.save();g.translate(x,y);
  oval(0,0,20,6,'#40293257');
  // Enamel sides, steel rims and a dark heap that grows with each scoop.
  dot(-17,-16,ink,35,12);dot(-16,-15,'#af3431',33,10);
  oval(0,-15,17,4,ink);oval(0,-15,15,3,'#89292a');
  if(load){
    oval(0,-15,14,load*2,'#65331f');
    for(let i=0;i<32;i++){
      const dx=R(sin(i*33)*12),dy=R((i%7)*load*.26*(1-abs(dx)/16));
      dot(dx,-16-dy,i%2?'#a8542d':'#ce8146',3,2)
    }
  }
  dot(-17,-14,'#ffad60',35,2);dot(-15,-11,'#e94d37',31,4);dot(-14,-10,'#ff8a4a',9);
  for(const k of [-11,11]){
    oval(k,-4,5,5,black);oval(k,-4,3,3,'#e1ca94');
    dot(k-1,-5,'#945437',3,3);dot(k+2*cos(wagon.rolling),-4+2*sin(wagon.rolling),white)
  }
  g.restore()
}
function drawMulchWork(){
  const t=mom.trip;
  if(!t||t.phase==='pickup')return;
  const loading=t.phase==='load',working=loading||t.phase==='spread';
  const x=R(36*wagon.side),y=R(-6-12*(1-abs(wagon.side)));
  if(!working){
    line(7*wagon.side,-13,x,y-6,ink,3);
    line(7*wagon.side,-13,x,y-6,'#b4bfad')
  }
  drawWagon(x,y,wagon.load);
  if(working&&t.elapsed<6){
    const f=(t.elapsed%1.5)/1.5;
    const arc=smooth(min(f/.68,(1-f)/.32));
    const dx=R(32*(2*arc-1));
    const dy=R(2-(loading?arc:1-arc)*20-sin(arc*Math.PI)*7);
    const hx=R(-dx*.32),hy=-16;
    line(hx,hy,dx,dy,ink,4);line(hx+1,hy,dx+1,dy,'#df994b',2);
    dot(hx-3,hy-2,ink,9,3);oval(dx,dy,6,4,ink);oval(dx,dy-1,5,3,'#a3baba');
    if(f<.68)oval(dx,dy-3,5,3,'#8a4626');
    if(f>.57&&f<.86)for(let j=0;j<6;j++)
      dot(28+j*2,(loading?-24:-7)+(f-.57)*39+j%3,'#994e29',3,3);
    oval(R(hx*.6)+1,-15,2,2,peach)
  }else{
    line(8,-13,17,-33,ink,3);line(9,-13,18,-33,'#ffb954');
    oval(17,-33,5,4,ink);oval(17,-33,4,3,'#94a8ab')
  }
}
function mulchBed(){
  if(!mom.trip||mom.trip.phase==='pickup'){
    const [x,y]=iso(...park);
    drawWagon(x-36,y-6,0)
  }
  const [x,y]=iso(301,-36);
  oval(x,y,17,6,'#754022');
  for(let i=0;i<28;i++)dot(x+sin(i*8)*14,y+cos(i*5)*4,i%2?'#9f552d':'#d08540',3,2)
}
