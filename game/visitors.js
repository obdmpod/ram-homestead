// Static portraits shared by the welcome postcard, stops, map and dialogue.
// Each quotation keeps the publication and link for the exact excerpt.
const goalcast={label:'Attributed by Goalcast',url:'https://www.goalcast.com/bts-quotes/'};
const unga2018={label:'UNICEF · 2018',url:'https://www.unicef.org/press-releases/we-have-learned-love-ourselves-so-now-i-urge-you-speak-yourself'};
const unga2020={label:'UNICEF · 2020',url:'https://www.unicef.org/lac/en/BTS-LoveMyself'};
const weverse={label:'Weverse Magazine',url:'https://magazine.weverse.io/article/view/435?artist=&category=1&lang=en&query='};
function visitor(name,photoX,photoY,color,coat,quote,source){
  const sprite=paint(canvas(32,52),16,46,()=>guestPortrait(name,colors[color],coat));
  return {visitor:true,name,photoX,photoY,sprite,base:6,quote,source}
}
const visitors=[
  visitor('RM',61,91,'Honey','#5d897b','Find your name, find your voice by speaking yourself.',unga2018),
  visitor('Jin',95,88,'Brunette','#e9beca','Your presence can give happiness.',goalcast),
  visitor('SUGA',129,89,'Black','#778198','There’s still so much I want to do.',weverse),
  visitor('j-hope',163,91,'Copper','#f1ab47','You are the leader of your own life.',goalcast),
  visitor('Jimin',78,117,'Honey','#92bacc','And then, my friends took my hand.',unga2020),
  visitor('V',112,120,'Auburn','#b59d79',"Don't be trapped in someone else's dream.",goalcast),
  visitor('Jung Kook',146,117,'Black','#7161a5','Our songs became the stories we wanted to tell each other.',unga2020)
];
const visitorStops=[
  ['Front Garden',335,10],['Main House',42,-19],['Fire Area',-559,636],
  ['Chicken Coop',50,-211],['Creek',568,2],['Greenhouse',-210,268],['Goat Pen',-310,-212]
];
let nextVisitChange=Infinity,visitorHintUntil=0;
const currentVisitors=()=>visitSeen&&allDone()?visitors:[];
function assignStop(person,stop){
  const [place,u,v]=stop;
  const [x,y]=iso(u,v,porchHeight(u,v));
  Object.assign(person,{stop,place,u,v,x,y,z:y+1})
}
function resetVisit(){
  visitSeen=false;
  nextVisitChange=Infinity;
  visitorHintUntil=0;
  $('guestNames').replaceChildren();
  $('visitors').hidden=true
}
function welcomeVisitors(){
  $('guestNames').replaceChildren();
  visitors.forEach((person,i)=>{
    assignStop(person,visitorStops[i]);
    const tag=document.createElement('button');
    tag.hidden=true;
    tag.textContent=person.name;
    tag.setAttribute('aria-label','Talk to '+person.name);
    tag.onclick=()=>visitCharacter(person);
    $('guestNames').append(tag);
    person.tag=tag;
    person.tagLeft=person.tagTop=null
  });
  nextVisitChange=time+45;
  visitorHintUntil=time+7
}
function positionGuestNames(){
  for(const a of currentVisitors()){
    const x=a.x+ox,y=a.y+oy;
    const hidden=talk.open||watching!==null||x<0||x>W||y<6||y>H+36;
    const tag=a.tag;
    if(tag.hidden!==hidden)tag.hidden=hidden;
    if(hidden)continue;
    // Put labels below heads near the top controls, including in landscape.
    const above=(y-48)*innerHeight/H;
    const below=above<(x*innerWidth/W<200?157:112);
    const left=clamp(R(x*innerWidth/W),52,innerWidth-52);
    let top=below?R((y+4)*innerHeight/H):R(above)-34;
    // A tag near a bottom corner should leave the joystick and paw free.
    const landscape=innerHeight<=530;
    if(left<165)top=min(top,innerHeight-(landscape?162:216));
    else if(left>innerWidth-135)top=min(top,innerHeight-(landscape?171:219));
    if(a.tagLeft!==left||a.tagTop!==top){
      tag.style.transform='translate('+left+'px,'+top+'px) translateX(-50%)';
      a.tagLeft=left;a.tagTop=top
    }
  }
}
function changeStops(){
  if(time<nextVisitChange)return;
  nextVisitChange=time+45;
  // Change the lineup only at places outside the camera. A member stays at
  // the chosen stop while Bele is walking there, even on a long trip.
  const away=currentVisitors().filter(a=>a!==target&&dist(bele,a)>95&&
    (a.x+ox< -40||a.x+ox>W+40||a.y+oy< -30||a.y+oy>H+72));
  if(away.length<2)return;
  const stops=away.map(a=>a.stop);
  away.forEach((person,i)=>assignStop(person,stops[(i+1)%stops.length]))
}
function drawVisitorList(){
  for(const visitor of currentVisitors()){
    const b=document.createElement('button'),icon=canvas(32,52);
    paint(icon,0,0,()=>g.drawImage(visitor.sprite,0,0));
    const label=document.createElement('span'),place=document.createElement('small');
    place.textContent=visitor.place;
    label.append(visitor.name,place);
    b.append(icon,label);
    b.dataset.member=visitor.name;
    b.onclick=()=>{guide.close();visitCharacter(visitor)};
    $('places').append(b)
  }
}
function visitorPins(){
  for(const a of currentVisitors()){
    const [x,y]=mapXY(a.x,a.y);
    oval(x,y,17,17,'#513364');oval(x,y,15,15,'#fff2ca');
    g.drawImage(a.sprite,x-9,y-14,18,29)
  }
}
