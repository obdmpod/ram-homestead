// These are Bele's errands. The dogs' spontaneous gifts have their own lifecycle.
const errands = [
  {
    id:'shovel', who:'Mom', item:'Shovel', place:'Mulch & Driveway', u:-39,v:413, approach:[-36,357],
    ask:'Bele, could you find my shovel? I need to move some mulch to the garden.',
    clue:'Look between the two mulch piles by the driveway.',
    ready:'There’s my shovel! Can I have it?',
    give:'Give shovel', thanks:'Thanks! Now I can start moving mulch!'
  },
  {
    ready:'Is that hay for all of us?',
    id:'hay', who:'The goats', names:['Brute','Little Foot','Nibbles'],
    item:'Hay', place:'Shed', shed:true,
    ask:{
      Brute:'Bele, we’re hungry. Can you bring us a bundle of hay?',
      'Little Foot':'Could you find some hay for us, Bele? I’ll save a bite for Nibbles.',
      Nibbles:'I’ve been eyeing the flowers again. Could you find some hay for all of us?'
    },
    clue:'Take a bundle of hay from inside the shed.',
    give:'Feed the goats', thanks:'Happy goats and not a single flower missing. Thanks, Bele!'
  },
  {
    id:'feed', who:'The chickens', names:['Chicken'], item:'Chicken feed', place:'Shed', shed:true,
    ask:'Cluck, cluck! Could you bring some chicken feed for all seven of us?',
    clue:'Look for the sack of chicken feed inside the shed.',
    ready:'Is that our feed? We’re all here!',
    give:'Feed the flock', thanks:'Cluck, cluck! Seven full bellies. Thanks, Bele!'
  },
  {
    ready:'That little cap! That’s my acorn, isn’t it?',
    id:'acorn', who:'Hana', item:'Acorn', place:'Fire Area', u:-589,v:558, approach:[-535,664],
    ask:'I tried to catch an acorn by the fire ring, but it bounced away! Can you find it for me?',
    clue:'Look just beyond the benches at the fire area.',
    give:'Give acorn', personal:true,
    thanks:'Thank you, Bele. I love playing with the acorns on the deck. I love when the acorns fall from the trees. When they fall, I try to catch them and dance around. I get so happy. Thank you and I love you, Bele.'
  },
  {
    ready:'I know that smell! Is that my biscuit?',
    id:'biscuit', who:'Mia', item:'Dog biscuit', place:'Main House', u:13,v:16, approach:[72,0],
    ask:'Bele, I can smell a dog biscuit. Can you help me find it?',
    clue:'Try the front porch of the main house.',
    give:'Give biscuit', thanks:'Crunch, crunch… I even got the crumbs. Thank you, Bele! I love you!'
  },
  {
    ready:'There’s the seed packet! Hand it here and I’ll get planting.',
    id:'seeds', who:'Mom', item:'Seeds', place:'Greenhouse', u:-265,v:273, approach:[-206,224],
    ask:'Bele, would you bring me my packet of seeds? I’ve got a spot ready in the front garden.',
    clue:'I left it by the flowerpots outside the greenhouse.',
    give:'Give seeds', thanks:'Thanks, Bele! I’ll plant kale in one bed and spinach in the other. Keep an eye out for little green shoots!'
  },
  {
    ready:'My bone! Can I have it back, Bele?',
    id:'bone', who:'Oli', item:'Dog bone', place:'Front Garden', u:115,v:-50, approach:[136,1],
    ask:'I put my dog bone somewhere safe before my swim. Now I can’t find it!',
    clue:'Check the grass by the pink pool outside the garden.',
    give:'Give bone', thanks:'There it is! This time I’ll keep it right here by Mom.'
  },
  {
    ready:'That striped tail! Is that my stuffed raccoon?',
    id:'raccoon', who:'Bogie', item:'Stuffed raccoon', place:'Back Deck', u:-158,v:-46, approach:[-193,6],
    ask:'I’m awake, I’m awake! Could you find my stuffed raccoon? I want to play.',
    clue:'Look on the wooden deck behind the house.',
    give:'Give raccoon', personal:true,
    thanks:"Thank you, Bele. My friend Michael used to give me a stuffed raccoon. I hope you love this place as much as I do. There's nothing better than being outside, lying in the grass with the wind on your fur, chewing on a stick or a stuffed raccoon!"
  }
];
const requestKey='homestead.requests.v1';
const talk=$('talk'), journal=$('journal'), resetPanel=$('resetPanel');
let speakerActor=null, speakerRequest=null, focusErrand=null;
const belongsTo=(q,a)=>q.who===a.name||q.names?.includes(a.name);
const shovel=errands.find(q=>q.id==='shovel');
const seedPacket=errands.find(q=>q.id==='seeds');
function requestFor(a){
  if(a!==mom)return errands.find(q=>belongsTo(q,a));
  const topics=errands.filter(q=>belongsTo(q,a));
  return topics.find(q=>q.state==='carrying')||topics.find(q=>q.state==='looking')||
    topics.find(q=>q.state==='new')||shovel
}
function loadRequests(){
  let saved={};
  try {
    const current=localStorage.getItem(requestKey);
    if(current!==null){
      saved=JSON.parse(current)||{}
    }else{
      // Address only the original release's key when moving an existing save.
      const previousKey=atob('cmFtaXJlei5yZXF1ZXN0cy52MQ==');
      const previous=localStorage.getItem(previousKey);
      if(previous!==null){
        saved=JSON.parse(previous)||{};
        localStorage.setItem(requestKey,previous);
        localStorage.removeItem(previousKey)
      }
    }
  } catch {}
  // Carry over progress from the first toy used during development.
  if(saved.raccoon==null&&saved.bear!=null)saved.raccoon=saved.bear;
  for(const q of errands){
    q.state=['looking','carrying','done'].includes(saved[q.id])?saved[q.id]:'new';
  }
  visitSeen=saved.visitSeen===true;
  if(visitSeen&&allDone())welcomeVisitors();
  loadGarden(saved.garden);
  refreshRequests()
}
function saveProgress(){
  const saved=Object.fromEntries(errands.map(e=>[e.id,e.state]));
  saved.garden=gardenAges();
  saved.visitSeen=visitSeen;
  try { localStorage.setItem(requestKey,JSON.stringify(saved)) } catch {}
}
function saveRequest(q,state){
  q.state=state;
  saveProgress();
  refreshRequests(q)
}
function refreshRequests(preferred){
  const active=errands.filter(q=>q.state==='looking'||q.state==='carrying');
  focusErrand=active.includes(preferred)?preferred:active[0];
  const q=focusErrand;
  const summary=q?(q.state==='looking'?'Find '+q.item.toLowerCase():'Return to '+q.who.replace('The ','the ')):'Requests';
  $('taskLabel').textContent=summary;
  $('taskCount').textContent=active.length||'';
  $('taskCount').hidden=!active.length;
  $('tasks').title='Requests (J) · '+summary;
  $('tasks').setAttribute('aria-label','Requests, '+active.length+' active');
  const c=$('taskArt');
  c.getContext('2d').clearRect(0,0,c.width,c.height);
  paint(c,12,12,()=>{
    if(q)requestItem(q.id);
    else{
      dot(-9,-10,ink,18,21);dot(-8,-9,'#ae5636',16,19);dot(-6,-8,'#fff3c3',13,16);
      dot(-5,-7,'#497952',11,13);dot(-7,-8,'#793621',2,17);
      dot(2,7,'#e44d37',3,5);flower(0,-1,'#fff6bd',2)
    }
  })
}
function recipients(q){
  return actors.filter(a=>belongsTo(q,a))
}
function nearestRecipient(q){
  return recipients(q).reduce((a,b)=>dist(a,bele)<=dist(b,bele)?a:b)
}
function portrait(c,a){
  c.getContext('2d').clearRect(0,0,c.width,c.height);
  paint(c,23,a.visitor?45:a===mom?42:a.name==='Bogie'?31:isGoat(a.name)?41:36,()=>{
    if(a===snowman){g.translate(0,9);g.scale(.71,.71);drawSnowman(3,true)}
    else if(a.visitor)g.drawImage(a.sprite,-16,-46);
    else if(a===mom)human(true,0,false,false);
    else if(a.hen!=null)hen(a.hen,0,0);
    else animal(a.name,0,0,false)
  })
}
function stopForDialogue(){
  release();keys.clear();route=[];target=null;bele.walk=0;
  $('hint').style.opacity=0
}
function talkTo(a,q){
  const snowDog=a.name==='Bogie'&&snowing()&&q===undefined;
  if(!snowDog&&q===undefined)q=requestFor(a);
  const cat=a.name==='Mr. Mustache';
  const chat=a===crusty||cat||a.visitor||snowDog||a===snowman;
  if(!q&&!chat){pet(a);return}
  stopForDialogue();
  if(a===bogie&&a.play&&snowing()){bogieMode(a.play,'pause');a.walk=0}
  speakerActor=a;
  speakerRequest=q;
  const other=errands.find(e=>e!==q&&belongsTo(e,a));
  $('otherTopic').hidden=!other;
  if(other){
    $('otherTopic').textContent='Ask about '+other.item.toLowerCase();
    $('otherTopic').onclick=()=>talkTo(a,other)
  }
  $('watch').hidden=!(snowDog||q===shovel&&q.state==='done'||a.name==='Oli'||q===seedPacket&&needsPlanting());
  $('watch').textContent='Watch '+a.name;
  $('watch').onclick=()=>{talk.close();watchTrip(a,q)};
  $('pickup').hidden=true;
  if(!a.visitor)faceToward(a,bele);
  $('speakerName').textContent=a.name;
  portrait($('speakerArt'),a);
  const credit=$('quoteCredit');
  credit.hidden=!a.visitor;
  talk.classList.toggle('chat',!!chat);
  if(chat){
    talk.classList.remove('memory');
    $('secondary').hidden=true;$('primary').textContent='Close';
    if(a===crusty)crustyChat();
    else $('speech').textContent=snowDog?'I love the snow! I could stay out here forever!':
      a===snowman?'Merry Christmas to you, your mom, Oli, Mr. Mustache, and all the animals!':
      cat?'Keep Bogie away from me please.':'“'+a.quote+'”';
    if(a.visitor){
      credit.textContent=a.source.label+' ↗';
      credit.href=a.source.url
    }
    if(!talk.open)talk.showModal();
    render();return
  }
  const c=$('askArt');
  c.getContext('2d').clearRect(0,0,c.width,c.height);
  paint(c,12,12,()=>requestItem(q.id));
  $('askItem').textContent=q.item;
  const ready=q.state==='carrying',done=q.state==='done';
  const personal=done&&!!q.personal;
  talk.classList.toggle('memory',personal);
  if(personal)paint($('speakerArt'),12,33,()=>{g.scale(.79,.79);requestItem(q.id)});
  $('speech').textContent=q===seedPacket&&done&&!needsPlanting()?'Our kale and spinach are planted! Take a look at the two beds along the path.':done?q.thanks:ready?
    q.ready:
    typeof q.ask==='string'?q.ask:q.ask[a.name];
  $('clue').textContent=done?'Request complete':ready?'In your bag':q.clue;
  $('secondary').hidden=done;
  $('primary').textContent=done?'Close':ready?q.give:q.state==='looking'?'Take me there':'I’ll look';
  $('secondary').textContent=q.state==='new'?'Maybe later':'Keep walking';
  if(!talk.open)talk.showModal();
  talk.scrollTop=0;
  render()
}
function finishRequest(a,q){
  saveRequest(q,'done');
  q.deliveredAt=time;
  for(const friend of recipients(q)){
    friend.heart=time+2;
    if(friend!==mom)friend.next=time+2
  }
  if(enabled){note(660,660,.2,.05);note(830,830,.25,.05,.12);note(990,990,.38,.05,.24)}
  talkTo(a,q)
  if(visitPending())$('primary').textContent='Continue'
}
$('primary').onclick=()=>{
  if(speakerActor===crusty)return leadCrusty();
  const q=speakerRequest;
  if(!q){talk.close();return}
  if(q.state==='carrying'){finishRequest(speakerActor,q);return}
  talk.close();
  if(q.state==='new')saveRequest(q,'looking');
  else if(q.state==='looking')goLook(q)
};
$('secondary').onclick=$('talkClose').onclick=()=>talk.close();
talk.addEventListener('close',()=>{
  if(speakerActor)speakerActor.waitUntil=time+.85;
  if(visitPending()&&!talk.open)showVisit()
});
$('journalClose').onclick=()=>journal.close();
$('resetRequests').onclick=()=>{
  $('resetVisitNote').hidden=!visitSeen;
  $('resetGoatNote').hidden=crusty.stage==='playing';
  $('resetWinterNote').hidden=!winter.unlocked;
  resetPanel.showModal()
};
$('cancelReset').onclick=()=>resetPanel.close();
$('confirmReset').onclick=()=>{
  stopForDialogue();
  targetRequest=undefined;
  speakerActor=speakerRequest=null;
  clearTimeout(collectRequests.timer);
  $('pickup').hidden=true;
  for(const q of errands){
    q.state='new';
    delete q.deliveredAt
  }
  resetChores();
  resetCrusty();
  loadGarden();
  resetVisit();
  if(winter.unlocked)resetWinter();
  saveProgress();
  refreshRequests();
  resetPanel.close();
  renderJournal();
  $('journalClose').focus();
  render()
};
// Only allow a pointer click on an action when the gesture started in the
// conversation. A touch on the canvas can open a button right under the finger.
let pressedInsideTalk=false;
document.addEventListener('pointerdown',e=>{pressedInsideTalk=talk.contains(e.target)},true);
talk.addEventListener('click',e=>{
  if(e.detail&&!pressedInsideTalk){e.preventDefault();e.stopPropagation()}
},true);
for(const panel of [talk,journal])panel.onpointerdown=e=>{
  const r=panel.getBoundingClientRect();
  if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)){
    e.preventDefault();panel.close()
  }
};

