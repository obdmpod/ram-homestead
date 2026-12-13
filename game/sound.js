// A single, opt-in Web Audio context. Ambient layers reuse a noise buffer.
let audio=null,enabled=false,output,noise,wind,rainBed,hearth,brook;
let nextCall=0,nextCrackle=0,nextThunder=0,nextStep=0,nextCluck=0;
function makeNoise(hz,type,loop=false){
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),level=audio.createGain();
  source.buffer=noise;source.loop=loop;
  filter.type=type;filter.frequency.value=hz;filter.Q.value=.7;
  level.gain.value=0;
  source.connect(filter).connect(level).connect(output);
  if(loop)source.start();
  return {source,filter,level}
}
function startSound(){
  audio=new (window.AudioContext||window.webkitAudioContext)();
  output=audio.createGain();output.gain.value=.55;output.connect(audio.destination);
  noise=audio.createBuffer(1,4*audio.sampleRate,audio.sampleRate);
  const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  wind=makeNoise(440,'lowpass',true);
  rainBed=makeNoise(2700,'bandpass',true);
  hearth=makeNoise(830,'bandpass',true);
  brook=makeNoise(1750,'lowpass',true)
}
function envelope(amp,t,d,vol){
  amp.setValueAtTime(0,t);
  amp.linearRampToValueAtTime(vol,t+min(.025,d*.16));
  amp.exponentialRampToValueAtTime(.00001,t+d)
}
function burst(hz,d,vol,delay=0,type='bandpass'){
  const {source,level}=makeNoise(hz,type),t=audio.currentTime+delay;
  envelope(level.gain,t,d,vol);
  source.start(t,Math.random()*.8);source.stop(t+d)
}
function note(f,end,d,vol,delay=0,type='sine',bend=0){
  const t=audio.currentTime+delay,o=audio.createOscillator(),amp=audio.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);
  if(bend)o.frequency.exponentialRampToValueAtTime(bend,t+d*.3);
  o.frequency.exponentialRampToValueAtTime(end,t+d);
  envelope(amp.gain,t,d,vol);
  o.connect(amp).connect(output);o.start(t);o.stop(t+d)
}
function animalVoice(a){
  if(!enabled)return;
  if(a.hen!=null){
    for(let i=0;i<2;i++)note(470,290,.12,.093,i*.145,'triangle',660);
  }else if(a.name==='Mr. Mustache'){
    note(530,360,.63,.065,0,'triangle',800);note(1060,720,.59,.023,0,'sine',1600)
  }else if(['Brute','Little Foot','Nibbles'].includes(a.name)){
    const f=a.name==='Brute'?235:340;
    for(let i=0;i<5;i++)note(f,f*.9,.14,.06,i*.068,'triangle',f*1.2)
  }else if(a.name==='Bogie'){
    burst(430,.52,.21);note(125,72,.45,.054)
  }else if(a.name==='Oli'&&a.splash>time){
    burst(1400,.4,.25);burst(2700,.27,.17,.08)
  }else{
    const f=a.name==='Hana'?430:270;
    note(f*.6,f*.45,.24,.1,0,'triangle',f);burst(780,.18,.16)
  }
  if(a.heart>time){note(783,783,.32,.03,.31);note(1175,1175,.38,.026,.44)}
}
function sounds(){
  if(!enabled||document.hidden)return;
  const t=audio.currentTime;
  const water=clamp(1-abs(bele.u-creekCenter(bele.v))/192,0,1);
  brook.level.gain.setTargetAtTime(water*(.19+.02*sin(time*3)),t,.13);
  const heat=clamp(1-hypot(bele.u-fire[0],bele.v-fire[1])/157,0,1);
  wind.filter.frequency.setTargetAtTime(490+150*breeze(),t,.22);
  wind.level.gain.setTargetAtTime(.095+.045*breeze()+.1*sky.rain,t,.3);
  rainBed.level.gain.setTargetAtTime(.1*sky.rain,t,.2);
  hearth.level.gain.setTargetAtTime(heat*.105,t,.12);
  if(time>nextCrackle){
    nextCrackle=time+.05+Math.random()*.25;
    if(water>.1){
      let f=490+Math.random()*480;
      note(f,f*1.78,.09,water*.026);burst(1450,.25,water*.1)
    }
    if(heat>.05)burst(950+Math.random()*3000,.04+Math.random()*.1,heat*.19);
    if(sky.rain>.4)burst(2300+Math.random()*2500,.08,.032)
  }
  if(sky.rain>.7&&time>nextThunder){
    nextThunder=time+16+Math.random()*14;
    burst(155,2.8,.58,0,'lowpass');burst(96,2.5,.48,.46,'lowpass')
  }
  if(abs(bele.walk)>.04&&time>nextStep){
    nextStep=time+.24;const gravel=bele.v>310&&bele.v<390&&abs(bele.u)<165||abs(bele.u+160)<32&&bele.v>128&&bele.v<368;
    burst(gravel?1900:680,.15,.071);note(108,58,.1,.03)
  }
  if(time>nextCluck){
    nextCluck=time+3+Math.random()*5;
    const near=actors.find(a=>a.hen!=null&&dist(a,bele)<100);
    if(near&&sky.night<.6)animalVoice(near)
  }
  if(time<=nextCall)return;
  if(sky.night>.42){
    nextCall=time+.6+Math.random()*.8;
    const f=3300+Math.random()*460;
    for(let i=0;i<4;i++)note(f,f*1.07,.062,.012,i*.077)
  }else{
    nextCall=time+2+Math.random()*5;
    const f=1300+Math.random()*970,vol=.045*(1-sky.rain*.8);
    note(f,f*1.6,.23,vol);note(f*1.4,f,.16,vol,.24);note(f,f*1.35,.2,vol,.46)
  }
}
function toggleAudio(){
  if(!audio)startSound();
  enabled=!enabled;
  if(enabled){audio.resume();nextCall=0}else audio.suspend();
  speaker()
}
document.addEventListener('visibilitychange',()=>{
  if(!enabled)return;
  if(document.hidden)audio.suspend();else audio.resume()
});
