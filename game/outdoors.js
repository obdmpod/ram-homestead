// Ambient animation is drawn in world coordinates so it stays put during camera movement.
function glow(x,y,r,color,amount){
  if(amount<.01||x+ox<-r||x+ox>W+r||y+oy<-r||y+oy>H+r)return;
  const light=g.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00');
  g.save();g.globalAlpha=amount;dot(x-r,y-r,light,2*r,2*r);g.restore()
}
function drawTree(p,x,y){
  // The crown moves farther than the base. Keep the roots fixed on the ground.
  const s=snowing()?winterSprite(p.sprite):p.sprite;
  const bend=breeze()+.42*sin(time*1.7+p.x*.043);
  for(let top=0;top<s.height;top+=18){
    const h=min(18,s.height-top);
    g.drawImage(s,0,top,s.width,h,x+R(bend*2.8*max(0,1-top/161)),y+top,s.width,h)
  }
}
function winged(x,y,i){
  const w=R(1.7+1.3*sin(time*14+i));
  dot(x-w-1,y-2,'#804032',w*2+3,3);
  dot(x-w,y-3,i%2?'#ffb42d':'#fff3bf',w*2+1,3);
  dot(x,y-2,ink,1,3)
}
function groundMotion(shown){
  const h=sky.hour;
  for(let p of shown){
    if(!p.tree)continue;
    let x=p.x+R(34*sin((h-12)*.21)),y=p.y;
    oval(x,y,45,19,'#183e4624');
    for(let j=0;j<5;j++)
      oval(x+R(39*sin(j*2)+4*breeze()),y+R(cos(j*2)*15),11,6,'#183e4617')
  }
  const [x,y]=iso(pool.u,pool.v);
  for(let i=0;i<3;i++)dot(x-5+sin(time*2+i*4)*8,y+i*3-5,'#b6ffff',4,1);
  if(sky.wet>.03){
    g.save();g.globalAlpha=sky.wet*.7;
    for(let [u,v] of [[95,2],[59,123],[145,-6],[-150,260],[-83,354],[103,365],[279,41],[26,-164]]){
      const [x,y]=iso(u,v);
      oval(x,y,15,5,'#8f795e');oval(x,y-1,14,4,'#8fc3cc');
      dot(x-9+3*sin(time),y-3,'#fffce2',9);dot(x+5,y,'#d8fafe',5)
    }
    g.restore()
  }
}
function windowLight(front,t,z,w,h,alpha){
  g.save();
  g.translate(-98+(front?t:-t),49+R(-t/2)-z);
  g.transform(front?1:-1,-.5,0,1,0,0);
  g.globalAlpha=alpha;
  dot(3,3,'#ffa243',w-6,h-6);dot(4,5,'#ffdc79',w-8,h-10);
  dot(4,h*.52,'#fff4af',w-8,h*.29);
  dot(w/2-1,1,'#926144',2,h-2);dot(1,h*.48,'#926144',w-2,2);
  g.restore()
}
function illumination(houseVisible){
  const {night,gold,rain}=sky;
  const focus=watching||bele;
  const [cx,cy]=iso(focus.u,focus.v);
  g.save();
  if(gold>.001){
    g.globalCompositeOperation='multiply';
    g.globalAlpha=gold*.87;dot(-ox,-oy,'#ffbe8c',W,H);
    g.globalCompositeOperation='screen';g.globalAlpha=gold*.22;
    dot(-ox,-oy,'#ff6528',W,H)
  }
  g.globalCompositeOperation='source-over';
  g.globalAlpha=rain*.26;dot(-ox,-oy,'#29436a',W,H);
  // Preserve a pool of visibility around Bele, even deep in the woods.
  if(night>.001){
    const shade=g.createRadialGradient(cx,cy-10,14,cx,cy,155);
    shade.addColorStop(0,'#21255669');shade.addColorStop(1,'#10163cbe');
    g.globalAlpha=night;dot(-ox,-oy,shade,W,H)
  }
  g.restore();
  const lamp=clamp(night*1.5+gold*.5+rain*.22+(snowing() ? .55 : 0),0,1);
  if(lamp>.01&&houseVisible){
    for(let t of [22,142])windowLight(true,t,53,32,32,lamp);
    for(let t of [17,79])windowLight(false,t,47,22,27,lamp);
    windowLight(false,50,93,20,24,lamp);
    windowLight(true,86,55,24,22,lamp);
    for(let [x,y] of [[-60,-7],[60,-67],[-126,-1],[-188,-32],[-158,-62],[0,-44]])
      glow(x,y,37,'#ff982d93',lamp);
    for(let x of [-23,24]){
      let y=R(-x*.5-48);
      glow(x,y,24,'#ffb532bb',lamp);dot(x-1,y-1,'#ffeba0',3,4)
    }
    glow(18,4,62,'#ffac445d',lamp)
  }
  const [fx,fy]=iso(...fire);
  const flicker=.88+.07*sin(time*9)+.05*sin(time*17);
  glow(fx,fy,116,'#ff913c9e',flicker*(.16+.8*lamp));
  glow(fx,fy-9,17,'#ffcb4970',lamp);
  const inFront=actors.some(a=>a.y>=fy&&a.y<fy+55&&abs(a.x-fx)<28);
  if(lamp>.1&&!inFront)drawFire(fx,fy);
  if(lamp>.01)for(const [u,v] of [[166,-25],[166,25],[-184,-224],[-184,-286],[20,-177],[87,-165],[432,26],[432,-26],[520,-27],[686,27]]){
    const [x,y]=iso(u,v,25);
    glow(x,y,46,'#ffae368f',lamp);g.save();g.globalAlpha=lamp;
    dot(x-2,y-5,ink,6,7);dot(x-1,y-4,'#ffe894',4,5);dot(x-3,y-6,'#6b412d',8,2);g.restore()
  }
}
function wildlife(){
  const dark=clamp(sky.night*2+sky.gold*.26,0,1);
  if(sky.rain<.8){
    for(let i=0;i<460;i++){
      const x=R((i*227)%3289-1644+sin(time*.9+i)*22+cos(i*77)*48);
      const y=R((i*83)%1669-835+cos(time*.85+i)*14+sin(i*86)*72);
      if(x+ox<-12||x+ox>W+12||y+oy<-12||y+oy>H+12)continue;
      if(dark>.35){
        const pulse=dark*smooth(.38+.64*sin(time*2+i*7));
        glow(x,y,7,'#cbff688d',pulse);
        if(pulse>.46)dot(x,y,'#fcff9b',2,2)
      }else if(i%7===0)winged(x,y,i/7);
      else if(i%3===0)dot(x,y,'#ffffb9a3',2)
    }
    if(time<dogs[0].butterfly&&idle>.8&&sky.night<.45){
      let a=flutterPoint();winged(...iso(a.u,a.v,27+sin(time*5)*5),1)
    }
  }
  // A short shower leaves a rainbow mirrored on the water.
  if(sky.rainbow>0&&sky.rain<.1&&dark<.35)rainbow(...iso(pool.u,pool.v,1),17,min(1,sky.rainbow*.2));
}
function weatherLayer(shown){
  if(snowing()){snowfall();return}
  for(const p of shown)if(p.tree){
    const f=(time*.16+abs(p.x*.071))%1;
    const x=p.x+f*37+sin(f*16)*12,y=p.y-118+f*117;
    dot(x,y,'#62832e',4,2);dot(x+1,y-1,'#c4db48',2,2)
  }
  if(sky.rain<=0)return;
  g.save();g.globalAlpha=.66*sky.rain;
  for(let i=0;i<W*H/680;i++){
    let x=((i*137.3-time*67-ox)%(W+12)+W+12)%(W+12)-6;
    let y=(i*83.4+time*(194+i%5*17)-oy+1280)%(H+14)-10;
    line(x,y,x-2,y+6+i%4,'#d8f2ff')
  }
  for(let i=0;i<W*H/2400;i++){
    const f=(time*2+i*.43)%1;
    if(f>.38)continue;
    const x=(i*79+197*floor(time*2+i*.43))%W;
    const y=(i*137+37*floor(time*2+i*.43))%H;
    dot(x-6*f,y,'#d3ebff',2);dot(x+6*f,y,'#d3ebff',2)
  }
  g.restore()
}

