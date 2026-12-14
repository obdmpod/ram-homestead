// Colors run from outline to highlight. Keep choices local to the browser.
const colors={
 'Deep purple':['#281930','#452060','#692c94','#9b55c5','#c57beb'],
 'Auburn':['#371c29','#652230','#9c3a37','#c46149','#f19160'],
 'Copper':['#512132','#962f22','#d45a26','#fa913b','#ffcb65'],
 'Brunette':['#2d1b26','#50302d','#78402c','#a5603e','#da8758'],
 'Black':['#151424','#232032','#343047','#4c4961','#767395'],
 'Honey':['#633027','#a35d2e','#e3983a','#ffc85b','#fff59e'],
 'Rose':['#511934','#a12b62','#e65286','#ff8fa1','#ffd1c9'],
 'Ocean':['#14283e','#164467','#1b7994','#33babc','#85ead5']
};
let hair='Deep purple';
try{const saved=localStorage.getItem('bele.hair');if(Object.hasOwn(colors,saved))hair=saved}catch{}
const black='#281f2b',peach='#ffcd9a',skin='#db8060',white='#fff5d6';
function human(mom,walk,back,blink,wave=false,swingAngle=null){
 const p=colors[mom?'Brunette':hair], shirt=mom?'#f5e4bc':'#302b41',trim=mom?'#bd9268':'#524a63';
 for(let i of [-1,1]){
  if(swingAngle!==null){
   const foot=i*4+R(swingAngle*7),lift=R(max(0,swingAngle)*8);
   line(i*3-2,-10,foot-2,-5-lift,black,5);
   line(i*3-1,-10,foot-1,-5-lift,'#52759c',3);
   dot(foot-2,-5-lift,black,6,5);dot(foot-1,-4-lift,'#a45830',4,3);dot(foot,-4-lift,'#f3ad63',3);
   continue
  }
  let shift=R(walk*i*2),x=i*3-2;
  dot(x,-12,black,5,12+shift);dot(x+1,-12,'#365276',3,9+shift);
  dot(x+2,-11,'#6186a0',2,6+shift);dot(x,-4+shift,black,6,4);dot(x+1,-3+shift,'#995033',4,2);dot(x+3,-2+shift,'#ea9f59',2)
 }
 g.save();g.translate(0,-R(abs(walk)*1.5));
 oval(0,-23,10,11,p[0]);dot(-10,-24,p[0],21,11);
 dot(-9,-24,p[1],19,10);
 for(let i of [-1,1]){
  if(swingAngle!==null){
   const hand=i*14-R(swingAngle*6);
   line(i*7-2,-18,hand-2,-23,black,5);
   line(i*7-1,-17,hand-1,-22,trim,3);
   dot(hand-2,-24,black,5,6);dot(hand-1,-23,peach,3,4);
   continue
  }
  let y=-19+R(walk*i*3)-(wave&&i===1?7:0);
  dot(7*i-2,y,black,5,9);dot(7*i-1,y+1,shirt,3,5);dot(7*i-1,y+6,peach,3,2)
 }
 dot(-6,-21,black,13,12);dot(-5,-21,shirt,11,10);dot(-4,-13,trim,9,1);
 dot(-3,-20,trim,7,2);dot(-2,-20,peach,5,2);
 if(!back){dot(0,-17,'#f0b656',1,2);dot(-4,-10,'#5379a1',9,1)}
 oval(0,-28,11,10,p[0]);oval(0,-28,10,9,p[2]);
 dot(-10,-31,p[0],21,11);dot(-9,-31,p[2],19,10);
 if(!back){
  oval(1,-26,8,7,skin);oval(1,-26,8,6,peach);
  dot(-5,-25,peach,13,5);dot(-3,-21,peach,9,2);
  for(let x of [-3,5]){
   dot(x-1,-28,'#773c3d',3);dot(x,-26,black,2,blink?1:4);if(!blink)dot(x,-26,'#fffde7');
   dot(x-1,-22,'#ff9474',3)
  }
  dot(1,-21,'#ac5345',2);
  for(let i=-9;i<=9;i++){
   let y=R(-32+abs(i-2)*.65);
   dot(i,-33,p[1],1,y+35);dot(i,-33,p[2],1,y+34)
  }
 }else{oval(0,-21,9,9,p[1]);oval(0,-24,9,9,p[2]);for(let x=-6;x<=6;x+=4)dot(x,-23,p[1],1,8)}
 for(let i of [-1,1]){
  let x=i===1?9:-10;
  dot(x,-29,p[0],3,14);dot(x,-30,p[1],2,14);dot(x,-30,p[2],2,10);dot(x,-28,p[3],1,5);
  dot(x+(i===1?-1:2),-24,p[1],1,9)
 }
 line(-7,-33,-2,-35,p[3],2);dot(-5,-33,p[4],3);dot(4,-34,p[3],3,2);
 if(mom){
  oval(0,-34,10,5,black);oval(0,-34,9,4,'#314444');dot(-10,-34,'#526762',20,3);
  dot(-8,-31,black,22,3);dot(-8,-31,'#607775',21,2);dot(2,-36,cream,3,3)
 }
 g.restore()
}
const coats={
 Hana:['#713b2a','#ba5d2b','#f1933c','#ffd17b',white],
 Mia:['#151424','#242032','#39364a','#605c63','#e8a053'],
 Oli:['#392128','#6e362a','#915138','#bd7646',white],
 'Mr. Mustache':['#38232a','#633f35','#966746','#c0885a','#ffeac5'],
 Brute:['#493533','#817369','#bca990','#e6d5b0',white],
 'Little Foot':['#412525','#713c24','#a95b28','#ec9545',white],
 Nibbles:['#151927','#282533','#383748','#55546a',white]
};
// Share Bogie's yellow coat and face between his nap and his snow days.
const husky={outline:'#57372c',gold:'#e3a647',sunlit:'#ffd573',ruff:'#fff9e5',shade:'#ddc9a0'};
function restingHusky(t,blink,petTime){
 const {outline,gold,sunlit,ruff,shade}=husky;
 const awake=clamp(min((1.6-petTime)*5,petTime*3),0,1);
 const wag=R(awake*(3+3*sin(t*14)));
 oval(-14,-5-wag,7,4,outline);oval(-14,-5-wag,6,3,ruff);
 oval(-12,-6-wag,5,2,sunlit);
 const rise=R(.55+.54*sin(2*t));
 oval(-4,-8,13,7+rise,outline);oval(-4,-8,12,6+rise,gold);
 oval(-3,-11-rise,10,3,sunlit);oval(-5,-4,10,3,shade);
 oval(-11,-6,5,5,'#c38842');oval(-12,-7,4,4,gold);
 oval(5,-8,7,7,outline);oval(5,-8,6,6,ruff);
 for(const x of [6,13]){
  oval(x,-2,7,3,outline);oval(x,-2,6,2,shade);oval(x+1,-3,5,1,ruff);
  dot(x+4,-2,ruff,2,2)
 }
 huskyHead(10,-9-R(awake*6),blink,awake>.4,false)
}
function huskyHead(x,y,blink,awake,playing){
 const {outline,gold,sunlit,ruff}=husky;
 g.save();g.translate(x,y);
 for(const x of [-6,4]){
  poly(outline,[x-3,-3],[x-2,-12],[x+4,-4]);
  poly(sunlit,[x-2,-4],[x-1,-9],[x+2,-4]);
  dot(x-1,-7,'#b97854',2,3)
 }
 oval(0,0,9,7,outline);oval(0,0,8,6,sunlit);
 oval(-1,-2,7,4,gold);oval(0,2,8,4,ruff);oval(2,-1,2,4,ruff);
 oval(6,3,5,3,outline);oval(6,3,5,2,ruff);dot(9,1,black,3,3);
 for(const x of [-3,5]){
  dot(x-1,-3,ruff,3,2);
  dot(x-1,0,black,3,1);
  if(awake&&!blink)dot(x,0,black,2,2)
 }
 dot(5,5,outline,4);
 if(playing){
  dot(4,5,outline,5,3);dot(5,6,'#ed6972',3,3);dot(5,6,'#ffa6a0',2)
 }
 g.restore()
}
function animal(name,walk,t,blink,petTime=0,nibbling=false,sniffing=false){
 if(name==='Bogie'){
  if(snowing())return playingHusky(0,blink,{mode:'pause',elapsed:0},0);
  return restingHusky(t,blink,petTime)
 }
 let p=coats[name],cat=name==='Mr. Mustache',shiba=name==='Hana',goat=['Brute','Little Foot','Nibbles'].includes(name);
 let h=goat?16:cat?8:11,w=goat?12:cat?8:10;
 let dark=p[0],light=p[4],wag=R(sin(t*5)*2);
 for(let i of [-1,1])for(let j of [-1,1]){
  let x=R(i*w*.68)+j*2+R(walk*i*j*2),y=R(walk*i*j)+j-1;
  dot(x-2,-h,dark,5,h+y+1);dot(x-1,-h,p[1],3,h+y-1);dot(x-1,y-4,goat?p[2]:light,3,4);
 }
 g.save();g.translate(0,-h-R(abs(walk)));
 if(shiba){
  oval(-10,-5,5,5,dark);oval(-10,-5,4,4,p[3]);oval(-9,-4,3,3,light);dot(-11,-6,p[2],4,2);dot(-10,-6,light,2)
 }else if(goat){line(-10,-3,-14,-9,dark,3);dot(-14,-8,white,2,4)}
 else{
  for(let i=0;i<12;i++){
   let y=R(-i*i*.062+wag*i/10);dot(-w-i,y,dark,4,5);dot(-w-i,y+1,cat&&i%5<2?p[1]:p[2],3,3)
  }
 }
 oval(0,0,w+1,7,dark);oval(0,0,w,6,p[1]);oval(0,-1,w,5,p[2]);oval(1,3,w-3,2,light);
 if(goat||name==='Oli'){
  dot(-4,-6,light,goat?8:4,12);dot(-5,-4,light,3,4);dot(1,0,light,5,6);
  if(name==='Little Foot')dot(-8,-6,p[1],15,2)
 }else if(cat)for(let x of [-6,-2,2])dot(x,-5,dark,2,4);
 else dot(-5,-5,p[3],7);
 g.translate(w-2,sniffing?R(3+sin(t*13)*1.5):nibbling?R(4+sin(t*6)*3):goat?-9:-5+R(sin(t*2.4)*.65));
 if(!goat&&!cat){dot(-5,4,ink,11,4);dot(-4,5,shiba?'#f74778':'#48a79b',9,2);dot(1,6,'#ffd441',2,2)}
 if(goat){
  for(let i of [-1,1]){
   line(i*3,-5,i*6,-12,dark,3);line(i*3,-6,i*6,-11,'#e7bd87',2);
   oval(i*7,-3,4,2,dark);dot(i*7-2,-4,p[3],5,2)
  }
  dot(-1,4,dark,5,8);dot(0,5,p[3],3,6);dot(0,11,p[1],1,3)
 }else for(let i of [-1,1]){
  let floppy=name==='Mia'||name==='Oli';
  let a=[i*8,floppy?-1:-10],b=[i*2,-5],c=[i*8,floppy?-7:0];
  poly(dark,a,b,c);dot(i*6-1,-6,floppy?p[1]:'#ec916a',2,4)
 }
 oval(0,0,cat?7:8,7,dark);oval(0,0,cat?6:7,6,p[2]);
 if(cat)for(let i of [-3,0,3])dot(i,-6,p[0],1,4);
 if(name==='Oli'||goat)dot(0,-5,white,2,8);
 if(shiba)oval(0,3,6,3,light);
 for(let x of [-4,4]){
  if(!cat&&!goat)dot(x-1,-3,light,3,1);
  dot(x-1,-1,cat?'#e6d56e':black,cat?3:2,blink?1:3);
  if(cat)dot(x,-1,black,1,3);
  if(!blink&&!cat)dot(x-1,-1,white)
 }
 oval(1,3,goat?3:4,2,light);dot(0,2,black,3,2);dot(1,4,black);
 if(cat){dot(-3,3,'#fffced',3,2);dot(3,3,'#fffced',3,2);dot(-9,3,cream,4);dot(6,3,cream,4)}
 if(!goat&&!cat&&sin(t*2)>0)dot(1,5,'#f37777',2,2);
 g.restore()
}
function hen(i,walk,t){
 let p=[['#333243','#706879',white],['#832f26','#bb502d','#ed9a45'],['#b38059','#ecc78e',white],['#322632','#54403a','#ed9c39']][i%4];
 for(let x of [-3,2])dot(x,-5,'#d07824',2,5+R(walk*x/2));
 g.save();g.translate(0,-8-R(abs(walk)));
 oval(-6,-3,3,4,ink);oval(-6,-3,2,3,p[1]);oval(0,0,7,6,ink);oval(0,0,6,5,p[1]);
 oval(-1,0,4,3,p[0]);for(let j=0;j<9;j++)dot(-5+j%3*3+(j%2),-3+floor(j/3)*2,p[2],2);
 g.translate(5,sin(t*3+i)>0.64?1:-5);
 dot(-2,-6,'#ab2325',6,4);dot(0,-7,'#ff4c34',3,4);oval(0,0,4,4,ink);oval(0,0,3,3,p[1]);dot(1,-2,black,2,2);
 dot(3,0,'#ffcb33',4,2);dot(2,2,'#ee3628',2,3);g.restore()
}
function heart(x,y){
 for(let [i,row] of ['0110110','1221221','1232221','1222221','0122210','0012100','0001000'].entries())
 for(let j=0;j<row.length;j++)if(+row[j])dot(x+j*2-7,y+i*2,['',ink,'#ff4f69',white][+row[j]],2,2)
}