function goLook(q){
  refreshRequests(q);
  if(q.shed)visitShed();
  else walkTo(...q.approach)
}
function openJournal(){
  if(watching)stopWatching();
  keys.clear();release();
  renderJournal();
  journal.showModal()
}
function renderJournal(){
  $('requestList').replaceChildren();
  $('finishedCount').textContent=errands.filter(q=>q.state==='done').length+' of '+errands.length+' complete';
  $('revisit').hidden=!allDone();
  $('resetRequests').disabled=crusty.stage==='playing'&&!winter.unlocked&&errands.every(q=>q.state==='new');
  for(const q of errands){
    const row=document.createElement('button'), icon=canvas(46,46);
    row.dataset.request=q.id;
    const person=nearestRecipient(q);
    portrait(icon,person);
    const words=document.createElement('span'), name=document.createElement('strong'), info=document.createElement('small');
    name.textContent=q.who;
    const action=document.createElement('b');
    if(q.state==='new'){
      info.textContent=person===mom?q.item:'Go say hello';action.textContent='Talk'
    }else if(q.state==='looking'){
      info.textContent=q.item+' · '+q.place;action.textContent='Search'
    }else if(q.state==='carrying'){
      info.textContent=q.item+' in your bag';action.textContent='Return'
    }else{
      info.textContent=q.item+' delivered';action.textContent='✓ Done'
    }
    row.dataset.state=q.state;
    words.append(name,info);row.append(icon,words,action);
    row.onclick=()=>{
      journal.close();
      if(q.state==='looking')goLook(q);
      else visitCharacter(person,q)
    };
    $('requestList').append(row)
  }
  $('requestList').scrollTop=0
}
$('tasks').onclick=openJournal;
function visitCharacter(a,q){
  if(swing.since!==null)leaveSwing();
  if(dist(bele,a)<39&&straight(bele,a,1))talkTo(a,q);
  else walkTo(a.u,a.v,a,q)
}
function collectRequests(){
  for(const q of errands){
    // Passing a pickup on an unrelated auto-walk shouldn't solve another errand.
    if(q.shed||q.state!=='looking'||(route.length&&dist(route.at(-1),q)>14))continue;
    if(dist(bele,q)>14||!straight(bele,q,1))continue;
    takeRequestItem(q);
    const pronoun=q===seedPacket?'them':'it';
    $('pickup').textContent=q.item+' found! Bring '+pronoun+' to '+q.who+'.';
    $('pickup').hidden=false;
    clearTimeout(collectRequests.timer);
    collectRequests.timer=setTimeout(()=>$('pickup').hidden=true,3300)
  }
}
function takeRequestItem(q){
  saveRequest(q,'carrying');
  if(enabled){note(784,784,.24,.046);note(1046,1046,.3,.05,.1)}
}
function pickupPosition(q){
  const [x,y]=iso(q.u,q.v,porchHeight(q.u,q.v));
  return [x,y-14+R(2*sin(time*3))]
}
function clickedItem(x,y){
  return errands.find(q=>{
    if(q.shed||q.state!=='looking')return false;
    const [px,py]=pickupPosition(q);
    return hypot(px-x,py-y)<18
  })
}
// Bogie keeps his toy. The remaining recipients show their finds after handoff.
function drawReceived(a){
  if(a===mom||a===bogie&&a.play)return;
  const q=requestFor(a);
  if(!q||q.state!=='done')return;
  const elapsed=time-q.deliveredAt;
  if(q.id!=='raccoon'&&!(elapsed<3))return;
  g.save();
  if(q.id!=='raccoon')g.globalAlpha=clamp(3-elapsed,0,1);
  g.translate(q.id==='raccoon'?-20:17,-2);
  g.scale(.8,.8);
  requestItem(q.id);
  g.restore()
}
function drawRequests(){
  if(watching)return;
  if(errands.some(q=>q.shed&&q.state==='looking')&&dist(bele,shedDoor)<150)markShed();
  for(const q of errands)if(!q.shed&&q.state==='looking'&&dist(bele,q)<150){
    const [x,y]=pickupPosition(q);
    if(x+ox<-25||x+ox>W+25||y+oy<-24||y+oy>H+24)continue;
    oval(x,iso(q.u,q.v,porchHeight(q.u,q.v))[1],10,3,'#35213070');
    glow(x,y,27,'#fff791a0',.9);
    oval(x,y,13,13,ink);oval(x,y,12,12,'#ed9d3d');oval(x,y,11,11,'#fff1c6');
    g.save();g.translate(x,y);requestItem(q.id);g.restore();
    for(let i of [-1,1]){
      let u=x+i*15,v=y+i*9,r=R(2+sin(time*5+i));
      dot(u-r,v,'#fff6a4',2*r+1,1);dot(u,v-r,'#fff6a4',1,2*r+1)
    }
  }
}

