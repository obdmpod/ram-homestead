// The oak on the left of the clearing beyond the garden's southwest corner.
const swing={u:318,v:294,since:null};
const [swingX,swingY]=iso(swing.u,swing.v);
const ropeLength=54, branchY=swingY-68;
function swingOak(){
  const [x,y]=iso(280,324);
  const oak=props.find(p=>p.tree&&p.x===x&&p.y===y);
  // Oaks share cached sprites. Extend only this one's bough, keeping its roots.
  const original=oak.sprite, savedSeed=seed;
  oak.sprite=paint(canvas(270,original.height),135,original.height-oak.base,()=>{
    g.drawImage(original,-original.width/2,oak.base-original.height);
    path(ink,9,[0,-36],[23,-55],[39,-67],[68,-68],[88,-68]);
    path(timber[0],7,[1,-36],[25,-56],[39,-66],[71,-67],[89,-68]);
    path(timber[1],5,[3,-38],[24,-56],[41,-66],[74,-67],[90,-68]);
    path(timber[2],2,[9,-40],[27,-55],[42,-65],[64,-66],[87,-67]);
    path(ink,5,[87,-66],[98,-74],[103,-83]);
    path(timber[1],3,[88,-66],[99,-74],[104,-83]);
    line(96,-71,111,-75,timber[0],3);
    for(const [dx,dy,w,h] of [[28,-64,20,15],[47,-76,21,14],[69,-79,17,11],[88,-86,19,14],[106,-81,16,12],[56,-90,21,14],[77,-96,15,10],[35,-82,20,13]])
      bush(dx,dy,w,h,forest[0]);
    for(const dx of [54,82]){
      dot(dx-3,-69,ink,7,11);
      for(let k=-2;k<=2;k+=2){
        line(dx+k,-68,dx+k,-60,'#c18248',2);
        line(dx+k,-68,dx+k,-62,'#ffdf90')
      }
      dot(dx-3,-61,'#edaf59',7,2)
    }
  });
  paint(background,OX+swingX,OY+swingY,()=>{
    oval(0,1,31,11,'#97702c46');
    for(let i=0;i<55;i++)dot(jitter(25),jitter(8),pick(['#c5ae52','#dfbb68','#b7b646']),2+rand()*4);
    for(const [x,y] of [[-31,6],[-27,9],[28,-5],[33,-4],[34,0]]){
      tuft(x,y);flower(x+2,y-4,pick(daisies))
    }
  });
  seed=savedSeed
}
swingOak();

function swingPose(){
  // A pendulum moving diagonally toward the viewer. Only the passenger and
  // seat move, so the camera stays steady and the dogs have a fixed target.
  const riding=swing.since!==null;
  const t=riding?time-swing.since:time;
  const angle=riding ? .51*min(1,t/1.4)*sin(t*2.65) : .038*sin(t*1.9);
  const travel=ropeLength*sin(angle);
  const x=swingX+R(.52*travel), groundY=swingY+R(.46*travel);
  return {x,y:branchY+R(ropeLength*cos(angle))+groundY-swingY,groundY,angle,riding}
}
function hitSwing(x,y){
  const seat=swingPose();
  return abs(x-seat.x)<22&&y>=seat.y-(seat.riding?33:22)&&y<=seat.y+10
}
function leaveSwing(){
  swing.since=null;
  $('hint').hidden=false;
  $('dismount').hidden=true
}
function sitOnSwing(){
  swing.since=time;
  bele.back=false;bele.walk=0;
  $('hint').hidden=true;
  $('dismount').hidden=false
}
function drawSwing({x,y,angle,riding}){
  for(const side of [-1,1]){
    const from=swingX+side*14,to=x+side*14;
    line(from-1,branchY,to-1,y,ink,3);
    line(from,branchY,to,y,'#ffdc87');
    for(let i=5;i<y-branchY;i+=5)dot(from+(to-from)*i/(y-branchY),branchY+i,'#be7945',2,2)
  }
  g.save();g.translate(x,y);
  dot(-19,-3,ink,39,8);dot(-18,-2,'#ffcf7b',37,4);
  dot(-18,1,'#a6532a',37,3);dot(-18,1,'#e88b3b',37);
  dot(-10,-1,'#e79a45',12);dot(6,-2,'#fff1a2',6);
  for(const side of [-1,1]){
    const k=side*14;
    dot(k-2,-3,ink,5,5);dot(k-1,-3,'#f4bf66',3,4);
    dot(k-2,4,ink,5,4);dot(k-1,4,'#df9143',3,3);dot(k-1,4,cream,2)
  }
  if(riding){
    g.translate(0,9);
    human(false,0,false,(time+bele.phase)%4.3<.14,false,angle)
  }
  g.restore()
}
$('dismount').onclick=leaveSwing;
