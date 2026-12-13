// Each stop along the path sows a pair of plants. Growth uses active play
// time and continues while Bele explores, independently of the lighting clock.
const sowingRows=greensBeds.flatMap(bed=>Array.from({length:6},(_,i)=>({
  bed,v:bed.v+7+i*12,planted:null,stage:-1
})));
const growthTimes=[0,2,7,16];
const needsPlanting=()=>seedPacket.state==='done'&&sowingRows.some(row=>row.planted===null);
const gardenAges=()=>sowingRows.map(row=>row.planted===null?null:min(growthTimes.at(-1),time-row.planted));
function loadGarden(ages){
  for(const [i,row] of sowingRows.entries()){
    const age=ages?.[i];
    row.planted=seedPacket.state==='done'&&Number.isFinite(age)?time-clamp(age,0,growthTimes.at(-1)):null;
    row.stage=-1
  }
  for(const bed of greensBeds)paintGreens(bed);
  growGreens()
}
function growGreens(){
  let changed=false;
  for(const row of sowingRows){
    if(row.planted===null||row.stage===growthTimes.length-1)continue;
    if(time-row.planted<growthTimes[row.stage+1])continue;
    while(row.stage+1<growthTimes.length&&time-row.planted>=growthTimes[row.stage+1])row.stage++;
    paintGreens(row.bed);changed=true
  }
  if(changed)saveProgress()
}
window.addEventListener('pagehide',()=>{
  if(sowingRows.some(row=>row.stage>=0&&row.stage<growthTimes.length-1))saveProgress()
});

function plantGreens(a,dt){
  // Finish an active wagon run first. Both the drop-off and Mom's idle
  // positions connect directly to the aisle beside the vegetable beds.
  if(a.trip||!needsPlanting())return false;
  if(!a.planting){
    a.goal=null;
    const row=sowingRows.find(row=>row.planted===null);
    a.planting={row,bed:row.bed,elapsed:0}
  }
  const p=a.planting;
  const du=p.bed.u+33-a.u,dv=p.row.v-a.v;
  if(hypot(du,dv)>.1){move(a,du,dv,dt*36,3);return true}
  a.back=false;a.facing=-1;
  p.elapsed+=dt;
  if(p.elapsed>=.92){
    p.row.planted=time;
    a.planting=null;
    growGreens();
    if(!needsPlanting()){
      a.next=time+2;
      if(watching===mom&&watchTopic===seedPacket)stopWatching()
    }
  }
  return true
}
function drawSowing(a){
  const t=a.planting.elapsed;
  g.save();g.translate(a.x,a.y);
  g.translate(-10-R(3*sin(t*3.4)),-14-R(4*sin(t*3.4)));
  g.scale(.6,.6);requestItem('seeds');g.restore();
  if(!t)return;
  for(let i=0;i<4;i++){
    const f=(t-.08-i*.09)/.55;
    if(f<0||f>1)continue;
    const x=a.x-12-f*(i%2?15:3),y=a.y-16-6*sin(f*Math.PI)-f*(i%2?4:-2);
    dot(x,y,'#71432e',3,3);dot(x,y,'#ffe597',2,2)
  }
}

// Redraw the cached bed only at a growth transition. The map uses this same
// sprite and the raised bed retains its original depth and collision bounds.
function paintGreens(bed){
  const c=bed.sprite;
  paint(c,c.width/2,c.height-60,()=>{
    g.clearRect(-c.width/2,60-c.height,c.width,c.height);
    block(0,0,25,76,6,'#713922','#b56639','#83472b');
    rail('#ffd181',2,[0,0,6],[25,0,6],[25,76,6],[0,76,6],[0,0,6]);
    for(const row of sowingRows){
      if(row.bed!==bed)continue;
      for(const u of [6,18]){
        const [x,y]=iso(u,row.v-bed.v,6);
        oval(x,y,6,3,'#8e4928');oval(x,y,4,2,'#512e23');
        dot(x-4,y+2,'#bc703e',4);
        if(row.stage===0){dot(x-1,y-1,'#f9cb72',2,2);dot(x+2,y,'#d5914a')}
        if(row.stage>0)drawGreens(x,y,row.stage,bed.name==='Kale')
      }
    }
  })
}
function drawGreens(x,y,stage,kale){
  if(stage===1){
    dot(x,y-4,'#254731',2,5);
    oval(x-2,y-4,2,1,'#89bd38');oval(x+2,y-5,2,1,'#b2d943');
    dot(x-3,y-5,'#e5f884',2);return
  }
  const [dark,mid,light,vein]=kale?
    ['#163e38','#237055','#49a071','#a7d88c']:
    ['#274b25','#448324','#86bf31','#d2e960'];
  const young=stage===2;
  for(const d of [-1,1,0]){
    const cx=x+d*(young?3:5),cy=y-(young?4:kale?7:5)-(d===0?3:0)+R(sin(x*2+y+d));
    const w=young?2:4,h=young?3:kale?5:4;
    oval(cx,cy,w,h,dark);oval(cx,cy-1,w-1,h-1,mid);
    if(kale){
      for(const side of [-1,1])for(const dy of [-2,1]){
        oval(cx+side*(w-1),cy+dy,2,2,dark);
        oval(cx+side*(w-1),cy+dy-1,1,1,light)
      }
    }
    oval(cx+1,cy-h+2,w-1,2,light);
    line(x,y-1,cx,cy-1,vein);
    dot(cx,cy-h,vein,2)
    if(kale&&!young){
      for(const k of [-1,1]){
        oval(cx+k*2,cy-3,2,2,light);dot(cx+k*2,cy-5,vein,2);
        line(cx,cy+1,cx+3*k,cy-2,light);
        dot(cx+3*k,cy,mid,2,2)
      }
    }
  }
}
