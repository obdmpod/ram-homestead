// One full day in eight minutes. Time advances only while exploring.
const sky = {
  hour: 10, running: true, weather: 'auto', rain: 0, night: 0, gold: 0, wet: 0,
  shower: false, lastIcon: '', rainbow: 0
};
const clockPanel = $('clockPanel');
const smooth = x => (x=clamp(x,0,1), x*x*(3-2*x));
const band = (x,center,width) => smooth(1-abs(x-center)/width);
const breeze = () => .6*sin(time*1.3)+.4*sin(time*2.7)+sky.rain*.45;
function clockText(){
  const total=R(sky.hour*60)%1440, hours=floor(total/60);
  return (hours%12||12)+':'+String(total%60).padStart(2,'0')+(hours<12?' AM':' PM')
}
function advanceSky(dt){
  if(sky.running) sky.hour=(sky.hour+dt/20)%24;
  const h=sky.hour;
  sky.night=smooth((abs(h-12.5)-6.1)/2.4);
  sky.gold=band(h,18.8,2.25)+band(h,6.2,1.85)*.75;
  const shower=sky.weather==='rain'||(sky.weather==='auto'&&h>=14&&h<15.35);
  if(sky.shower&&!shower&&sky.rain>.45)sky.rainbow=24;
  sky.shower=shower;
  sky.rain=clamp(sky.rain+(shower?dt:-dt)*.65,0,1);
  sky.wet=clamp(sky.wet+(shower?dt*.22:-dt*.035),0,1);
  sky.rainbow=max(0,sky.rainbow-dt);
  let key=snowing()?'snow':shower?'rain':sky.night>.55?'night':sky.gold>.3?'gold':'sun';
  if(key!==sky.lastIcon){
    sky.lastIcon=key;
    const c=$('clock').firstChild;
    c.getContext('2d').clearRect(0,0,19,19);
    paint(c,0,0,()=>{
      if(key==='snow'){
        for(let i=0;i<6;i++){
          const x=cos(i*Math.PI/3),y=sin(i*Math.PI/3);
          line(9,9,9+8*x,9+8*y,'#245176',2);
          for(const side of [-1,1])line(9+4*x,9+4*y,9+6*x+side*2*y,9+6*y-side*2*x,'#245176',2)
        }
        oval(9,9,2,2,'#79e7ff')
      }else if(key==='night'){
        oval(9,9,8,8,ink);oval(9,9,7,7,'#454372');oval(8,9,5,5,'#fff4b0');
        oval(11,7,4,4,'#454372');dot(13,5,'#ffdf59',2,2);dot(14,11,cream)
      }else if(shower){
        for(let i=0;i<3;i++){oval(5+i*4,i===1?6:8,4,4,ink);line(5+i*5,14,4+i*5,16,'#4788ac',2)}
        for(let i=0;i<3;i++)oval(5+i*4,i===1?6:8,3,3,i===1?'#7486a3':'#829ab3')
      }else{
        for(let i=0;i<8;i++)line(9+6*cos(i*.785),9+6*sin(i*.785),9+8*cos(i*.785),9+8*sin(i*.785),'#a84c21',2);
        oval(9,9,5,5,'#a84c21');oval(9,9,4,4,key==='gold'?'#ff8035':'#ffbf1f');oval(8,8,2,2,'#fff38a');
        if(key==='gold'){dot(0,12,'#734434',19,2);dot(3,15,'#be6237',13,2)}
      }
    })
  }
  let label=clockText()+' · Change time and weather';
  if($('clock').title!==label)$('clock').title=label
}
function paintSky(){
  const c=$('skyline'), n=sky.night, h=sky.hour;
  paint(c,0,0,()=>{
    const top=n>.55?'#1c1745':snowing()?'#5067a1':sky.shower?'#50577e':sky.gold>.35?'#786899':'#3aa8db';
    const bottom=n>.55?'#695695':sky.shower?'#afc8ce':sky.gold>.35?'#ffc073':'#ffefb5';
    const grad=g.createLinearGradient(0,0,0,c.height);
    grad.addColorStop(0,top);grad.addColorStop(1,bottom);
    dot(0,0,grad,c.width,c.height);
    if(n>.55)for(let i=1;i<53;i++)dot(i*79%192,i*i*13%42,white);
    const arc=n>.55?((h+5)%24)/10:(h-5)/15;
    let x=R(14+164*arc),y=R(47-31*sin(arc*Math.PI));
    oval(x,y,10,10,'#fff0a635');oval(x,y,7,7,n>.55?'#fff7c7':'#ffdf68');
    if(n>.55)oval(x+3,y-2,6,6,top);else oval(x,y,5,5,'#fff7af');
    for(let i=0;i<8;i++){
      const u=(i*57+11)%190,v=9+i*17%29;
      const tint=sky.shower?'#485575':n>.55?'#574e85':'#fff5dfb5';
      oval(u,v,10,2,tint);oval(u+3,v-2,6,3,tint);oval(u+11,v+1,7,1,tint)
    }
    if(snowing())for(let i=0;i<73;i++)dot(i*31%192,i*79%57,white,i%2+1,2);
    if(sky.shower)for(let i=0;i<120;i++)line(i*31%192,i*79%57,i*31%192-1,i*79%57+3,'#c4edfc80');
    if(!sky.shower&&n<.5&&sky.rainbow>0)rainbow(131,50,32,.8);
    for(let i=0;i<192;i++){
      let hill=R(45+6*sin(i*.06)+3*sin(i*.13)), ridge=R(53+5*sin(i*.045+2));
      dot(i,hill,n>.55?'#353357':'#598781',1,40);dot(i,ridge,n>.55?'#232642':'#335d4d',1,40);
      if(i%4===0){
        let height=4+i*17%11;
        poly(n>.55?'#161a32':'#224839',[i-5,64],[i,62-height],[i+5,64])
      }
    }
  });
  $('clockReadout').textContent=clockText();
  $('timeRange').value=R(h*60);
  $('cycle').textContent=sky.running?'Pause time':'Resume time';
  for(let b of $('weather').children)b.setAttribute('aria-pressed',b.dataset.weather===sky.weather)
}
function rainbow(x,y,r,alpha){
  g.save();g.globalAlpha=alpha;
  for(const color of ['#ff7482','#ffab60','#ffec84','#75ee96','#7acaff','#ba87fc']){
    for(let i=0;i<100;i++)dot(x+r*cos(i*.03173),y-r*sin(i*.03173),color,2,2);
    r-=1.65
  }
  g.restore()
}
$('clock').onclick=()=>{paintSky();clockPanel.showModal()};
$('timeClose').onclick=()=>clockPanel.close();
$('returnWalk').onclick=()=>clockPanel.close();
clockPanel.onclick=e=>{if(e.target===clockPanel)clockPanel.close()};
function setHour(h){
  sky.hour=h%24;advanceSky(0);paintSky();render()
}
$('timeRange').oninput=e=>setHour(Number(e.target.value)/60);
$('cycle').onclick=()=>{sky.running=!sky.running;paintSky()};
for(let b of $('hours').children)b.onclick=()=>setHour(Number(b.dataset.hour));
for(let b of $('weather').children)b.onclick=()=>{
  changeWeather(b.dataset.weather);paintSky();render()
};
