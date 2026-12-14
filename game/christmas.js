// A separate save and route keep Christmas independent of deliveries and guests.
const winterKey='homestead.christmas.v1';
const winterPanel=$('winterPanel');
const pinecone={u:fire[0]+17,v:fire[1]+58};
const pickupRadius=12;
let waitForConeExit=false;
const snowballs=[
  {name:'Tree Swing',u:387,v:285,r:11,near:[342,274]},
  {name:'Greenhouse',u:-225,v:289,r:9,near:[-206,224]},
  {name:'Creek',u:535,v:48,r:7,near:[530,0]}
];
const snowman={name:'Snowman',u:67,v:-69};
const winter={unlocked:false,found:new Set(),built:false,building:null,greeting:0,notice:0};
const snowing=()=>sky.weather==='snow';
const readyToBuild=()=>winter.found.size===snowballs.length;
function saveWinter(){
  try{
    localStorage.setItem(winterKey,JSON.stringify({
      weather:sky.weather,found:[...winter.found],built:winter.built
    }))
  }catch{}
}
function loadWinter(){
  try{
    const saved=JSON.parse(localStorage.getItem(winterKey));
    if(saved&&Array.isArray(saved.found)){
      winter.unlocked=true;
      winter.found=new Set(snowballs.filter(b=>saved.found.includes(b.name)).map(b=>b.name));
      winter.built=readyToBuild()&&saved.built===true;
      if(['snow','rain','auto','clear'].includes(saved.weather))sky.weather=saved.weather
    }
  }catch{}
  paintWinterIcons();
  winterHud()
}
function winterHud(){
  const n=winter.found.size;
  $('winterTask').hidden=!snowing();
  $('winterCount').textContent=winter.built?'Visit':readyToBuild()?'Build':n+' / 3';
  $('winterTask').setAttribute('aria-label','Christmas snowman, '+n+' of 3 snowballs found');
  $('snowWeather').disabled=!winter.unlocked;
  $('weatherTip').textContent=!winter.unlocked?'Choose Fire Area on the map. Find the glowing pinecone beside the fire ring to unlock snow.':
    snowing()?'Tap the snowman to see your Christmas quest. Change weather to pause it.':
    'Choose Snow to return to Christmas. Auto brings a short afternoon shower.'
}
function changeWeather(weather){
  if(weather==='snow'&&!winter.unlocked)return;
  sky.weather=weather;
  if(snowing()){
    sky.rain=sky.wet=sky.rainbow=0;
    sky.shower=false
  }else{
    winter.greeting=winter.notice=0;
    winter.building=null;
    if(target===snowman){target=null;route=[]}
  }
  if(winter.unlocked)saveWinter();
  advanceSky(0);
  winterHud();
  winterBanners()
}
function chime(notes){
  if(enabled)notes.forEach((hz,i)=>note(hz,hz,.52,.065,i*.13))
}
function winterMessage(text){
  $('winterNotice').textContent=text;
  winter.notice=time+3.5
}
function winterBanners(){
  const remaining=winter.greeting-time;
  const greeting=$('christmasGreeting');
  if(greeting.hidden!==(remaining<=0))greeting.hidden=remaining<=0;
  if(!greeting.hidden)greeting.style.opacity=min(1,remaining*2);
  const hide=remaining>0||winter.notice<=time;
  if($('winterNotice').hidden!==hide)$('winterNotice').hidden=hide
}
function winterItems(){
  if(!winter.unlocked)return [pinecone];
  return snowing()?snowballs.filter(b=>!winter.found.has(b.name)):[]
}
function collectWinter(){
  if(watching||target||swing.since!==null)return;
  // A reset can put the pinecone right under Bele. Wait for a new approach or tap.
  if(waitForConeExit){
    if(dist(bele,pinecone)<=pickupRadius)return;
    waitForConeExit=false
  }
  for(const item of winterItems()){
    // Don't start a season or solve a clue while auto-walking somewhere else.
    if(route.length&&dist(route.at(-1),item)>pickupRadius)continue;
    if(dist(bele,item)>pickupRadius||!straight(bele,item,1))continue;
    if(item===pinecone){
      winter.unlocked=true;
      changeWeather('snow');
      winter.greeting=time+3;
      winterMessage('Find 3 snowballs. Tap the snowman for clues!');
      winter.notice+=3;
      chime([523,659,784,1047,1319])
    }else{
      winter.found.add(item.name);
      winterMessage(readyToBuild()?'All three! Tap Build to make your snowman.':
        'Snowball found!  '+winter.found.size+' of 3');
      chime([784,1047]);
      saveWinter();
      winterHud()
    }
    break
  }
}
function winterHit(x,y){
  for(const item of winterItems()){
    const [px,py]=iso(item.u,item.v);
    if(hypot(x-px,y-py+14)<19){
      if(item===pinecone)waitForConeExit=false;
      return item
    }
  }
  if(snowing()&&readyToBuild()){
    const [px,py]=iso(snowman.u,snowman.v);
    if(abs(x-px)<20&&y>py-(winter.built?62:31)&&y<py+6)return snowman
  }
}
function visitSnowman(){
  winterPanel.close();
  winter.notice=0;
  walkTo(72,2,snowman)
}
function arriveAtSnowman(){
  if(!snowing()||!readyToBuild()||dist(bele,snowman)>90)return;
  if(winter.built){talkTo(snowman);return}
  stopForDialogue();
  winter.building=time;
  $('scene').parentElement.inert=true;
  chime([523,659,784])
}
function finishSnowman(){
  winter.building=null;
  $('scene').parentElement.inert=false;
  winter.built=true;
  saveWinter();
  winterHud();
  chime([784,988,1175,1568]);
  talkTo(snowman)
}
$('winterTask').onclick=()=>{
  if(watching)stopWatching();
  keys.clear();release();
  winter.notice=0;
  $('winterInstructions').textContent=winter.built?'Your snowman is waiting beside the front porch.':
    readyToBuild()?'All three snowballs are ready! Head back to the house to stack them.':
    'Choose a spot to walk there. Look for the sparkling snowball and tap it to pick it up.';
  $('snowList').replaceChildren();
  if(!readyToBuild())for(const b of snowballs){
    const button=document.createElement('button'),status=document.createElement('small');
    button.disabled=winter.found.has(b.name);
    status.textContent=button.disabled?'✓ Found':'Walk here';
    const icon=paint(canvas(30,28),15,14,()=>{dot(-15,-14,'#a0c8db',30,28);snowOrb(0,0,b.r)});
    button.append(icon,b.name,status);
    button.onclick=()=>{winterPanel.close();walkTo(...b.near)};
    $('snowList').append(button)
  }
  $('buildSnowman').hidden=!readyToBuild();
  $('buildSnowman').textContent=winter.built?'Visit the snowman':'Build by the house';
  $('replayWinter').hidden=!winter.built;
  paintWinterScene();
  winterPanel.showModal()
};
$('winterClose').onclick=()=>winterPanel.close();
$('buildSnowman').onclick=visitSnowman;
function resetWinter(){
  winter.found.clear();
  winter.unlocked=winter.built=false;
  waitForConeExit=dist(bele,pinecone)<=pickupRadius;
  try{localStorage.removeItem(winterKey)}catch{}
  changeWeather('auto')
}
$('replayWinter').onclick=()=>{
  winterPanel.close();
  resetWinter();
  const [,u,v]=places.find(([name])=>name==='Fire Area');
  walkTo(u,v)
};
