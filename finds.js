// A dog can make a short detour without taking over Bele's route or the other dog.
let nextSearch = 7, nextDog = 0, delivery = null;

function chooseFind(dog, spot) {
  const creek = abs(spot.u - creekCenter(spot.v)) < 140;
  const garden = spot.u > 110 && spot.u < 450 && abs(spot.v) < 160;
  const favorites = dog === dogs[0] ? ['daisy', 'leaf', 'feather'] : ['stick', 'pinecone', 'leaf'];
  if (creek) favorites.push('pebble', 'pebble', 'feather');
  if (garden) favorites.push('daisy', 'daisy');
  if (!dog.lastFind && !creek) return favorites[0];
  return pick(favorites.filter(item => item !== dog.lastFind));
}

function startSearch() {
  if (time < nextSearch || idle < 2 || target || route.length || dogs.some(a => a.search)) return;
  const dog = dogs[nextDog];
  if (time < dog.heart || dist(dog,bele) > 56 || !straight(dog,bele,2)) return;
  // Prefer visible clearings, keeping both the outbound run and the return unobstructed.
  for (let i=0; i<36; i++) {
    const angle = rand()*Math.PI*2, radius = 68 + rand()*30;
    const spot = {u:bele.u+cos(angle)*radius, v:bele.v+sin(angle)*radius};
    const dx = abs(spot.u-spot.v-bele.u+bele.v);
    if (dx>W*.43 || dist(spot,dog)<53 || !clearAt(spot.u,spot.v,9)) continue;
    if (abs(spot.u-creekCenter(spot.v))<creekWidth(spot.v)+8 || dist(spot,pool)<17) continue;
    if (!straight(dog,spot,2) || !straight(spot,bele,2)) continue;
    dog.search = {phase:'out', spot, item:chooseFind(dog,spot), trail:[{u:bele.u,v:bele.v}]};
    dog.butterfly = 0;
    nextDog = 1-nextDog;
    return;
  }
  nextSearch = time+2;
}

function offeringSpot(dog) {
  // Deliver from the side so neither the dog nor the gift covers Bele.
  const other=dogs.find(a=>a!==dog);
  const side=other.u-other.v>bele.u-bele.v ? -1 : 1;
  for (const s of [side,-side]) {
    const spot={u:bele.u+5+s*13,v:bele.v+5-s*13};
    if (straight(dog,spot,2)&&straight(spot,bele,2)) return spot;
  }
  return null;
}

function deliver(dog, item) {
  dog.search = null;
  dog.lastFind = item;
  dog.next = time+4;
  dog.heart = time+1.4;
  faceToward(dog,bele);
  nextSearch = time+19+rand()*17;
  const [x,y] = iso(bele.u,bele.v);
  const [mouthX,mouthY] = iso(dog.u,dog.v);
  delivery = {item, name:dog.name, at:time, x, y, mouthX:mouthX+10*dog.facing, mouthY:mouthY-11};
  $('findNotice').textContent = dog.name+' brought a '+item+'!';
  if (enabled) { note(660,660,.26,.048); note(990,990,.36,.046,.13) }
}

function searchStep(dog,dt) {
  const trip = dog.search;
  if (!trip) return false;
  // Remember the turns Bele takes while away, even after her usual short trail expires.
  const trail = trip.trail;
  if (dist(trail.at(-1),bele) > 2) trail.push({u:bele.u,v:bele.v});
  if (dog===target || time<dog.heart-.65) return true;
  if (trip.phase==='out') {
    move(dog,trip.spot.u-dog.u,trip.spot.v-dog.v,dt*43,2);
    if (dist(dog,trip.spot)<1) {
      trip.phase='sniff';
      trip.pickup=time+1.25;
    }
  } else if (trip.phase==='sniff') {
    if (time>=trip.pickup) trip.phase='home';
  } else {
    const direct=straight(dog,bele,2);
    const side=direct && idle>.1 && dist(dog,bele)<52 ? offeringSpot(dog) : null;
    if (side && dist(dog,side)>1) {
      move(dog,side.u-dog.u,side.v-dog.v,dt*59,2);
      return true;
    }
    if (direct && dist(dog,bele)<22) {
      deliver(dog,trip.item);
      return true;
    }
    // Cut across open ground, but follow Bele through gates and over the bridge.
    if (direct) trail.splice(0,trail.length,{u:bele.u,v:bele.v});
    else {
      while (trail.length>1 && straight(dog,trail[1],2)) trail.shift();
    }
    const goal=trail[0], speed=dist(dog,bele)>90 || idle<.2 ? 162 : 60;
    move(dog,goal.u-dog.u,goal.v-dog.v,dt*speed,2);
  }
  return true;
}

