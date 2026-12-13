// The creek follows the far fence. Use the same bank function for painting,
// collision, ambient sound, ripples and the drifting leaves.
const bridge={start:520,end:686,half:27};
const creekCenter=v=>603+31*sin(v*.018)+13*sin(v*.036);
const creekWidth=v=>39+6*cos(v*.041)+4*sin(v*.083);
function inWater(u,v,pad=0){
  if(u<480||abs(v)<bridge.half-pad)return false;
  return abs(u-creekCenter(v))<creekWidth(v)+pad
}
function creekBed(){
  // Paint nested ribbons. Adjacent quadrilaterals share both endpoints.
  for(const [r,color] of [[19,'#7ba237'],[13,'#ae8c53'],[9,'#e4c47a'],[4,'#80684a'],
     [0,'#419d8a'],[-4,'#83dac0'],[-9,'#48b7ad'],[-15,'#2599a2'],[-23,'#24899b']]){
    for(let v=-720;v<990;v+=3){
      let a=creekCenter(v),b=creekCenter(v+3),w=creekWidth(v)+r,h=creekWidth(v+3)+r;
      face(color,[a-w,v],[a+w,v],[b+h,v+3],[b-h,v+3])
    }
  }
  for(let v=-600;v<910;v+=2){
    let u=creekCenter(v);
    for(let i=0;i<2;i++){
      let [x,y]=iso(u+jitter(creekWidth(v)-5),v);
      dot(x,y,pick(['#b2f2cb84','#96e7da85','#007c905e']),2+rand()*7);
      dot(x+4,y-1,'#8beddc88',3)
    }
    if(abs(v)<32)continue;
    for(const d of [-1,1]){
      const bank=u+d*(creekWidth(v)+jitter(6)+6);
      const [x,y]=iso(bank,v);
      dot(x,y,pick(['#c49255','#ffdf91','#916942']),5,2);
      if(rand()<.15)rock(x,y,3+R(rand()*6));
      if(rand()<.65)tuft(...iso(bank+12*d,v),leaf,1+R(rand()));
      if(rand()<.095){
        const [a,b]=iso(bank+d*9,v);
        for(let j=0;j<5;j++){
          const dx=jitter(7),height=8+rand()*13;
          line(a+dx,b,a+dx+2,b-height,'#48682c',2);
          dot(a+dx+2,b-height-3,'#934525',3,7);dot(a+dx+2,b-height-3,'#e89c43',1,6)
        }
      }
    }
    if(rand()<.035){
      const [x,y]=iso(u+jitter(24),v);
      oval(x,y+3,10,3,'#baf0c9');rock(x,y,8)
    }
    if(rand()<.06){
      const [x,y]=iso(u+pick([-1,1])*(creekWidth(v)-10),v);
      oval(x,y,6,3,'#226c4c');oval(x,y-1,5,2,'#74bd50');
      if(rand()<.5)flower(x,y-3,'#ffa1ba')
    }
  }
  const {start,end,half}=bridge;
  floorTile(start-4,-half+8,end-start,2*half+3,0,'#153e4e76');
  planks(start,-half,end-start,2*half,5);
  for(let side of [-half,half]){
    fence(start,side,end,side);
    for(let u=start+3;u<end;u+=8){
      dot(...iso(u,side*.84,5),'#734627',2,1)
    }
  }
}
function streamMotion(){
  if((watching||bele).u<165&&W<700)return;
  for(let i=0;i<460;i++){
    let v=(i*137.2+time*(11+i%7))%1560-640;
    if(abs(v)<36)continue;
    let u=creekCenter(v)+(creekWidth(v)-7)*sin(i*52.7);
    let [x,y]=iso(u,v);
    if(x+ox<-15||x+ox>W+15||y+oy<-15||y+oy>H+15)continue;
    if(i%13===0){
      oval(x,y,3,1,'#237564');dot(x-1,y-1,'#ffd15e',4,2);
      dot(x+2,y-2,'#fcf08d',2)
    }else{
      dot(x,y,'#cffcedb0',4);dot(x+3,y-1,'#98ebe2b0',4);
      if(sin(i+time*4)>.8){dot(x+2,y-2,white,1,4);dot(x,y,white,5)}
    }
  }
  // Minnows turn in the pools on either side of the bridge.
  for(let i=0;i<19;i++){
    let v=i*71-434+sin(time*.9+i)*9;
    if(abs(v)<37)continue;
    let [x,y]=iso(creekCenter(v)+sin(i+time)*14,v);
    oval(x,y,4,2,'#15697c');dot(x,y-1,'#70b6b7',3);
    dot(x-6,y-1+sin(time*9+i),'#17677b',2,3)
  }
}
