// Landmark anchors use ground units. Entries are walkable arrival points.
const places=[
 ['Main House',72,0],['Front Garden',264,0],['Rock Flower Bed',-60,161],
 ['Greenhouse',-206,224],['Fire Area',-535,664],['Goat Pen',-264,-233],
 ['Chicken Coop',42,-242],['Mulch & Driveway',-36,357],['Creek',603,0],
 ['Tree Swing',342,274],['Shed',48,-384]
];
const bounds={west:-738,east:780,north:-484,south:762};
const OX=1900,OY=1080,props=[],walls=[],background=canvas(OX*2,OY*2);
const barrier=(u,v,w,d)=>walls.push([u,v,u+w,v+d]);
function object(u,v,w,h,draw,depth=0,fade=false){
 let [x,y]=iso(u,v);
 h+=40;
 let sprite=typeof draw==='function'?paint(canvas(w,h),w/2,h-60,draw):draw;
 props.push({x,y,z:y+depth,sprite,fade,base:typeof draw==="function"?60:20})
}
function scatter(u,v,w,h,n,fn){
 for(let i=0;i<n;i++){let a=rand()*6.283,r=Math.sqrt(rand());fn(...iso(u+cos(a)*w*r,v+sin(a)*h*r),i)}
}
function shadow(u,v,w,h){let [x,y]=iso(u,v);oval(x-4,y,w,h,'#1e443944')}
const roses=['#ff5c66','#ffeac2','#ff89a3'],daisies=['#fffde0','#ffbf1b','#fff4af'];
function meadow(){
 dot(-OX,-OY,'#9ac84a',OX*2,OY*2);
 const patches=['#8dc046','#96c649','#a5ce4b','#aed34f','#a0cc49','#a8cd48'];
 for(let i=0;i<9900;i++)oval(jitter(OX),jitter(OY),20+rand()*65,8+rand()*24,pick(patches));
 for(let i=0;i<100000;i++){
  let x=jitter(1650),y=jitter(900),a=pick(['#bbd953','#91bc41','#c6df5d','#83b546','#b6d951','#9fc543']);
  dot(x,y,a,2+rand()*5,2);dot(x+4,y-1,a,2);dot(x-4,y+2,a,3)
 }
 for(let i=0;i<8500;i++){
  let x=jitter(1580),y=jitter(865);
  tuft(x,y,['#71a53d','#85b137','#d6e456','#eced76']);
  if(rand()<.18)for(let j=0;j<4;j++)dot(x+jitter(6),y+jitter(4),pick(['#fffad6','#ffdf53']),2,2)
 }
}
function trail(coords,r,gravel=false){
 let pal=gravel?['#ccb790','#e2cba7','#b59f80','#f3dbb4']:['#dda761','#f3c676','#cc934f','#ffdc8d'];
 for(let j=1;j<coords.length;j++){
  let [u,v]=coords[j-1],[a,b]=coords[j],n=hypot(a-u,b-v);
  for(let i=0;i<n;i+=3){
   let s=u+(a-u)*i/n,t=v+(b-v)*i/n,[x,y]=iso(s,t);
   oval(x,y,r*1.4+jitter(3),r*.72+jitter(2),pal[0]);
   oval(x,y,r*1.25+jitter(3),r*.61+jitter(2),pal[1]);
   scatter(s,t,r*1.3,r*1.3,18,(x,y)=>dot(x,y,pick(pal),rand()*5+1,2))
  }
 }
 for(let j=1;j<coords.length;j++){
  let [u,v]=coords[j-1],[a,b]=coords[j],n=hypot(a-u,b-v);
  for(let i=0;i<n;i++){
   let t=rand();scatter(u+(a-u)*t,v+(b-v)*t,r,r,gravel?8:3,(x,y)=>dot(x,y,pick(pal),rand()*4+1,rand()*1.6+1))
  }
 }
}
function fence(u,v,a,b,mesh=false){
 let n=Math.ceil(hypot(a-u,b-v)/26),du=(a-u)/n,dv=(b-v)/n;
 // Keep diagonal sections of the chicken run close to the visible rails.
 let segments=du&&dv?Math.ceil(hypot(a-u,b-v)/5):1;
 for(let k=0;k<segments;k++){
  let x=(a-u)/segments,y=(b-v)/segments;
  barrier(u+x*k+min(x,0)-2,v+y*k+min(y,0)-2,abs(x)+4,abs(y)+4)
 }
 for(let i=0;i<n;i++){
  let U=u+i*du,V=v+i*dv;
  object(U,V,80,60,()=>{
   for(let z of [7,18]){
    rail(timber[0],4,[0,0,z],[du,dv,z]);rail(timber[2],2,[0,0,z],[du,dv,z]);rail(timber[3],1,[0,0,z+1],[du,dv,z+1])
   }
   if(mesh)for(let k=0;k<1;k+=.2)rail('#50393493',1,[du*k,dv*k,2],[du*k,dv*k,17]);
   for(let k of (i===n-1?[0,1]:[0]))block(du*k-2,dv*k-2,4,4,24,'#ffd181','#b96e3e','#784332');
   tuft(0,1)
  },(du+dv)/4);
 }
}
const porchSize=50, porchRise=3;
function porchHeight(u,v){
 return u>=0&&u<=porchSize&&abs(v)<=porchSize/2?porchRise:0
}
function frontPorch(){
 const s=porchSize,r=s/2,h=porchRise;
 floorTile(1,-r+1,s+1,s+1,0,'#47392455');
 block(0,-r,s,s,h,'#eee9dc','#c8c1af','#aaa597');
 // Soft shade at the threshold, fine aggregate and a sunlit concrete edge.
 floorTile(0,-r,5,s,h,'#ddd7c9');
 floorTile(0,-r,2,s,h,'#c7c0b2');
 // Keep the same 47 random samples as the previous porch so the woods stay put.
 for(let i=0;i<47;i++){
  const n=floor(rand()*(s-7)*(s-4));
  dot(...iso(5+n%(s-7),2-r+floor(n/(s-7)),h),i%3?'#dfdacf':'#fffaf0',i%4?1:2)
 }
 rail('#fffdf5',1,[0,r,h],[s,r,h],[s,-r,h]);
 rail('#948d80',1,[0,r,0],[s,r,0],[s,-r,0])
}
function house(){
 barrier(-120,-98,120,196);
 face('#35473d55',[-155,-92],[-6,-98],[0,97],[-160,123]);
 planks(-171,-92,51,184,5);
 for(let v of [-82,82])object(-161,v,50,62,()=>pot(0,0));
 for(let v of [51,66])object(-158,v,64,70,()=>{
  planks(-7,-6,14,12,10);
  for(let k=-5;k<=5;k+=3)rail(timber[0],2,[-8,k,10],[-12,k,25])
 });
 frontPorch();
 object(0,98,430,339,()=>{
  cabin(120,196,72,65,'home');
  for(let t of [38,158]){
   block(0,-t-18,8,36,25,'#77472f','#945033','#63392c',18);
   for(let i=-14;i<=14;i+=7)bush(t+i+6,3-(t+i)/2-27,7,4,leaf,roses)
  }
  for(const v of [-20,20])pot(...iso(8,v-98,porchRise),7);
 },-100,true);
 props.at(-1).house=true;
 for(let v of [-76,-53,58,83]){
  let [x,y]=iso(12,v);shadow(12,v,24,9);bush(x,y-6,18,11,leaf,v===58?daisies:roses)
 }
 for(let i=0;i<7;i++){
  let [x,y]=iso(42+17*i,jitter(3));
  if(42+17*i<porchSize)continue;
  oval(x,y,10,5,'#a88055');oval(x,y-1,9,4,'#e5c790');dot(x-5,y-3,'#ffdf9f',11,2)
 }
 barrier(-122,99,123,34);
 let [x,y]=iso(-61,114);floorTile(-121,99,121,31,0,'#84573b');
 for(let i=0;i<19;i++){let u=-123+i*7;rock(...iso(u,132+jitter(3)),6+jitter(1))}
 for(let i=0;i<29;i++){let u=-118+rand()*115;bush(...iso(u,112+jitter(9)),7,5,leaf,pick([roses,daisies,['#cca4f9','#9784ea']]))}
 object(-84,123,90,80,()=>{
  dot(-2,-30,'#5c322c',4,30);
  const red=['#622035','#922947','#b93543','#e95646','#f58a54'];
  bush(0,-32,20,12,red);bush(-12,-24,11,8,red);bush(14,-26,11,7,red)
 });
 object(-12,111,55,65,()=>{
  dot(-9,-23,'#252d38',19,23);oval(0,0,9,4,'#232a32');oval(0,-23,9,4,'#515868');dot(5,-21,'#494758',2,20);
  oval(0,-25,5,2,'#252831')
 })
}
const greensBeds=[];
function garden(){
 floorTile(166,-130,266,260,0,'#aa7144');
 for(let i=0;i<6000;i++)dot(...iso(166+rand()*266,-130+rand()*260),pick(['#885635','#cc8847','#ecaf61']),rand()*4+1,2);
 trail([[165,0],[424,0]],17);trail([[273,-117],[273,113]],12);
 // Oli's pink pool just off the garden path.
 let [x,y]=iso(118,-72);
 oval(x,y,20,11,'#b44957');oval(x,y-3,20,10,'#ff869c');oval(x,y-3,17,8,'#528ea4');oval(x,y-2,16,7,'#75d7dc');
 dot(x-10,y-2,'#daf4df',8);dot(x+4,y+1,'#daf4df',6);
 for(let v of [-130,130])fence(166,v,432,v,true);
 fence(432,-130,432,-26,true);fence(432,26,432,130,true);
 for(let side of [-1,1])fence(166,side*25,166,side*130,true);
 // Rose-covered entrance arch
 for(let side of [-1,1]){
  object(166,side*25,100,110,()=>{
   rail(timber[0],5,[0,0,0],[0,0,33],[0,-side*9,45],[0,-side*25,48]);
   rail(timber[3],2,[0,0,0],[0,0,33],[0,-side*9,45],[0,-side*25,48]);
   for(let k=0;k<6;k++)bush(side*k*5,(-side*k*2.5)-34-min(14,k*6),6,4,leaf,roses)
  },0,true);
  for(let i=0;i<8;i++){let v=side*(35+i*12);object(158,v,45,75,()=>{bush(0,0,10,5,leaf,daisies);sunflower(0,0,27+jitter(6))})}
 }
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){
  let u=[189,232,301,362][i],v=j===0?-108:32;
  barrier(u,v,25,76);
  object(u,v,200,110,()=>{
   block(0,0,25,76,6,'#643b2a','#b56639','#83472b');
   rail('#ffd181',2,[0,0,6],[25,0,6],[25,76,6],[0,76,6],[0,0,6]);
   for(let a=0;a<6;a++)for(let b=0;b<2;b++){
    let [x,y]=iso(6+12*b,7+12*a,10);
    bush(x,y,8,5,leaf);
    if(i===0&&j===0)sunflower(x,y,15+jitter(4));
    else if(i===2||i===0){for(let t=0;t<4;t++)flower(x+jitter(6),y+jitter(4),pick(i===2?['#ee3924','#ff7029']:roses))}
    else if(i===3){oval(x,y,6,5,'#e26418');oval(x+1,y-1,3,4,'#ffa714');dot(x,y-6,'#438238',2,3)}
    else tuft(x,y,forest[1],2)
   }
  },23)
  // Keep the original seeded scenery sequence. The two leafy beds get
  // their own changing sprites once the saved garden has been loaded.
  if(i===1)greensBeds.push({u,v,sprite:props.at(-1).sprite,name:j?'Spinach':'Kale'})
 }
 object(-238,244,300,230,()=>cabin(90,123,45,33,'glass'),-42,true);
 barrier(-328,121,90,123);
 for(let i=0;i<5;i++)object(-321+i*19,253,52,70,()=>pot(0,0))
}
function animalsYard(){
 for(let v of [-420,-147])fence(-437,v,-184,v);
 fence(-437,-420,-437,-147);fence(-184,-420,-184,-286);fence(-184,-224,-184,-147);
 object(-328,-290,260,235,()=>cabin(78,99,43,28,'goat'),-38,true);barrier(-406,-389,78,99);
 for(let [u,v] of [[-388,-200],[-280,-364],[-235,-350],[-367,-186]]){
  barrier(u,v,20,18);
  object(u,v,90,80,()=>{
   block(0,0,20,18,15,'#ffdb68','#eca633','#c38231');
   for(let t of [4,15])rail('#88552c',2,[t,0,15],[t,18,15],[t,18,0]);
   for(let j=0;j<9;j++)dot(jitter(10),jitter(5)-8,'#fff1a2',3)
  })
 }
 // Shed and the curved chicken run above the front of the house.
 object(83,-396,250,235,()=>cabin(70,75,47,31,'shed'),-33,true);
 barrier(13,-471,70,75);
 object(146,-242,250,235,()=>cabin(65,86,40,24,'coop'),-31,true);barrier(81,-328,65,86);
 planks(101,-242,24,34,3);
 const run=[[20,-177],[-21,-191],[-49,-226],[-50,-288],[-23,-334],[30,-354],[107,-354],[163,-328],[185,-283],[183,-227],[151,-180],[87,-165]];
 for(let i=1;i<run.length;i++)fence(...run[i-1],...run[i],true);
 for(let i=0;i<140;i++)dot(...iso(38+jitter(65),-265+jitter(57)),'#f4cc55',3,2);
}
function driveway(){
 trail([[-163,123],[-162,251],[-150,339],[-122,356],[146,358]],36,true);
 for(let u of [-79,63]){
  let [x,y]=iso(u,437);
  oval(x,y,58,29,'#825033');oval(x,y-10,48,29,'#965837');
  for(let i=0;i<600;i++){let a=rand()*6.28,r=rand();dot(x+cos(a)*r*48,y+sin(a)*r*28-10,pick(['#c47842','#673a2b','#ab6442']),4,2)}
  barrier(u-30,411,57,49)
 }
 object(-39,413,80,85,()=>{
  line(-11,0,12,-36,ink,3);line(-10,0,13,-36,'#df994b',2);oval(-9,-3,6,5,'#69737a');dot(9,-37,ink,10,3)
 });
 props.at(-1).shovel=true;
 for(let i=0;i<3;i++)object(-146-i*10,413,120,110,()=>{
  block(0,0,9,38,12,'#ce8744','#84492a','#a45933');oval(-34,20,6,6,ink);oval(-34,20,5,5,'#ffc675')
 })
}
// Three times the original offset (-104,154.5) from the greenhouse center.
const fire=[-595,646];
function fireArea(){
 let [x,y]=iso(...fire);
 oval(x,y,58,29,'#bd8650');oval(x,y,36,18,'#734636');oval(x,y,27,13,'#453839');
 for(let i=0;i<18;i++)rock(x+35*cos(i*.349),y+17*sin(i*.349),6+jitter(1));
 for(let d of [-1,1]){line(x-13,y+5*d,x+11,y-5*d,ink,6);line(x-13,y+5*d,x+11,y-5*d,'#a2532e',3)}
 barrier(fire[0]-19,fire[1]-19,38,38);
 for(let [du,dv] of [[-60,-39],[55,-16],[0,-60]]){
  const u=fire[0]+du,v=fire[1]+dv;
  object(u,v,110,90,()=>{
   for(let j of [-14,15])block(-4,j,9,5,11,timber[1],timber[0],ink);
   planks(-7,-19,15,38,13)
  });barrier(u-7,v-19,15,38)
 }
}
function woods(){
 const trees=Array.from({length:10},(_,i)=>paint(canvas(162,205),81,185,()=>tree(46+jitter(10),forest[i%3])));
 function oak(u,v,edge){
  let [x,y]=iso(u,v);oval(x-20,y+2,60,25,'#1c513738');
  for(let i=0;i<20;i++)oval(x-22+jitter(46),y+jitter(18),10,5,'#1f523520');
  object(u,v,0,0,pick(trees),0,true);
  props.at(-1).tree=true;
  if(!edge)barrier(u-7,v-7,14,14)
 }
 for(let i=-870;i<935;i+=42)for(let j=-626;j<916;j+=42){
  if(i>bounds.west-16&&i<bounds.east+16&&j>bounds.north-16&&j<bounds.south+16)continue;
  if(abs(i-creekCenter(j))<creekWidth(j)+25)continue;
  oak(i+jitter(10),j+jitter(10),true)
 }
 // Keep a clear walking corridor to the fire and a strip of open meadow on each bank.
 for(let u=-703;u<774;u+=71)for(let v=-450;v<755;v+=73){
  let a=u+jitter(19),b=v+jitter(21);
  if(a>-470&&a<476&&b<492)continue;
  if(abs(a-creekCenter(b))<creekWidth(b)+50||abs(b)<88&&a>434)continue;
  if(a<-180&&abs(a+b-22)<93||hypot(a-fire[0],b-fire[1])<152)continue;
  if(abs(b-560)<36&&a>-389&&a<490)continue;
  if(rand()<.59)oak(a,b,false);
  else object(a,b,90,85,()=>bush(0,-5,16,10,forest[1],pick([daisies,roses,null])))
 }
 for(let a of [[-189,76],[-355,119],[-330,71],[-275,468],[-194,467],
  [-326,19],[-414,100],[-353,161],[-399,204],[-124,-171],[-145,-380],[-119,-364],
  [205,-429],[258,-318],[264,-217],[8,-124],[153,214],[195,282],[50,248],[280,324],[365,219],
  [399,336],[430,-197],[384,-322],[396,-393],[228,414],[-228,434],[-441,198]])oak(...a,false);
 for(let i=0;i<165;i++){
  let u=jitter(485),v=jitter(485);
  if(max(abs(u),abs(v))<435&&!(v>230&&u>212)&&!(u<-360&&v>183&&v<240))continue;
  if(v>382&&u>-180&&u<330||u>430&&abs(v)<42||u<-200&&abs(u+v-22)<50)continue;
  object(u,v,90,85,()=>{bush(0,-6,16+jitter(6),11,leaf,pick([null,roses,daisies]));tuft(12,0)})
 }
 for(let [u,v] of [[-300,-35],[-280,-83],[-250,-14],[80,82],[102,110],[117,-96],[10,173],[68,194],[-187,-91],[-228,99],[288,-158],[258,169],[-50,-212],[131,-199],[-202,-116],[-147,171],[27,110],[200,184],[-378,96],[-86,-269]]){
  scatter(u,v,26,19,17,(x,y)=>{tuft(x,y);flower(x,y-3,pick(daisies))})
 }
}
paint(background,OX,OY,()=>{
 meadow();
 trail([[31,0],[108,0],[172,0]],14);
 trail([[87,0],[78,80],[44,169],[-154,171]],13);
 trail([[85,0],[85,-74],[70,-155],[47,-199],[43,-276]],11);
 trail([[64,-150],[-56,-144],[-116,-221],[-170,-254],[-225,-255]],11);
 trail([[-160,223],[-215,239],[-252,291],[-343,362],[-396,400],[-421,471],[-489,507],[-545,595],[-535,664]],11);
 trail([[-474,507],[-339,551],[-100,562],[78,551],[266,576],[401,547],[493,400],[468,217],[478,0]],8);
 trail([[427,0],[469,1],[535,0]],14);
 trail([[667,0],[718,0],[753,19]],12);
 for(let i=0;i<210;i++){
  let a=jitter(730),b=jitter(618)+100;
  if(abs(a)<455&&b<455||a>483||abs(a+b-22)<28&&a<-150)continue;
  scatter(a,b,27,18,12,(x,y)=>{tuft(x,y);flower(x,y-3,pick(daisies))})
 }
 trail([[-145,-241],[-205,-110],[-202,9],[-183,121],[-147,171]],10);
 driveway();house();garden();animalsYard();fireArea();creekBed();woods();
 object(-306,-260,66,70,()=>{rock(0,0,15);rock(-14,1,6);tuft(12,4)},-9);
 for(let v of [-329,-315,-302])object(-192,v,48,68,()=>bush(0,-4,10,6,leaf,daisies));

});
