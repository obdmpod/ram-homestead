// The drawing grid is one art pixel. Ground coordinates u and v project at 2:1.
const $=id=>document.getElementById(id), R=Math.round, {sin,cos,hypot,abs,min,max,floor}=Math;
const clamp=(x,a,b)=>max(a,min(b,x)), iso=(u,v,z=0)=>[R(u-v),R((u+v)/2-z)];
let seed=61213, g;
function rand(){ seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296 }
const pick=a=>a[floor(rand()*a.length)], jitter=n=>R((rand()*2-1)*n);
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function paint(c,x,y,fn){let old=g;g=c.getContext('2d');g.save();g.translate(R(x),R(y));fn();g.restore();g=old;return c}
function dot(x,y,c,w=1,h=1){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
function line(x,y,X,Y,c,w=1){
 let n=max(1,R(max(abs(X-x),abs(Y-y))));
 for(let i=0;i<=n;i++)dot(x+(X-x)*i/n,y+(Y-y)*i/n,c,w,w)
}
function oval(x,y,w,h,c){
 h=max(1,R(h));for(let i=-h;i<=h;i++){let a=R(w*Math.sqrt(1-(i/(h+.35))**2));dot(x-a,y+i,c,2*a+1)}
}
function poly(c,...p){
 let ys=p.map(a=>a[1]);
 for(let y=R(min(...ys));y<=R(max(...ys));y++){
  let l=1e5,r=-1e5;
  p.forEach(([x1,y1],i)=>{let [x2,y2]=p[(i+1)%p.length];if(y>=min(y1,y2)&&y<=max(y1,y2)){
   let x=y2===y1?x1:x1+(x2-x1)*(y-y1)/(y2-y1);l=min(l,x);r=max(r,x)
  }});
  if(l<=r)dot(R(l),y,c,R(r)-R(l)+1)
 }
}
function path(c,w,...pts){for(let i=1;i<pts.length;i++)line(...pts[i-1],...pts[i],c,w)}
const rail=(c,w,...pts)=>path(c,w,...pts.map(p=>iso(...p)));
const face=(c,...pts)=>poly(c,...pts.map(p=>iso(...p)));
const floorTile=(u,v,w,h,z,c)=>face(c,[u,v,z],[u+w,v,z],[u+w,v+h,z],[u,v+h,z]);
function block(u,v,w,d,h,top,right,left,b=0){
 face(left,[u,v+d,b],[u+w,v+d,b],[u+w,v+d,h],[u,v+d,h]);
 face(right,[u+w,v,b],[u+w,v+d,b],[u+w,v+d,h],[u+w,v,h]);
 floorTile(u,v,w,d,h,top)
}
const ink='#452d31',cream='#fff2c9',leaf=['#21513d','#307142','#53913b','#88b937','#bedc4b'], timber=['#603b32','#955639','#c57d43','#f7bd68'];
function rock(x,y,s){
 oval(x,y,s,s*.55,'#665546');oval(x,y-2,s-1,s*.55,'#a4947b');
 oval(x+1,y-3,s*.78,s*.43,'#d7c498');dot(x-s*.36,y-s*.7-1,'#ffebb9',s*.84,2)
}
function flower(x,y,c,size=1){
 let r=size;dot(x-r,y-r*2,'#894734',r*3,5*r);dot(x-2*r,y-r,'#894734',5*r,3*r);
 dot(x-r,y-2*r,c,r*3,4*r);dot(x-2*r,y-r,c,r*5,2*r);
 dot(x-r,y-r,'#f49e29',r*2,r*2);dot(x-1,y-1,'#ffef79',r,r);dot(x-r,y-2*r,'#fff7d8',r)
}
function tuft(x,y,p=leaf,s=1){
 dot(x-2*s,y,p[0],5*s,s);dot(x-s,y-2*s,p[1],3*s,2*s);
 dot(x+2*s,y-3*s,p[2],s,2*s);dot(x-s,y-3*s,p[3],s,2*s);dot(x-2*s,y-s,p[2],s*2,s)
}
function bush(x,y,w,h,p=leaf,flowers=null){
 oval(x,y,w,h,p[0]);oval(x+1,y-2,w-1,h-1,p[1]);
 for(let i=0;i<w*h*.45;i++){
  let a=rand()*6.283,r=Math.sqrt(rand()),dx=cos(a)*w*r,dy=sin(a)*h*r;
  let n=clamp(floor(2.3+dx/w*.58-dy/h*1.75+rand()*.9),1,4);
  let xx=x+dx,yy=y+dy;
  dot(xx-2,yy+1,p[n-1],4,2);dot(xx-1,yy,p[n],3,2);dot(xx+2,yy-1,p[n],2);
  if(n===4&&rand()<.42)dot(xx-1,yy,'#fff19a',2)
 }
 if(flowers)for(let i=0;i<w*h*.068;i++){let a=rand()*6.28,r=Math.sqrt(rand());flower(x+cos(a)*w*r,y+sin(a)*h*r,pick(flowers))}
}
const forest=[
 ['#153d38','#22563d','#36763b','#609e38','#9cc841'],
 ['#1c4838','#27623d','#448640','#80b73d','#c3d94b'],
 ['#183f3d','#235a47','#297047','#4f9b43','#8dbb39']
];
function tree(s,p){
 let h=R(s*1.6),w=R(s*.17);
 // Root flare, split branches and bark
 for(let i=-1;i<=1;i++){
  line(-4,-20,i*w*2,-4,ink,6);line(-3,-20,i*w*2,-5,'#895234',4);
  line(0,-h*.42,i*s*.61,-h*.87,ink,7);line(0,-h*.42,i*s*.61,-h*.87,'#a26239',4)
 }
 dot(-w,-h,ink,w*2,h-3);dot(-w+2,-h,'#694034',w*2-3,h-4);dot(1,-h,'#995631',w-2,h-6);
 for(let i=0;i<s;i++){let x=jitter(w-2);dot(x,-h+rand()*(h-16),x>0?pick(['#ce8040','#75402a']):'#532f2b',1,4+rand()*9)}
 for(let j=0;j<4;j++){
  let count=[4,5,4,2][j];
  for(let i=0;i<count;i++){
   let x=(i-(count-1)/2)*s*.37+jitter(4),y=-h*.72-j*s*.31+jitter(5);
   bush(x,y,R(s*(.29+rand()*.14)),R(s*.31),j==0?[p[0],p[0],p[1],p[1],p[2]]:p)
  }
 }
}
function sunflower(x,y,h){
 line(x,y,x-1,y-h,'#3c572c',2);line(x+1,y,x,y-h,'#82902c');
 for(let j=0;j<3;j++){let d=j%2?1:-1;oval(x+d*4,y-5-j*4,4,2,'#3f7b30');dot(x+d*5-2,y-7-j*4,'#92b72a',5,2)}
 for(let i=0;i<10;i++){
  let dx=cos(i*.628),dy=sin(i*.628);
  line(x+3*dx-1,y-h+3*dy-1,x+6*dx-1,y-h+6*dy-1,'#a55b18',3);
  line(x+2*dx,y-h+2*dy,x+6*dx,y-h+6*dy,i%2?'#ffd128':'#ffab12',2)
 }
 oval(x,y-h,3,3,'#713520');dot(x-1,y-h-2,'#c37625',3);dot(x+1,y-h,'#ac541b')
}
function pot(x,y,s=8){
 poly('#8b4030',[x-s,y-10],[x+s,y-10],[x+s-2,y],[x-s+2,y]);
 dot(x-s+3,y-9,'#d76838',s+2,8);dot(x-s-1,y-11,'#fa9950',s*2+3,3);
 bush(x,y-14,s+1,5,leaf,['#ff6e74','#fff7d5','#ef3c56'])
}
function planks(u,v,w,d,z){
 block(u,v,w,d,z,'#c98650','#875137','#70402a');
 for(let i=0;i<w;i+=6){
  rail('#8d5138',1,[u+i,v,z],[u+i,v+d,z]);rail('#f2b569',1,[u+i+1,v,z],[u+i+1,v+d,z]);
  for(let j=0;j<d/10;j++){let a=rand()*(d-6);rail('#af6841',1,[u+i+3,v+a,z],[u+i+3,v+a+4,z])}
 }
}
function cabin(w,d,h,rise,kind){
 // Local origin is at the near corner. The long wall faces the garden.
 let home=kind==='home',glass=kind==='glass',coop=kind==='coop';
 let wall=glass?'#7ac1af':home?'#fff3d3':coop?'#f3cb88':'#cc7b45',side=glass?'#478f89':home?'#ccc8b6':coop?'#c08a56':'#9c573b';
 block(-w,-d,w,d,h,ink,wall,side);
 face(side,[-w,0,h],[-w/2,0,h+rise],[0,0,h]);
 for(let z=3;z<h+rise;z+=glass?17:5){
  let e=max(0,(z-h)/rise*w*.5);
  rail(glass?'#addfd0':home?'#a69c8f':'#8e5136',1,[-w+e,0,z],[-e,0,z]);
  if(z<h)rail(glass?'#d5ffdc':home?'#dec9a5':'#b36e43',1,[0,0,z],[0,-d,z])
 }
 rail('#705344',4,[-w,0,2],[0,0,2],[0,-d,2]);
 function onWall(front,t,z,draw){
  g.save();g.translate(front?t:-t,R(-t/2)-z);g.transform(front?1:-1,-.5,0,1,0,0);draw();g.restore()
 }
 function windowAt(front,t,z,width,height,shutters){
  onWall(front,t,z,()=>{
   if(shutters)for(let x of [-8,width]){
    dot(x,0,'#224b42',8,height);for(let i=2;i<height;i+=3)dot(x+1,i,'#448064',6)
   }
   dot(-2,-2,'#795442',width+4,height+5);dot(-1,-1,'#fff6d6',width+2,height+2);
   dot(1,1,'#284446',width-2,height-2);dot(3,3,'#6299a0',width-6,height-6);
   dot(3,height*.55,'#3b6a75',width-6,height*.32);
   for(let x=3;x<width-3;x+=8)line(x,8,x+4,4,'#acd4c5',2);
   dot(width/2-1,1,'#ffecc7',2,height-2);dot(1,height*.48,'#ffecc7',width-2,2);
   dot(-3,height,'#ffffe2',width+6,2)
  })
 }
 if(glass){
  for(let i=0;i<d;i+=14)onWall(true,i,h,()=>{
   dot(0,0,'#faf9cb',2,h);line(3,15,11,7,'#b6ecdb',2);
   for(let j=0;j<3;j++)tuft(5+j*3,h-6-jitter(5),leaf,2)
  });
  for(let i=0;i<w;i+=14)onWall(false,i,h,()=>dot(0,0,'#c7e5cc',2,h));
 }else if(home){
  windowAt(false,17,47,22,27,true);windowAt(false,w-41,47,22,27,true);windowAt(false,w/2-10,h+21,20,24,false);
  for(let t of [22,d-54])windowAt(true,t,53,32,32,true);
  onWall(true,d/2-14,57,()=>{
   dot(-4,-4,'#9c7960',36,60);dot(-3,-3,'#fffdda',34,58);
   dot(0,0,'#21423d',28,54);dot(2,2,'#39604c',24,51);
   dot(4,4,'#152f35',20,19);dot(5,5,'#78aaaa',18,16);
   dot(13,4,cream,2,18);dot(4,12,cream,20,2);
   for(let i of [4,15]){dot(i,27,'#193f3b',9,20);dot(i+1,28,'#2b5142',7,18)}
   dot(24,28,'#ffbb32',3,3);dot(25,28,cream,2);
   for(let x of [-12,35]){dot(x,4,'#533a2d',6,10);dot(x+1,6,'#ffbc3f',4,6);dot(x+2,6,'#fff9a6',2,5);dot(x-1,4,ink,8,2)}
  });
 }else{
  windowAt(true,9,h-6,16,16,false);windowAt(true,d-23,h-6,16,16,false)
 }
 if(!home){
  onWall(false,w/2-12,h-4,()=>{
   dot(-2,-2,cream,28,h);dot(0,0,glass?'#3b8580':'#442f2e',24,h-4);
   if(glass){dot(2,2,'#a7dfc5',19,h-9);dot(3,17,cream,3,3)}
  })
 }
 for(let [u,v] of [[-w,0],[0,0],[0,-d]])rail(cream,2,[u,v,3],[u,v,h]);
 // Shingle rows, staggered seams and sunlit ridge cap
 const roof=glass?['#56a29a','#72bbae','#a3deca','#e1ffdf']:coop?['#8b3629','#ba4832','#dc6541','#ff9862']:home?['#293444','#40495b','#515d70','#738396']:['#254643','#396c5b','#4e8768','#7dad7d'];
 let A=w/2+6,H=h+rise;
 face(roof[1],[-w/2,5,H],[-w/2,-d-5,H],[6,-d-5,h-3],[6,5,h-3]);
 const rp=(i,t)=>iso(-w/2+i,t,H-i*(rise+3)/A);
 for(let i=0;i<A;i+=glass?12:4){
  let k=min(A,i+(glass?12:4));path(roof[0],1,rp(k,5),rp(k,-d-5));
  for(let t=5;t>-d-5;){
   let end=max(-d-5,t-(glass?14:8+floor(rand()*10)));
   poly(pick([roof[1],roof[1],roof[2]]),rp(i,t),rp(i,end),rp(k,end),rp(k,t));
   path(glass?cream:roof[0],1,rp(i,t),rp(k,t),rp(k,end));path(roof[3],1,rp(k-.8,t-1),rp(k-.8,end));t=end
  }
 }
 rail(roof[0],4,[-w/2,5,H],[-w/2,-d-6,H]);rail(roof[3],2,[-w/2,5,H+1],[-w/2,-d-6,H+1]);
 rail(ink,4,[-w-5,5,h-3],[-w/2,5,H],[6,5,h-3],[6,-d-5,h-3]);
 rail(cream,2,[-w-5,5,h-2],[-w/2,5,H+1],[6,5,h-2],[6,-d-5,h-2]);
}