function drawFind(item,x,y) {
  g.save();g.translate(R(x),R(y));
  switch(item) {
    case 'stick':
      line(-8,-4,7,2,ink,3);line(-7,-3,7,3,'#e19d52');
      line(4,2,8,-2,ink,2);line(5,2,8,-1,'#db9341');
      break;
    case 'daisy':
      line(-5,4,3,-2,'#245333',2);dot(-3,0,'#79bb33',3,2);
      flower(3,-2,'#fffce9',2);dot(2,-3,'#ffac14',3,3);
      break;
    case 'feather':
      line(-4,1,3,-5,'#354260',4);line(-4,2,3,-4,'#a8e0f6',2);
      line(-6,5,4,-3,'#fff9de');dot(0,-1,'#5784b8',2,2);
      break;
    case 'leaf':
      poly('#86362a',[-6,2],[-4,-5],[0,-3],[5,-6],[5,1],[-2,5]);
      oval(0,0,4,3,'#f4782e');line(-6,5,3,-3,'#ffd35f');
      break;
    case 'pinecone':
      oval(0,0,4,6,ink);oval(0,0,3,5,'#a55a35');
      for(let i=0;i<4;i++)for(let j=-1;j<=1;j+=2)dot(j*2+i%2-1,i*3-5,'#f2bc66',2,2);
      break;
    case 'pebble':
      oval(0,0,6,4,'#34465c');oval(0,-1,5,3,'#8eaaca');
      dot(-3,-3,'#f9ffff',5,2);dot(2,-1,'#c3e6ec',2);
      break;
  }
  g.restore()
}

function drawFinds() {
  for(const dog of dogs) {
    if (dog.search?.phase!=='sniff') continue;
    const x=dog.x+dog.facing*15;
    drawFind(dog.search.item,x,dog.y-1);
    const y=dog.y-28+R(2*sin(time*8));
    dot(x-3,y,'#ffea66',7,2);dot(x,y-3,'#fff7b8',2,8);
  }
  if (!delivery) return;
  const elapsed=time-delivery.at;
  if (elapsed>7) { delivery=null;return }
  g.save();g.globalAlpha=clamp(7-elapsed,0,1);
  const x=delivery.x, y=delivery.y+11;
  oval(x,y+1,8,2,'#43243b65');
  const f=clamp(elapsed*3.5,0,1);
  drawFind(delivery.item,delivery.mouthX*(1-f)+x*f,delivery.mouthY*(1-f)+(y-2)*f*f);
  g.restore()
}
function drawFindNotice() {
  if (!delivery || time-delivery.at>3.5) return;
  const label=$('findNotice').textContent;
  g.font='bold 11px Georgia';g.textAlign='left';
  const w=R(g.measureText(label).width)+36,x=R((W-w)/2),y=max(44,R(H*.57)-89);
  g.save();g.globalAlpha=clamp((3.5-time+delivery.at)*3,0,1);
  dot(x,y+2,ink,w,22);dot(x+2,y,ink,w-4,26);
  dot(x+2,y+2,'#ffedb5',w-4,21);dot(x+3,y+3,'#fff8d1',w-6,2);
  drawFind(delivery.item,x+14,y+13);
  g.fillStyle=ink;g.fillText(label,x+27,y+16);
  g.restore()
}