// Shared 24-pixel art for the dialogue, journal tab, and world pickups.
function requestItem(id){
  switch(id){
    case 'feed':
      oval(0,3,8,7,ink);oval(0,3,7,6,'#eab568');
      dot(-6,-6,ink,13,4);dot(-5,-8,'#fff0bc',11,5);
      oval(0,-7,6,3,ink);oval(0,-7,5,2,'#e38b22');
      for(const x of [-3,0,3])dot(x,-8,'#ffe36e',2,2);
      dot(-6,-2,'#ae452e',13,2);oval(0,4,3,3,'#fff4be');
      dot(-1,2,'#e28a23',3,4);dot(1,4,'#729548',2,2);
      break;
    case 'shovel':
      line(-6,4,6,-8,ink,3);line(-5,5,7,-7,'#d88439');
      oval(6,-7,4,3,ink);oval(6,-7,3,2,'#f2b650');dot(5,-8,ink,3,2);
      poly(ink,[-10,4],[-5,0],[1,6],[-4,10],[-10,10]);
      poly('#8297a1',[-9,5],[-5,2],[-1,6],[-5,9],[-9,9]);line(-8,6,-5,3,white);
      break;
    case 'hay':
      dot(-9,-6,ink,19,14);dot(-8,-5,'#cf7924',17,12);
      for(let i=-7;i<=7;i+=2){
        dot(i,-6+(i%3===0?1:0),'#ffd946',1,12);dot(i+1,-5,'#ffbb32',1,6)
      }
      dot(-9,-6,'#ffed8c',18,3);
      for(let i of [-5,4]){dot(i,-6,ink,2,14);dot(i,-6,'#a35921',1,12)}
      break;
    case 'acorn':
      oval(0,1,6,7,ink);oval(0,1,5,6,'#cd702d');dot(-3,0,'#ffbe54',2,4);
      dot(-1,7,ink,3,2);line(0,-5,3,-10,ink,2);
      oval(0,-4,8,4,ink);oval(0,-4,7,3,'#8b442b');
      for(let i=-5;i<=4;i+=3)dot(i,-6,'#d98c42',2,2);
      break;
    case 'biscuit':
      oval(0,0,9,9,'#703429');oval(0,0,8,8,'#d97e31');oval(0,-1,7,6,'#ffbf5c');
      for(let [x,y] of [[-4,-2],[-1,-4],[2,-4],[4,-1]])dot(x,y,'#a55528',2,2);
      oval(0,2,3,2,'#a55528');dot(-5,-6,'#fff0a6',4,1);
      break;
    case 'seeds':
      dot(-7,-9,ink,15,19);dot(-6,-8,'#fff0b3',13,17);
      dot(-6,-8,'#62923d',13,3);dot(-6,6,'#7caf48',13,2);
      dot(0,1,'#568837',2,5);dot(-3,3,'#568837',4,2);
      flower(0,-1,'#ffbb13',2);oval(0,-1,2,2,'#88412c');
      break;
    case 'bone':
      for(let [c,r] of [[ink,3],['#e6cf96',2]]){
        line(-7,-1,3,-4,c,r*2+1);
        for(let [x,y] of [[-7,0],[-5,5],[5,-5],[7,0]])oval(x,y,r,r,c)
      }
      line(-6,1,5,-2,'#fffef2',2);dot(-8,-1,white,3,2);dot(4,-6,white,3,2);
      break;
    case 'raccoon':
      // A gray plush with a ringed tail, dark eye mask and two little paws.
      for(let i=0;i<5;i++){
        const x=3+i*1.6,y=7-i*1.5;
        oval(x,y,2,2,ink);oval(x,y,1,1,i%2?'#d7d9cf':'#434051')
      }
      oval(-2,5,5,5,ink);oval(-2,5,4,4,'#878992');oval(-2,5,3,3,'#e1dfcc');
      for(const side of [-1,1]){
        const x=-2+side*5;
        oval(x,-7,3,3,ink);oval(x,-7,2,2,'#afafba');dot(x-1,-8,'#eb9e87',2,2);
        oval(x,5,2,2,'#45414c');oval(x-side,9,2,1,'#38313b')
      }
      oval(-2,-3,8,6,ink);oval(-2,-3,7,5,'#a6a9ad');
      oval(-2,-2,7,3,'#f8f1db');
      for(const x of [-6,2]){
        oval(x,-3,3,2,'#282635');dot(x,-4,white)
      }
      oval(-2,0,3,2,'#fff7dc');dot(-3,-1,'#201f2c',3,2);
      dot(-6,2,'#cb382e',9,2);dot(0,3,'#f8553e',2,3);
      break
  }
}
