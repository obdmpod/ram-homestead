// Crusty's trip is independent of the eight deliveries and the Christmas save.
const crustyKey='homestead.crusty.v1';
const mulchPlayground={u:40,v:378}, goatHome={u:-237,v:-264};
const goatPen=places.find(([name])=>name==='Goat Pen');
const goatTrail=[];
let trailLength=0;

function setCrustyStage(stage){
  crusty.stage=stage;
  crusty.goal=null;
  crusty.hop=0;
  crusty.walk=0;
  goatTrail.length=0;
  trailLength=0;
  $('leadGoat').hidden=stage!=='following';
}
function placeCrusty(stage){
  setCrustyStage(stage);
  // On reload Bele starts at the house. Resume an accepted walk beside her.
  const point=stage==='home'?goatHome:stage==='following'?{u:95,v:-14}:mulchPlayground;
  Object.assign(crusty,point,{next:time+.6,heart:0,waitUntil:0});
}
function loadCrusty(){
  let saved;
  try{saved=localStorage.getItem(crustyKey)}catch{}
  placeCrusty(['following','home'].includes(saved)?saved:'playing');
  paint($('goatIcon'),21,39,()=>animal('Crusty',0,0,false))
}
function resetCrusty(){
  placeCrusty('playing');
  try{localStorage.removeItem(crustyKey)}catch{}
}
function saveCrusty(stage){
  setCrustyStage(stage);
  try{localStorage.setItem(crustyKey,stage)}catch{}
}
function crustyChat(){
  const home=crusty.stage==='home',following=crusty.stage==='following';
  $('speech').textContent=home?'Thank you, Bele! I’m so happy to be back with my friends!':
    following?'I’m right behind you, Bele! Let’s go to the goat pen.':
    'Bele, will you lead me back to my goat pen?';
  $('primary').textContent=home?'Close':following?'Go to the pen':'Follow me!';
  $('secondary').hidden=home;
  $('secondary').textContent=following?'Keep walking':'Maybe later'
}
function walkToPen(){
  walkTo(goatPen[1],goatPen[2])
}
function leadCrusty(){
  talk.close();
  if(crusty.stage==='playing'){
    saveCrusty('following');
    animalVoice(crusty)
  }else if(crusty.stage==='following')walkToPen()
}
$('leadGoat').onclick=walkToPen;

function inGoatPen(a){
  return a.u>-437&&a.u<-190&&a.v>-420&&a.v<-147
}
function followBele(dt){
  // Replay Bele's steps around corners, through gates and over the bridge.
  const last=goatTrail.at(-1)||crusty,step=dist(last,bele);
  if(step>=2){
    goatTrail.push({u:bele.u,v:bele.v});
    trailLength+=step
  }
  const inside=inGoatPen(bele);
  const gap=inside&&!inGoatPen(crusty)?0:27;
  let budget=min(118*dt,trailLength-gap);
  while(goatTrail.length&&budget>.001){
    const p=goatTrail[0],remaining=dist(crusty,p),stride=min(budget,remaining);
    move(crusty,p.u-crusty.u,p.v-crusty.v,stride,1);
    budget-=stride;trailLength-=stride;
    if(remaining<=stride)goatTrail.shift()
  }
  if(inside&&inGoatPen(crusty)&&dist(bele,crusty)<38&&!route.length&&!target&&!watching){
    saveCrusty('home');
    crusty.heart=time+2;
    animalVoice(crusty);
    talkTo(crusty)
  }
}
function tendCrusty(dt){
  crusty.hop=0;
  if(crusty===target)return;
  if(crusty.stage==='following')return followBele(dt);
  if(time<crusty.heart||time<crusty.waitUntil)return;
  const play=crusty.stage==='playing';
  if(!crusty.goal&&time>=crusty.next){
    const dest=play?pointNear(mulchPlayground,18):pointNear(goatHome,21);
    if(aim(crusty,dest,play?38:14))crusty.leapStart=time;
    crusty.next=time+(play?1.1:3)+rand()*(play?1:4)
  }
  if(play&&crusty.goal){
    const t=((time-crusty.leapStart)%.4)/.4;
    crusty.hop=R(36*t*(1-t)*min(1,dist(crusty,crusty.goal)/7))
  }
  advanceGoal(crusty,dt)
}

function crustyLabel(){
  if(crusty.stage!=='playing'||dist(bele,crusty)>=135||abs(crusty.x+ox-W/2)>W/2-10)return null;
  // Keep the tag on the far side of the goat, clear of Bele and the dogs.
  const offset=crusty.y>=bele.y?18:-48-pose(crusty);
  return {x:clamp(crusty.x+ox,28,W-28),y:crusty.y+oy+offset}
}
