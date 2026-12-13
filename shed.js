const shedPanel=$('shedPanel');
const shedDoor={u:48,v:-384};
const [doorX,doorY]=iso(48,-396,19);
function hitShed(x,y){
  return abs(x-doorX)<19&&abs(y-doorY)<26
}
function visitShed(){
  walkTo(shedDoor.u,shedDoor.v,shedDoor)
}
function markShed(){
  const y=doorY+R(sin(time*3)*2);
  glow(doorX,y,28,'#ffdf67cc',.9);
  g.save();g.translate(doorX,y);
  oval(0,0,13,13,ink);oval(0,0,12,12,'#ffefbd');
  requestItem(errands.find(q=>q.shed&&q.state==='looking').id);
  g.restore()
}
const bins=[['hay','takeHay','goats'],['feed','takeFeed','chickens']];
function showBins(){
  for(const [id,button,who] of bins){
    const q=errands.find(e=>e.id===id);
    const b=$(button);
    b.disabled=q.state!=='looking';
    b.textContent=({new:'Ask the '+who,looking:'Take '+q.item.toLowerCase(),carrying:q.item+' packed',done:'Fed the '+who})[q.state];
    b.onclick=()=>{
      if(q.state!=='looking')return;
      takeRequestItem(q);showBins();
      $('shedInfo').textContent=q.item+' packed. Choose Return in Requests to feed the '+who+'.'
    }
  }
}
function openShed(){
  stopForDialogue();
  showBins();
  $('shedInfo').textContent='Hay for the goats and chicken feed for the flock.';
  shedPanel.showModal();render()
}
$('shedClose').onclick=()=>shedPanel.close();
$('supplies').onclick=e=>{
  const r=e.target.getBoundingClientRect();
  $(e.clientX<r.left+r.width/2?'takeHay':'takeFeed').click()
};
paint($('supplies'),0,0,()=>{
  dot(0,0,'#482d29',160,66);
  for(let i=0;i<160;i+=10){
    dot(i,0,i%20?'#925236':'#82462d',9,53);
    dot(i,0,'#ac6d43',1,53);dot(i+3,i%17,'#713932',1,16)
  }
  for(let i=0;i<3;i++)dot(0,52+i*5,timber[i+1],160,4);
  dot(0,8,'#4c302a',160,7);dot(0,7,'#cb824b',160,2);
  for(const x of [4,77,150]){dot(x,0,ink,8,53);dot(x,0,'#ae6338',6,52);dot(x,0,'#d68749',2,52)}
  for(const x of [40,120])oval(x,55,32,5,'#592d2288');
  for(const [x,y] of [[26,45],[54,46],[40,30]]){
    g.save();g.translate(x,y);g.scale(1.5,1.5);requestItem('hay');g.restore()
  }
  g.save();g.translate(118,36);g.scale(2,2);requestItem('feed');g.restore();
  for(let i=0;i<24;i++)dot(124+sin(i*7)*21,55+cos(i*3)*4,'#ffce47',2,2)
});