// A cottontail crosses the new woodland trail, pausing to look around.
function trailRabbit(){
  if(sky.night>.7||sky.rain>.45)return;
  const phase=time%18, direction=phase<9?1:-1, t=phase%9;
  const progress=clamp(t/3,0,1);
  const step=progress*6;
  const offset=(floor(step)+smooth((step%1)*1.4))/6;
  const d=direction*(offset-.5);
  const [x,y]=iso(-403+d*96,448+d*26);
  if(x+ox<-30||x+ox>W+30||y+oy<-25||y+oy>H+30)return;
  g.save();g.translate(x,y);g.scale(direction,1);
  oval(0,0,9,3,'#49302a50');g.translate(0,-R(6*sin(Math.PI*min(1,(step%1)*1.4))));
  oval(-3,-6,7,6,ink);oval(-3,-6,6,5,'#b5794c');
  oval(-10,-4,2,2,white);dot(-7,-2,white,5,2);dot(3,-2,white,4,2);
  const ear=t>3&&t<5?-4:0;
  for(let i of [1,5]){
    line(i,-10,i-2+ear,-18,ink,3);line(i+1,-10,i-1+ear,-17,'#e7a682')
  }
  oval(5,-9,5,5,ink);oval(5,-9,4,4,'#d79963');dot(6,-10,black,2,2);
  dot(7,-7,white,4,2);dot(10,-8,ink);
  g.restore()
}
