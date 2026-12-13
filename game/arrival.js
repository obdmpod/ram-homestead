// A still group portrait at the end of the requests. It can also be opened
// from the journal without advancing the world or changing any errands.
const arrival=$('arrival');
let visitSeen=false;
const allDone=()=>errands.every(q=>q.state==='done');
const visitPending=()=>!visitSeen&&allDone();
function showVisit(){
  if(!allDone()||arrival.open)return;
  release();keys.clear();
  const previousSeed=seed;
  try{
    seed=1213;
    paint($('groupPhoto'),0,0,porchPortrait)
  }finally{seed=previousSeed}
  arrival.showModal();
  if(enabled){
    [523,659,784,988,1047].forEach((f,i)=>note(f,f,i===4 ? .84 : .35,.045,.12*i))
  }
}
function dismissVisit(){
  if(!visitSeen){
    visitSeen=true;
    welcomeVisitors();
    saveProgress()
  }
  arrival.close()
}
$('welcomeGuests').onclick=dismissVisit;
arrival.oncancel=e=>{e.preventDefault();dismissVisit()};
$('revisit').onclick=()=>{journal.close();showVisit()};

// The front of the house, looking straight up the garden path.
function porchPortrait(){
  const skyColor=g.createLinearGradient(0,0,0,60);
  skyColor.addColorStop(0,'#76cedf');skyColor.addColorStop(1,'#ffefb2');
  dot(0,0,skyColor,224,136);
  for(const [x,y] of [[22,18],[187,12],[148,27]]){
    for(let i=0;i<6;i++)oval(x+jitter(13),y+jitter(4),9,4,white)
  }
  dot(0,64,'#9dc74d',224,72);
  for(let i=0;i<13;i++)bush(i*20,61,17,14,forest[1]);
  dot(40,29,ink,144,58);dot(42,29,'#fff0c6',140,56);
  for(let y=37;y<85;y+=5)dot(42,y,'#ddbf92',140);
  dot(144,8,ink,13,22);dot(145,9,'#ac6248',11,20);dot(142,6,'#793d35',17,4);
  poly('#273140',[48,15],[176,15],[192,39],[32,39]);
  for(let j=0;j<5;j++){
    const x=48-j*3;
    dot(x,16+4*j,'#566985',224-2*x,3);
    for(let k=x+j%2*4;k<222-x;k+=8)dot(k,16+4*j,'#394964',1,3)
  }
  dot(33,37,'#fff0c7',158,2);dot(39,40,'#b17b52',146,3);
  poly(ink,[78,39],[112,10],[146,39]);
  poly('#fff4cd',[83,39],[112,14],[141,39]);
  path('#505977',4,[76,37],[110,8],[145,37]);
  oval(112,29,7,7,'#915932');oval(112,29,5,5,'#86bbc6');
  dot(111,24,cream,2,11);dot(107,28,cream,11,2);
  dot(97,44,ink,30,41);dot(99,46,'#2c5a48',26,39);
  dot(102,49,'#9dd6d1',20,14);dot(111,49,cream,2,14);dot(102,55,cream,20,2);
  for(const x of [56,143]){
    dot(x-5,46,'#2e654d',35,25);dot(x,45,'#ab744b',25,26);
    dot(x+2,47,'#518e9d',21,23);dot(x+2,47,'#90c4ca',21,10);
    dot(x+11,47,white,2,23);dot(x+2,57,white,21,2);
    dot(x-2,70,'#a75a32',29,7);bush(x+12,68,15,4,leaf,roses)
  }
  dot(69,84,'#fff4da',86,5);dot(69,89,'#c4ad96',86,3);
  poly('#ecc17d',[81,92],[143,92],[204,136],[20,136]);
  for(let i=0;i<240;i++){
    const x=rand()*224,y=93+rand()*43;
    dot(x,y,abs(x-112)<30+(y-93)*1.35?'#ffda91':'#c4da53',2,1)
  }
  for(const edge of [0,224]){
    dot(edge-6,16,'#633b30',17,73);
    for(let j=0;j<5;j++)bush(edge+jitter(15),j*10,30-j*2,15,forest[j%3]);
    bush(edge,87,30,11,leaf,roses)
  }
  // Four in back, three in front, with the two hosts at the sides.
  for(const {photoX,photoY,sprite} of visitors){
    g.drawImage(sprite,photoX-16,photoY-46)
  }
  for(const [x,isMom] of [[35,false],[189,true]]){
    g.save();g.translate(x,115);oval(0,0,13,4,'#59432d68');
    if(isMom)g.scale(-1,1);
    human(isMom,0,false,false,true);g.restore()
  }
  for(const x of [8,216]){
    bush(x,130,30,10,leaf,roses);
    for(const i of [-6,6])sunflower(x+i,136,24+jitter(6))
  }
  for(const [x,y] of [[38,57],[185,61],[55,110],[170,106]]){
    dot(x-3,y,'#fffdd6',7);dot(x,y-4,'#fffdd6',1,9);dot(x-1,y-1,'#ffec87',3,3)
  }
}
function guestPortrait(name,p,coat){
  oval(0,0,12,3,'#59432d68');
  for(const side of [-1,1]){
    const x=side*4-3;
    dot(x,-15,black,7,16);dot(x+1,-14,'#405570',5,12);
    dot(x,-3,black,8,4);dot(x+1,-3,white,6,3);
    dot(side*8-2,-21,black,5,12);dot(side*8-1,-20,coat,3,8);
    dot(side*8-1,-12,peach,3,2)
  }
  dot(-7,-24,black,15,14);dot(-6,-23,coat,13,12);
  dot(-2,-22,white,5,11);dot(-6,-16,'#ffffff65',3,1);dot(4,-14,ink,2);
  oval(0,-31,11,11,p[0]);oval(0,-32,10,9,p[2]);
  oval(0,-29,9,8,skin);oval(0,-29,8,7,peach);
  for(const side of [-1,1]){
    const x=side*4;
    dot(x-2,-32,p[1],4);dot(x-1,-30,black,2,3);dot(x-1,-30,white);
    dot(x-2,-26,'#ff9677',4)
  }
  dot(-1,-25,'#a05442',3);
  const part=name==='Jimin'||name==='Jin'?0:name==='V'?-3:3;
  for(let i=-9;i<=9;i++){
    const fringe=R(min(7,abs(i-part)*.72)+(name==='Jung Kook'?1:0));
    dot(i,-36,p[1],1,2+fringe);dot(i,-37,p[2],1,2+fringe)
  }
  line(-6,-38,-2,-40,p[3],2);dot(4,-38,p[3],3);
  if(name==='V'||name==='Jung Kook'){
    for(let j=-2;j<=2;j++)oval(4*j,-38+abs(j),3,3,p[2]);
    dot(-5,-40,p[3],3);dot(2,-39,p[3],2)
  }
  if(name==='RM'){
    for(const x of [-8,1]){
      dot(x,-32,black,8);dot(x,-27,black,8);dot(x,-31,black,1,4);dot(x+7,-31,black,1,4)
    }
    dot(-1,-30,black,3)
  }
  if(name==='j-hope'){
    oval(0,-39,10,5,'#823426');oval(0,-39,9,4,'#dd5338');
    dot(-11,-37,ink,20,3);dot(-10,-37,'#ff8850',19,2)
  }
  if(name==='Jung Kook')dot(9,-27,'#f6da86',2,3);
  if(name==='V'){
    dot(-5,-13,ink,11,8);dot(-4,-12,'#d56432',9,6);
    dot(-6,-14,'#f4924b',13,3);dot(0,-19,'#265233',1,6);
    oval(-2,-18,3,2,'#548332');oval(3,-20,3,2,'#80b63c');dot(2,-21,'#cde559',3)
  }
}
