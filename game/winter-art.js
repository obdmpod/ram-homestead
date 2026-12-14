// Keep the summer art intact. Tint only the static ground, roof and oak crowns,
// once per shared sprite, so the walkable paths and shadows still line up.
const winterCache=new WeakMap();
function winterSprite(source){
  if(winterCache.has(source))return winterCache.get(source);
  const {width:w,height:h}=source;
  const c=canvas(w,h),ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(source,0,0);
  const ground=source===background,roof=source===props.find(p=>p.house).sprite;
  // Work in strips to bound temporary memory on phones.
  for(let y=0;y<h;y+=128){
    const strip=ctx.getImageData(0,y,w,min(128,h-y)),pixels=strip.data;
    for(let i=0;i<pixels.length;i+=4){
      if(!pixels[i+3])continue;
      const r=pixels[i],v=pixels[i+1],b=pixels[i+2];
      if(ground){
        if(v>r&&v>b+12){
          pixels[i]=v+8;pixels[i+1]=v*.79+69;pixels[i+2]=v*.51+142
        }else if((r===255&&v>=191&&b<110)||(r===244&&v===158&&b===41)){
          pixels[i]=207;pixels[i+1]=229;pixels[i+2]=250
        }else if(r>180&&v>133&&r>v+15&&b>70){
          // Compacted, warm-toned walking paths.
          pixels[i]=r*.67+51;pixels[i+1]=v*.6+83;pixels[i+2]=b*.5+128
        }
      }else if(roof){
        if(b>v&&v>r){pixels[i]=r+118;pixels[i+1]=v+123;pixels[i+2]=b+118}
      }else if(v>r&&v>b){
        if(v>135){
          pixels[i]=v*.97+49;pixels[i+1]=v*.59+121;pixels[i+2]=v*.36+176
        }else if(v>88){
          pixels[i]=v*.85+14;pixels[i+1]=v*.84+54;pixels[i+2]=v*.64+104
        }else{
          pixels[i]=r*.7;pixels[i+1]=v;pixels[i+2]=b+23
        }
      }
    }
    ctx.putImageData(strip,0,y)
  }
  winterCache.set(source,c);
  return c
}
function snowfall(){
  // Three depths drift at different wind speeds in front of the camera.
  for(let i=0;i<W*H/475;i++){
    const layer=i%3,speed=15+layer*12+i%7;
    const u=i*137.3+time*(4+layer)+sin(time*.96+i)*7+ox*(.64+layer*.19);
    const v=i*93.7+time*speed+oy*(.64+layer*.19);
    const x=((u%(W+8)+W+8)%(W+8))-4,y=((v%(H+8)+H+8)%(H+8))-4;
    if(layer===2)dot(x-1,y,'#7496c974',3,3);
    dot(x,y,layer===0?'#ffffffad':'#ffffff',layer===2?2:1,layer===2?2:1);
    if(i%13===0){
      dot(x-2,y,'#6683b263',5,2);dot(x-1,y-2,'#6683b263',2,5);
      dot(x-2,y,white,5);dot(x,y-2,white,1,5)
    }
  }
}
function twinkle(x,y,size,color){
  dot(x-size,y,color,size*2+1);dot(x,y-size,color,1,2*size+1);
  dot(x-1,y-1,white,3,3)
}
function snowOrb(x,y,r){
  oval(x,y,r,r,'#40547a');
  oval(x,y,r-1,r-1,'#9abfdf');
  oval(x-1,y-1,r-2,r-2,'#d1eeff');
  oval(x-1,y-2,r-3,r-3,'#f8fcff');
  dot(x-r*.55,y-r*.5,white,r*.7,2);
  dot(x+r*.53,y+r*.26,'#b6d5e9',2,2);dot(x-2,y+r*.65,'#eafaff',3)
}
function holly(x,y){
  for(let d of [-1,1]){
    poly('#0f433c',[x,y],[x-7,y+d*7],[x-8,y+d*4],[x-14,y+d*5],[x-12,y],[x-15,y-d*2],[x-6,y-d*3]);
    line(x-11,y+d*2,x-1,y,'#6cb767',2)
  }
  for(const [dx,dy] of [[-3,-2],[-4,2],[0,1]]){
    oval(x+dx,y+dy,2,2,'#941b32');dot(x+dx-1,y+dy-1,'#fd4843',3,3);dot(x+dx-1,y+dy-1,cream)
  }
}
function drawWinterItems(){
  for(const item of winterItems()){
    if(dist(bele,item)>146)continue;
    const [x,y]=iso(item.u,item.v);
    if(x+ox<-24||x+ox>W+24||y+oy<-10||y+oy>H+35)continue;
    const h=y-14+R(2*sin(time*3));
    const cone=item===pinecone;
    oval(x,y,12,3,'#22355c44');
    glow(x,h,28,cone?'#ffdf50ee':'#26bbffdd',.8);
    oval(x,h,14,14,'#633535');oval(x,h,13,13,'#ffcf62');oval(x,h,11,11,cone?'#fff2bb':'#4273a3');
    if(cone){
      g.save();g.translate(x,h+1);g.scale(1.55,1.55);drawFind('pinecone',0,0);g.restore();
      holly(x+9,h-8)
    }else snowOrb(x,h,item.r);
    for(const d of [-1,1])twinkle(x+15*d,h+9*d,3+R(sin(4*time+d)),cone?'#fff254':'#6aa2dc')
  }
}
const fir={x:-16,y:52},bulbs=['#ff3348','#ffd644','#41e3ed','#ff89ce','#ffc349'];
function present(x,y,w,h,color,ribbon){
  dot(x,y-h,ink,w,h);dot(x+1,y-h+1,color,w-2,h-2);
  dot(x-1,y-h,ink,w+2,5);dot(x,y-h+1,color,w,3);
  dot(x+w/2-1,y-h,ribbon,3,h-1);
  for(const d of [-1,1])oval(x+w/2+d*3,y-h-1,3,2,ribbon)
}
function drawFir(){
  oval(0,1,41,10,'#40658a60');
  dot(-5,-32,'#563033',11,34);dot(-2,-31,'#97522f',5,32);
  // Layer scalloped boughs from the bottom up, with blue shadows below each snowy edge.
  for(let i=0;i<4;i++){
    const y=-13-i*20,w=39-i*7;
    poly('#0e3a39',[-w,y],[0,y-38],[w,y],[0,y+6]);
    for(let j=-w;j<=w;j+=3){
      const q=abs(j)/w,k=R(sin(j*7+i)*2),h=y-34+R(q*26);
      const end=y+3-R(q*6)+k;
      dot(j,h,'#103934',3,end-h+3);
      dot(j,h,j<0?'#1b6550':'#238057',3,end-h);
      dot(j,h,'#48945e',2,max(1,end-h-4));
      dot(j,h,'#8dc1d7',3,5+k);dot(j,h,'#fffcf4',3,3+k)
    }
    const width=w-8;
    for(let j=-width;j<=width;j++){
      const v=y-11+R(4*cos(j*3.14/width));
      dot(j,v,'#bf6626',1,3);dot(j,v,'#ffdb66',1,2)
    }
    for(let j=-width;j<=width;j+=11){
      const v=y-8+R(4*cos(j*3.14/width));
      oval(j,v,3,3,'#60303d');oval(j,v,2,2,bulbs[(j+width+i)%5]);dot(j-1,v-1,white)
    }
  }
  for(const [s,c] of [[11,'#ae5627'],[9,'#ffcc35'],[5,'#fff4a2']]){
    const pts=Array.from({length:10},(_,i)=>{
      const r=i%2?s*.48:s;
      return [R(r*sin(i*Math.PI/5)),-108-R(r*cos(i*Math.PI/5))]
    });
    for(let i=0;i<10;i++)poly(c,[0,-108],pts[i],pts[(i+1)%10])
  }
  present(-34,4,17,15,'#c43441','#ffd567');present(-20,8,13,11,'#ffbf31','#b62234');
  present(10,7,19,16,'#236e70','#fff1b0');present(23,9,13,10,'#d8334c','#ffe169')
}
let firArt;
const [snowX,snowY]=iso(snowman.u,snowman.v);
function drawSnowman(parts,alive){
  const building=winter.building===null?9:time-winter.building;
  const drop=i=>alive?0:R(28*(1-smooth((building-i*.45)*2.6)));
  oval(0,0,20,5,'#3642755c');
  snowOrb(0,-12-drop(0),14);
  if(parts<2)return;
  if(alive){
    for(const d of [-1,1]){
      const y=-40+(d>0?R(5*sin(time*4)):7);
      path('#603d30',3,[d*6,-28],[d*17,-31],[d*23,y]);
      line(d*19,-33,d*25,y+5,'#603d30',2);line(d*21,y+2,d*20,y-3,'#603d30',2)
    }
  }
  snowOrb(0,-30-drop(1),11);
  if(parts<3)return;
  const nod=alive?R(sin(time*3)):0;
  g.save();g.translate(0,nod-drop(2));
  snowOrb(0,-46,10);
  if(alive){
    for(const y of [-30,-23,-14])oval(0,y,2,2,'#343046');
    dot(-10,-39,'#861c3a',21,6);dot(-10,-39,'#e33537',20,4);
    dot(5,-36,'#af2339',5,13);dot(4,-36,'#e83635',4,13);
    for(let y of [-27,-31])dot(4,y,'#ffbc40',6,2);
    for(const d of [-1,1]){
      dot(d*4-1,-49,'#2d2739',3,time%3<.13?1:4);
      dot(d*6-1,-44,'#fcac99',3,2);
      dot(d*4,-43,'#48323b',2,2)
    }
    dot(-2,-41,'#48323b',5,1);
    poly('#cd5226',[1,-47],[-9,-44],[1,-43]);dot(-4,-46,'#ff9c25',6,2);
    dot(-8,-65,'#272436',17,13);dot(-6,-64,'#484861',5,9);
    dot(-8,-57,'#a41d35',17,4);dot(-12,-54,'#252136',25,3);
    dot(-7,-66,'#f4fcff',15,2);holly(10,-56)
  }
  g.restore()
}
function addWinterScenery(shown){
  if(!firArt)firArt=paint(canvas(94,134),47,121,drawFir);
  if(abs(fir.x+ox-W/2)<W/2+48&&fir.y+oy>-15&&fir.y+oy<H+120)shown.push({z:fir.y,festive:()=>{
    g.save();
    if(bele.y<fir.y&&bele.y>fir.y-110&&abs(bele.x-fir.x)<34)g.globalAlpha=.36;
    g.drawImage(firArt,fir.x-47,fir.y-121);g.restore()
  }});
  if(!readyToBuild()||abs(snowX+ox-W/2)>W/2+58||snowY+oy< -30||snowY+oy>H+90)return;
  shown.push({z:snowY,festive:()=>{
    g.save();g.translate(snowX,snowY);
    if(bele.y<snowY&&bele.y>snowY-56&&abs(bele.x-snowX)<20)g.globalAlpha=.38;
    if(winter.built||winter.building!==null){
      const elapsed=time-winter.building;
      drawSnowman(winter.built?3:1+floor(elapsed/.45),winter.built||elapsed>1.45);
      if(!winter.built&&elapsed>1.4)for(let i=0;i<10;i++){
        const r=28+(elapsed-1.4)*30;
        twinkle(R(r*cos(i*.63)),R(r*sin(i*.63))-33,3,'#ffd455')
      }
    }else{
      snowOrb(-7,-8,10);snowOrb(8,-6,7);snowOrb(3,-18,6);twinkle(0,-31,4,'#ffc33d')
    }
    g.restore()
  }})
}
function holidayLights(houseVisible){
  if(!houseVisible)return;
  function light(x,y,i){
    const c=bulbs[i%bulbs.length],power=.76+.24*sin(time*3+i*7);
    glow(x,y,9,c+'d8',power);
    dot(x-1,y-1,c,3,4);dot(x,y,white,1,2)
  }
  for(let i=0;i<=20;i++){
    const x=-96+i*10,y=-66-R(x/2)+R(3*sin(i*.79)**2);
    dot(x,y-4,ink,1,4);light(x,y,i)
  }
  if(bele.y<fir.y&&bele.y>fir.y-110&&abs(bele.x-fir.x)<34)return;
  glow(fir.x,fir.y-108,28,'#ffb621cf',.85);
  twinkle(fir.x,fir.y-108,4+R(sin(time*3)*2),'#fff589');
  for(let i=0;i<4;i++)for(let j=0;j<5-i;j++){
    const x=fir.x+(j-(4-i)/2)*13;
    light(x,fir.y-27-i*19+R(4*cos(j+i)),i+j)
  }
}
function paintWinterIcons(){
  for(const c of $('christmasGreeting').querySelectorAll('canvas'))paint(c,0,0,()=>holly(22,11));
  paint($('winterIcon'),15,31,()=>{g.scale(.46,.46);drawSnowman(3,true)})
}
function paintWinterScene(){
  paint($('winterScene'),0,0,()=>{
    dot(0,0,'#28406b',180,48);
    for(let i=0;i<69;i++)dot(i*47%180,i*83%40,white,1+i%2);
    oval(143,12,8,8,'#fff1b2');oval(140,10,7,7,'#28406b');
    for(let i=0;i<24;i++){
      const x=i*9;
      poly('#183b48',[x-9,42],[x,11+i*13%19],[x+9,42])
    }
    oval(47,48,160,11,'#aed5ec');oval(141,49,114,10,'#f1fcff');
    g.save();g.translate(47,42);g.scale(.34,.34);drawFir();g.restore();
    g.save();g.translate(95,44);g.scale(.58,.58);drawSnowman(3,true);g.restore()
  })
}
