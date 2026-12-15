// Character routines own their destinations, but share the same collision checks as Bele.
const pool={u:118,v:-72}, perch={u:-306,v:-260};
let idle=0;
function pointNear(a,r){return {u:a.u+jitter(r),v:a.v+jitter(r)}}
function aim(a,goal,speed=14){
  if(!straight(a,goal,3))return false;
  a.goal=goal;a.speed=speed;return true
}
function advanceGoal(a,dt){
  if(!a.goal)return;
  const {u,v}=a.goal;
  move(a,u-a.u,v-a.v,a.speed*dt,3);
  if(dist(a,a.goal)<.6)a.goal=null
}
function faceToward(a,b){
  a.facing=(b.u-b.v>a.u-a.v)?1:-1
}
function react(a){
  if(a===dogs[0]&&!a.search)a.butterfly=time+3;
  if(a.hen!=null)a.dust=0;
  animalVoice(a)
}
function companionIdle(a,i,dt){
  if(idle<.8||dist(a,bele)>57||a===target)return false;
  if(i===0){
    if(time>a.next&&sky.night<.45&&sky.rain<.5){
      a.next=time+9+rand()*7;a.butterfly=time+4
    }
    if(time<a.butterfly&&sky.night<.45&&sky.rain<.5){
      const butterfly=flutterPoint();
      faceToward(a,butterfly);
      if(dist(a,butterfly)>9&&straight(a,butterfly,2))
        move(a,butterfly.u-a.u,butterfly.v-a.v,dt*32,2);
      return true
    }
  }else{
    // Mia usually waits beside Bele.
    const side={u:bele.u+20,v:bele.v-12};
    if(straight(a,side,2)&&dist(a,side)>1)
      move(a,side.u-a.u,side.v-a.v,dt*33,2);
    else faceToward(a,bele);
    return true
  }
  return false
}
function flutterPoint(){
  return {u:bele.u-14+14*sin(time*1.7),v:bele.v+18+12*cos(time*2)}
}
function henGoal(a){
  let d=dist(bele,a);
  if(d<32&&idle<.2&&time>(a.fled||0)){
    const k=32/max(1,d);
    const away={u:clamp(a.u+(a.u-bele.u)*k,-25,68),v:clamp(a.v+(a.v-bele.v)*k,-312,-213)};
    if(aim(a,away,57)){
      a.dust=time+.65;a.fled=time+3;a.next=time+1.4;
      if(!a.hen||a.hen===4)animalVoice(a);
      return
    }
  }
  if(a.goal||time<a.next)return;
  if(sky.night>.65||sky.rain>.55){
    aim(a,{u:44+(a.hen%2)*20,v:-313+a.hen*15},21)
  }else aim(a,pointNear({u:a.home[0],v:a.home[1]},a.range+7),13);
  a.next=time+2+rand()*4
}
function chooseGoal(a){
  const home={u:a.home[0],v:a.home[1]};
  let dest=pointNear(home,a.range),speed=13;
  a.next=time+3+rand()*4;
  switch(a.name){
    case 'Mom':
      dest={u:271,v:pick([-83,-55,-28,37,67])};speed=12;
      break;
    case 'Mr. Mustache':
      if(dist(a,bele)<60&&bele.u<72){
        dest={u:bele.u-6,v:bele.v+10};speed=21;a.rub=time+3
      }else dest=pick([home,{u:14,v:2},{u:36,v:-51}]);
      break;
    case 'Brute':
      dest=dist(a,perch)>12?perch:{u:-282,v:-219};speed=22;
      break;
    case 'Little Foot':
      if(bele.u<-197&&bele.u>-423&&bele.v<-159&&bele.v>-403&&dist(a,bele)<115){
        const d=dist(a,bele);
        if(d<31){faceToward(a,bele);a.next=time+.6;return}
        dest={u:bele.u+(a.u-bele.u)*24/d,v:bele.v+(a.v-bele.v)*24/d};
        a.next=time+.75;speed=31
      }
      break;
    case 'Nibbles':
      if(a.u<-221)dest={u:-208,v:-313};
      break;
  }
  aim(a,dest,speed)
}
function tend(a,dt){
  a.walk=0;
  if(a===crusty)return tendCrusty(dt);
  if(a===bogie)return bogieRoutine(a,dt);
  if(a===target||time<a.heart||time<a.waitUntil)return;
  if(a.name==='Oli')return oliRoutine(a,dt);
  if(a===mom&&(plantGreens(a,dt)||mulchRoutine(a,dt)))return;
  if(a.hen!=null)henGoal(a);
  else if(!a.goal&&time>=a.next)chooseGoal(a);
  advanceGoal(a,dt);
  if(!a.goal&&a.name==='Nibbles'&&a.u>-221)a.facing=1;
  if(!a.goal&&a.name==='Mr. Mustache'&&time<a.rub)faceToward(a,bele)
}
function pose(a){
  if(a===crusty)return a.hop;
  if(a===bogie&&a.play)return a.play.lift;
  if(a.name==='Brute')return R(11*smooth(1-dist(a,perch)/13));
  if(a.name==='Oli'&&a.trip?.phase==='jump')return a.lift;
  if(a.name==='Oli'&&a.trip?.phase==='wash')return R(5*abs(sin(time*5)));
  if(a.name==='Hana'&&time<a.butterfly&&idle>.8&&sky.night<.45&&sky.rain<.5)return R(5*max(0,sin(time*6)));
  if(a.name==='Mr. Mustache'&&time<a.rub&&!a.goal)return R(2*sin(time*5));
  return 0
}
function specialDetails(a){
  if(a.search?.phase==='home')drawFind(a.search.item,10,-11-R(abs(a.walk)));
  if(a.name==='Oli')oliDetails(a);
  if(a.hen!=null&&time<a.dust){
    for(let j=0;j<4;j++)dot(-8-((time*34+j*5)%13),-2-j,'#ffde97',3,2)
  }
}
