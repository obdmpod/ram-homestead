// Open grass between the deck, goat fence and the trees. Each dash ends
// in a play bow and a shorter leap toward the next stretch of the yard.
const playSpots=[[-211,-101],[-219,28],[-304,24],[-304,-99]];
function bogieMode(play,mode){
  play.mode=mode;
  play.elapsed=0;
  play.lift=0
}
function dashToNextSpot(p){
  const [u,v]=playSpots[p.spot];
  p.goal={u:u+jitter(5),v:v+jitter(5)};
  p.spot=(p.spot+1)%playSpots.length;
  bogieMode(p,'dash')
}
function bogieRoutine(a,dt){
  if(!a.play){
    if(!snowing())return;
    a.play={mode:'rise',elapsed:0,lift:0,spot:0,tracks:[],step:0,round:0}
  }
  const p=a.play;
  if(!snowing()&&p.mode!=='home'){
    bogieMode(p,'home');
    p.tracks=[];
    if(watching===a)stopWatching()
  }else if(snowing()&&p.mode==='home')bogieMode(p,'rise');

  // Hold still when Bele taps him, even from the far side of the map.
  if(target===a||time<a.heart||time<a.waitUntil){
    if(p.mode!=='home')bogieMode(p,'pause');
    return
  }
  p.elapsed+=dt;
  const t=p.elapsed;
  if(p.mode==='home'){
    const [u,v]=a.home;
    move(a,u-a.u,v-a.v,dt*65,3);
    if(hypot(u-a.u,v-a.v)<.1){a.u=u;a.v=v;a.play=null;a.facing=1}
    return
  }
  if(p.mode==='rise'||p.mode==='pause'){
    if(t<(p.mode==='rise' ? .42 : .55))return;
    // Alternate quick pounces with longer sprints around the yard.
    p.extraRuns=p.round%3;
    dashToNextSpot(p)
  }else if(p.mode==='bow'){
    if(t>=.55)bogieMode(p,'leap')
  }else if(p.mode==='dig'){
    if(t>=.68)bogieMode(p,'shake')
  }else if(p.mode==='shake'){
    if(t>=.48){p.round++;bogieMode(p,'pause')}
  }else{
    const jump=p.mode==='leap';
    const d=dist(a,p.goal);
    move(a,p.goal.u-a.u,p.goal.v-a.v,dt*(jump?87:95),3);
    if(jump){
      const f=min(1,t/.55);
      p.lift=R(15*4*f*(1-f));
      if(f===1)bogieMode(p,'dig')
    }else{
      p.lift=R(3*max(0,a.walk));
      p.step+=d-dist(a,p.goal);
      if(p.step>12){
        const [x,y]=iso(a.u,a.v);
        p.tracks.push({x,y,at:time,dir:a.facing});
        if(p.tracks.length>18)p.tracks.shift();
        p.step=0
      }
      if(dist(a,p.goal)<.5){
        if(p.extraRuns>0){p.extraRuns--;dashToNextSpot(p);return}
        const [u,v]=playSpots[p.spot];
        p.goal={u,v};
        faceToward(a,p.goal);
        bogieMode(p,'bow')
      }
    }
  }
}

function drawBogieTrail(){
  // His stuffed raccoon waits at the nap spot while he plays.
  if(requestFor(bogie).state==='done'){
    const [x,y]=iso(...bogie.home);
    g.save();g.translate(x-20,y-2);g.scale(.8,.8);requestItem('raccoon');g.restore()
  }
  for(const {x,y,at,dir} of bogie.play.tracks){
    const age=time-at;
    if(age>=3)continue;
    g.save();g.globalAlpha=min(.85,3-age);
    for(const side of [-1,1]){
      const u=x+side*3,v=y+side*2;
      dot(u,v,'#6686ae',3,2);dot(u+dir*2,v-2,'#7195be',2);dot(u,v+2,'#ffffff',3)
    }
    if(age<.26){
      for(let i=0;i<4;i++)dot(x-dir*(6+i*age*19),y-100*age*(.32-age)*(i+1),'#fff',2,2)
    }
    g.restore()
  }
}

function playingHusky(t,blink,p,walk){
  const {outline,gold,sunlit,ruff,shade}=husky;
  const {mode,elapsed}=p;
  const digging=mode==='dig',leaping=mode==='leap';
  const stand=mode==='rise'?smooth(elapsed/.42):1;
  const bow=digging?1:mode==='bow'?smooth(elapsed/.23):0;
  const shake=mode==='shake'?R(3*sin(elapsed*39)):0;
  const back=-8-R(4*stand),chest=back+R(5*bow);
  const wag=R(3*sin(t*16));
  // Curled, cream-tipped plume and four independently reaching paws.
  oval(-15,back-5+wag,6,5,outline);oval(-15,back-5+wag,5,4,ruff);
  oval(-14,back-4+wag,4,3,sunlit);dot(-14,back-7+wag,ruff,4,2);
  for(const front of [-1,1])for(const side of [-1,1]){
    const x=front*7+side*2;
    const stretch=leaping?5:walk*4+side*abs(walk)*2;
    const foot=x+R(front*stretch+(front===1?bow*6:0));
    const y=side-3-R(abs(walk+side*.3)*2);
    const top=front===1?chest:back;
    line(x-2,top,foot-2,y,outline,5);
    line(x-1,top,foot-1,y,side<0?shade:gold,3);
    dot(foot-1,y,ruff,4,3)
  }
  oval(-3,back,11,7,outline);oval(-3,back,10,6,gold);
  oval(-3,back-3,9,3,sunlit);oval(-3,back+3,8,2,shade);
  oval(6,chest,7,7,outline);oval(6,chest,6,6,ruff);
  const nose=digging?R(2*sin(elapsed*22)):0;
  huskyHead(10+shake,chest-5+R(bow*4)+nose,blink||digging,true,!digging);
  if(digging||mode==='shake'){
    // Both the landing and the nose-first digs throw fresh powder in an arc.
    const shakeOff=mode==='shake';
    for(let i=0;i<14;i++){
      const f=(elapsed-i%4*.035)/(shakeOff ? .34 : .42);
      if(f<0||f>1)continue;
      const x=(shakeOff?6:16)+(i%2?1:-1)*f*(8+i*1.7);
      const y=-(shakeOff?16:2)*(1-f)-4*f*(1-f)*(5+i%5*3);
      dot(x-1,y,'#93bfdf',3,3);dot(x,y-1,'#fff',3,3)
    }
    if(digging){oval(17,-2,8,3,'#b0d2ec');oval(17,-3,7,3,'#fff')}
  }
}
