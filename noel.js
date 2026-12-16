/* 雪夜圣诞 · all timelines use the same pauseable clock, in seconds. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const view = $('winter'), g = view.getContext('2d', {alpha:false});
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const {min,max,abs,cos,sin,PI,pow} = Math, tau = 2 * PI;
const clamp = x => min(1,max(0,x)), smooth = x => clamp(x)**2 * (3-2*clamp(x));
const mix = (a,b,f) => a+(b-a)*f;
const fade = (s,a,b,d) => smooth((s-a)/d)*smooth((b-s)/d);
function seeded(n) {
  return () => (n = Math.imul(n,1664525)+1013904223 >>> 0) / 4294967296;
}
const random=seeded(1225);
const particles=Array.from({length:620},()=>({x:random(),y:random(),a:random(),b:random(),r:random(),p:random()*tau}));
const lights = {
  gold:['#ff9d24','#ffe08c','#fff2b3','#f97b16'],
  ice:['#39a9ff','#99eaff','#e9ffff','#254cff'],
  rose:['#ff325d','#ff9d9d','#ffe4c8','#ff1c68']
};
let colors=lights.gold, playing=!reduce.matches, sound=false, audioChosen=false;
let w,h,dpr,mid,top,base,th,tw,rx,sr,portrait,short,deskTitleY,subtitleY,titleSize;
let clock=0,last=0,frame=0,count=0,show=-100,done=false,ready=false;
let backdrop,headline,lettering=[],lamps=[],glimmer=[],sceneArt,token=0;
const atlas=new Map(), wishes=[], cursor={x:0,y:0,dx:0,dy:0};
const fir=new Image(), pictures={};
function surface(width,height,d=1) {
  const c=document.createElement('canvas');
  c.width=Math.ceil(width*d);c.height=Math.ceil(height*d);
  const p=c.getContext('2d');p.scale(d,d);return p;
}
function dot(p,x,y,r,c) {
  p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,tau);p.fill();
}
function wash(p,x,y,r,v,col,a=1) {
  p.save();p.translate(x,y);p.scale(r,v);p.globalAlpha*=a;
  const grad=p.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,col);grad.addColorStop(.4,col+'9f');grad.addColorStop(1,col+'00');
  p.fillStyle=grad;p.fillRect(-1,-1,2,2);p.restore();
}
function glow(x,y,r,color,opacity) {
  if(opacity<.005)return;
  if(!atlas.has(color)){
    const p=surface(100,100),grad=p.createRadialGradient(50,50,0,50,50,50);
    [[0,'ff'],[.08,'df'],[.24,'75'],[.5,'2a'],[1,'00']].forEach(([k,a])=>grad.addColorStop(k,color+a));
    p.fillStyle=grad;p.fillRect(0,0,100,100);atlas.set(color,p.canvas);
  }
  const prev=g.globalAlpha;g.globalAlpha=prev*clamp(opacity);
  g.drawImage(atlas.get(color),x-r,y-r,r*2,r*2);g.globalAlpha=prev;
}
function sparkle(p,x,y,r,c,ratio=.76) {
  p.fillStyle=c;p.beginPath();p.moveTo(x,y-r);
  p.quadraticCurveTo(x,y,x+r*ratio,y);p.quadraticCurveTo(x,y,x,y+r);
  p.quadraticCurveTo(x,y,x-r*ratio,y);p.quadraticCurveTo(x,y,x,y-r);p.fill();
}
function moon(p,x,y,r) {
  const rand=seeded(777);
  wash(p,x,y,r*5.6,r*5.6,'#456cc1',.25);
  wash(p,x,y,r*2.45,r*2.45,'#ffedbb',.23);
  p.save();p.shadowColor='#fff4cc';p.shadowBlur=r*.51*dpr;
  dot(p,x,y,r,'#fff7db');p.shadowBlur=0;p.clip();
  const shade=p.createRadialGradient(x+r*.38,y-r*.35,r*.19,x,y,r);
  shade.addColorStop(0,'#fffff1');shade.addColorStop(.86,'#ffe6b7');shade.addColorStop(1,'#fffde2');
  dot(p,x,y,r,shade);
  for(let i=0;i<52;i++){
    const u=x+(rand()-.5)*r*1.9,v=y+(rand()-.5)*r*1.9;
    for(let n=0;n<14;n++)dot(p,u+r*(rand()-.5)*.32,v+r*(rand()-.5)*.29,r*(.018+.12*rand()),'#9b674608');
  }
  p.restore();
}
function buildScene() {
  const p=backdrop=surface(w,h,dpr), im=sceneArt;
  // Two separate paintings keep the village on screen as the aspect changes.
  p.drawImage(im,0,0,w,h);
  const grad=p.createLinearGradient(0,h*.74,0,h);
  grad.addColorStop(0,'#00144300');grad.addColorStop(1,'#041634b0');
  p.fillStyle=grad;p.fillRect(0,h*.74,w,h*.26);
  if(!short)moon(p,w*(portrait?.161:.219),h*(portrait?.316:.248),min(w*.052,h*.043));
  wash(p,mid,base-th*.42,tw*1.17,th*.74,'#6da1f6',.19);
  wash(p,mid,base-th*.051,tw*.79,tw*.141,'#fbb56b',.51);
  wash(p,mid,base-th*.048,tw*.63,tw*.121,'#111533',.85);
  wash(p,mid,base-th*.024,tw*.49,tw*.057,'#1c1932',.78);
  for(const u of [-.38,-.19,.1,.38])wash(p,mid+tw*u,base-th*.03,tw*.12,tw*.039,'#161835',.72);
  // Warm lights on the village windows.
  const spots=portrait?[[.065,.637],[.175,.64],[.91,.647],[.835,.602],[.966,.615]]:
    [[.054,.695],[.105,.52],[.228,.721],[.813,.677],[.957,.699],[.839,.532]];
  glimmer=spots.map(([x,y])=>[x*w,y*h]);
}
function centeredText(p,txt,x,y,fill) {
  const box=p.measureText(txt);
  p.textAlign='left';
  p.fillStyle=fill;p.fillText(txt,x+(box.actualBoundingBoxLeft-box.actualBoundingBoxRight)/2,
    y+(box.actualBoundingBoxAscent-box.actualBoundingBoxDescent)/2);
}
function makeGreeting() {
  const p=headline=surface(w,Math.ceil(subtitleY+titleSize*.39),dpr);
  const text='Merry Christmas';
  p.font='100px Noel, Georgia, serif';
  const test=p.measureText(text),len=test.actualBoundingBoxLeft+test.actualBoundingBoxRight;
  titleSize=min(titleSize,100*w*(portrait?.84:.59)/len);
  p.font=titleSize+'px Noel, Georgia, serif';
  const l=titleSize*len/200;
  const grad=p.createLinearGradient(0,deskTitleY-titleSize*.47,0,deskTitleY+titleSize*.5);
  grad.addColorStop(0,'#fff9dd');grad.addColorStop(.48,'#fff3c7');grad.addColorStop(1,'#ffc96e');
  p.shadowBlur=dpr*15;p.shadowColor='#ffb14488';
  centeredText(p,text,mid,deskTitleY,grad);p.shadowBlur=0;
  // Sample the actual calligraphy to give every particle a target in the finale.
  lettering=[];
  const pixels=p.getImageData(0,0,p.canvas.width,p.canvas.height);
  const step=max(2,Math.round(titleSize*dpr/39));
  for(let y=0;y<pixels.height;y+=step)for(let x=0;x<pixels.width;x+=step){
    if(pixels.data[(y*pixels.width+x)*4+3]>160)lettering.push([x/dpr,y/dpr]);
  }
  for(const side of [-1,1]){
    const x=mid+side*(l+titleSize*.24);
    sparkle(p,x,deskTitleY,titleSize*.12,'#ffdf94');
    sparkle(p,x+side*titleSize*.12,deskTitleY-titleSize*.11,titleSize*.045,'#fff8d7');
    sparkle(p,x-side*titleSize*.05,deskTitleY+titleSize*.2,titleSize*.032,'#ffdc96');
  }
}
function detectLamps() {
  const p=surface(512,768);p.drawImage(fir,0,0,512,768);
  const data=p.getImageData(0,0,512,768).data,rand=seeded(25);
  // A local maximum in the gold fairy lights, excluding the gift boxes.
  for(let y=38;y<601;y++)for(let x=6;x<506;x++){
    const k=(y*512+x)*4;
    if(data[k]<247||data[k+1]<197||data[k+2]<75||data[k+3]<215)continue;
    if(lamps.some(l=>abs(l.x-x)<7&&abs(l.y-y)<7))continue;
    lamps.push({x,y,seed:rand(),freq:1.4+rand()*3,a:rand()});
  }
}
function layout() {
  w=view.clientWidth;h=view.clientHeight;mid=w*.5;
  dpr=min(devicePixelRatio||1,2.5,Math.sqrt(3400000/(w*h)));
  portrait=w/h<.95;short=h<=540;
  view.width=Math.ceil(dpr*w);view.height=Math.ceil(dpr*h);
  g.setTransform(dpr,0,0,dpr,0,0);
  const lower=$('wish').getBoundingClientRect().top;
  const header=document.querySelector('header').getBoundingClientRect().bottom;
  const narrow=w<=520&&w<h;
  titleSize=min(158,h*(portrait?.099:.127));
  deskTitleY=portrait ? max(header+titleSize*.55,h*.137) : h*.094;
  if(short)deskTitleY=h*.094;
  subtitleY=deskTitleY+min(titleSize*.76,w*.105)+(narrow?7:0);
  base=min(lower-h*.014,h*(narrow?.821:.876));
  top=subtitleY+max(short?24:38,h*(portrait?.085:.081));
  th=min(base-top,w*(narrow?1.075:.94));
  if(th<base-top)top=base-th;
  tw=th*2/3;rx=min(w*.439,th*.536);
  sr=th*.061;
  const name=portrait?'alpine-tall':'alpine';
  const request=++token;
  makeGreeting();
  if (!pictures[name]) {
    const img=new Image();img.src='./'+name+'.webp';pictures[name]=img;
  }
  const use=()=>{
    if(request!==token)return;
    sceneArt=pictures[name];buildScene();ready=true;
    $('wish').disabled=$('save').disabled=false;
    render();wake();
  };
  const bg=pictures[name];
  if(bg.complete&&bg.naturalWidth)use();
  else {bg.onload=use;bg.onerror=failed;}
}

// Frost crystals tumble in three axes, with soft near-lens flakes.
const flakeSprites=[0,1,2].map(n=>{
  const p=surface(96,96);p.translate(48,48);
  p.lineWidth=3.2;p.strokeStyle='#edf9ff';p.lineCap='round';
  for(let arm=0;arm<6;arm++){
    p.rotate(PI/3);p.beginPath();p.moveTo(0,0);p.lineTo(0,44);
    for(const side of [-1,1]){
      for(const y of [21,31]){
        p.moveTo(0,y);p.lineTo(side*(n===1?8:11),y+9);
      }
      p.moveTo(0,16);p.lineTo(side*9,6);p.lineTo(0,10);
    }
    p.stroke();if(n===2)dot(p,0,44,3.7,'#fff');
  }
  return p.canvas;
});
function weather(front) {
  g.save();
  const total=Math.round(min(530,max(176,w*h/2500)));
  for(let i=0;i<total;i++){
    const {x,y,a,b,p,r}=particles[i],near=r>.77;
    if(near!==front)continue;
    const v=clock*(.7+b*.5),z=r*r;
    let py=(y*h*1.12+clock*(10+z*48)*(h/850+.4)*(.49+.59*a))%(h*1.12)-.06*h;
    let px=((x+2)*(w+100)+clock*(b-.34)*21+sin(v+p)*(5+21*z))%(w+100)-50;
    const gust=max(0,1-Math.hypot(cursor.x-px,cursor.y-py)/112)*z;
    px+=gust*cursor.dx;py+=gust*cursor.dy;
    const alpha=(.21+b*.57)*(.84+.16*cos(p+v*2.3));
    g.globalAlpha=alpha*(abs(px-mid)<w*.29&&py<subtitleY?.47:1);
    const radius=.42+z*(1.1+a*1.7);
    if(near&&i%8===0){
      const size=(4.3+6*a)*min(1.24,w/580+.21);
      g.save();g.translate(px,py);g.rotate(p+v*.47);g.scale(.56+.44*abs(cos(p+v*.73)),1);
      g.drawImage(flakeSprites[i%3],-size,-size,2*size,2*size);g.restore();
    }else if(r>.949){
      glow(px,py,radius*4.3,'#d3eaff',.64);
    }else{
      dot(g,px,py,radius,'#f0f8ff');
    }
  }
  g.restore();
}
function stars() {
  g.save();g.globalCompositeOperation='lighter';
  for(let i=0;i<82;i++){
    const {x,y,a,b,p}=particles[i],k=.5+.5*sin(p+clock*(.9+a));
    const px=x*w,py=y*h*.49;
    if(abs(px-mid)<w*.28&&py<subtitleY*1.15)continue;
    const c=b>.43?'#ffe3a0':'#a4ceff';
    glow(px,py,5+k*10,c,.22*k);
    sparkle(g,px,py,(1+a**4*7)*(.55+k),c);
  }
  glimmer.forEach(([x,y],i)=>glow(x,y,th*.091,'#ff892a',.19+.09*sin(clock*2+i*2.75)));
  const age=(clock+1.15)%9;
  if(age<1.6){
    const x=w*(.98-.31*age),y=h*(.028+.182*age);
    g.globalAlpha=fade(age,0,1.6,.51);
    const beam=g.createLinearGradient(x,y,x+.104*w,y-.061*h);
    beam.addColorStop(0,'#fff7c8');beam.addColorStop(1,'#75c7ff00');
    g.strokeStyle=beam;g.lineWidth=1.35;g.beginPath();g.moveTo(x,y);g.lineTo(x+.104*w,y-.061*h);g.stroke();
    glow(x,y,14,'#ffdf94',.85);sparkle(g,x,y,5,'#fffdec');
  }
  g.restore();
}
function topper(pop,t) {
  const r=sr*(1+pop*.14+.03*sin(clock*2.75));
  g.save();g.translate(mid,top);
  g.globalCompositeOperation='lighter';
  glow(0,0,r*4.8,colors[0],.64+.09*sin(clock*2));
  glow(0,0,r*1.6,colors[1],.7);
  g.save();g.rotate(clock*.045);
  for(let i=0;i<16;i++){
    g.rotate(PI/8);
    const len=r*(1.9+cos(clock*1.45+i*2)*.4+(i%4===0?1:.01));
    const grad=g.createLinearGradient(0,0,0,-len);
    grad.addColorStop(0,colors[1]+'8a');grad.addColorStop(1,colors[0]+'00');
    g.fillStyle=grad;g.beginPath();g.moveTo(-r*.06,0);g.lineTo(0,-len);g.lineTo(r*.06,0);g.fill();
  }
  g.restore();
  g.globalCompositeOperation='source-over';
  // Double pyramid with an alternating 5-point cross section, projected about Y.
  const angle=.13*sin(clock*1.22)+tau*smooth(t/1.35);
  const project=(x,y,z)=>[(x*cos(angle)+z*sin(angle))*r,y*r,z*cos(angle)-x*sin(angle)];
  const rim=Array.from({length:10},(_,i)=>{
    const a=i*PI/5,s=i%2?.443:1;
    return project(s*sin(a),-s*cos(a),0);
  });
  const faces=[];
  for(const dir of [1,-1]){
    const nose=project(0,0,dir*.33);
    rim.forEach((v,i)=>{
      const b=rim[(i+1)%10];
      const depth=v[2]+b[2]+nose[2];
      faces.push({v,b,nose,depth,i,dir});
    });
  }
  faces.sort((a,b)=>a.depth-b.depth);
  for(const {v,b,nose,i,dir} of faces) {
    const grad=g.createLinearGradient(nose[0],nose[1],(i%2?b:v)[0],(i%2?b:v)[1]);
    const light=(i%2===0)===(dir>0);
    grad.addColorStop(0,light?'#fffef3':colors[1]);
    grad.addColorStop(.63,light?colors[1]:colors[0]);
    grad.addColorStop(1,light?'#fff9d4':colors[3]);
    g.fillStyle=grad;g.beginPath();g.moveTo(...nose.slice(0,2));g.lineTo(...v.slice(0,2));g.lineTo(...b.slice(0,2));g.closePath();g.fill();
    g.strokeStyle='#fff3c28c';g.lineWidth=.8;g.stroke();
  }
  glow(0,0,r*.55,'#ffffdc',.8);
  sparkle(g,-r*.46,-r*.23,r*(.16+.16*cos(clock*3)),'#fffce5');
  g.restore();
}
function tree(t) {
  const impact=clock-(wishes.at(-1)?.time??-2),pop=fade(impact,0,1.55,.32);
  g.drawImage(fir,mid-tw/2,top,tw,th);
  g.save();g.globalCompositeOperation='lighter';
  const scale=th/490,boost=colors===lights.gold?.51:.76;
  for(const l of lamps){
    const x=mid+(l.x/512-.5)*tw,y=top+l.y/768*th;
    const pulse=.5+.5*cos(clock*l.freq+l.seed*tau);
    const wave=max(0,1-abs(1-l.y/768-impact*.91)*5);
    const amp=.32+.57*pulse**2+.16*count/3+wave*.41;
    const radius=(10+11*l.a+8*wave)*scale;
    const c=l.seed>.76?colors[1]:colors[0];
    glow(x,y,radius,c,amp*boost);
    if(l.seed<.31&&pulse>.76)sparkle(g,x,y,scale*(pulse-.76)*34,colors[2]);
  }
  // Light filaments orbit the boughs. The rear arcs are occluded by the fir.
  const span=count>=2?.97:.48;
  for(let i=0;i<106;i++){
    const p=particles[i],phase=(p.x+.037*clock)%1;
    const a=phase*18.85+clock*.83;
    const radius=th*(.091+phase*.321);
    const x=mid+sin(a)*radius+(p.b-.5)*th*.065,y=top+th*(phase*.861+.054+.039*cos(a));
    if(cos(a)<0&&abs(x-mid)<radius*.81)continue;
    const k=span*(.56+.44*sin(p.p+clock*2.4));
    glow(x,y,scale*(6+7*p.a),colors[0],k);
    g.globalAlpha=k;dot(g,x,y,.8+p.a*1.3,colors[2]);g.globalAlpha=1;
  }
  g.restore();
  topper(pop,t);
}
function wishBurst(b) {
  const s=clock-b.time;
  if(s<=0||s>2.5)return;
  g.save();g.globalCompositeOperation='lighter';
  const x=b.x*w,y=b.y*h;
  for(let i=0;i<72;i++){
    const p=particles[i],u=clamp(s/(.76+p.x*.8)),k=1-u;
    const r=th*(.035+.255*p.r)*(1-k*k*k);
    const px=x+r*sin(p.p),py=y+r*cos(p.p)+th*(.18*u*u-.15*u);
    glow(px,py,9,colors[0],k*.87);sparkle(g,px,py,k*(2+p.b*6),colors[2]);
  }
  for(let i=0;i<132;i++){
    const p=particles[i],f=s*.67-i*.0027;
    if(f<0||f>1)continue;
    const a=13*f+PI*b.n,z=cos(a),r=th*(1-f)*.5;
    const px=mid+sin(a)*r+(p.r-.5)*th*.05;
    if(z<0&&abs(px-mid)<r*.64)continue;
    const py=top+th*((1-f)*.91+.038*z+(p.y-.5)*.062);
    g.globalAlpha=(1-i/135)*fade(f,0,1,.12);
    glow(px,py,15,colors[0],.23);sparkle(g,px,py,1+4*p.b,colors[2]);
  }
  g.restore();
}

function firework(x,y,start,scale,color,t) {
  const dt=t-start;
  if(dt<-.69||dt>2.85)return;
  const size=scale*min(h,w*.84);
  g.save();g.globalCompositeOperation='lighter';
  if(dt<0) {
    const py=y+dt*dt*h*.84;
    glow(x,py,18,color,.9);
    for(let i=0;i<20;i++){
      g.globalAlpha=1-i/20;dot(g,x+sin(i)*1.2,py+i*3,1.45,'#ffe29c');
    }
  }else{
    const radius=size*(1-Math.exp(-2.6*dt));
    glow(x,y,size*.9,color,.36*Math.exp(-dt*4));
    for(let i=0;i<132;i++){
      const p=particles[i],u=dt/(1.5+1.35*p.b);
      if(u>=1)continue;
      const a=p.p,dx=cos(a)*(.4+p.x*.65),dy=sin(a)*(.4+p.x*.65),c=i%4?color:'#ffe5a9';
      const px=x+dx*radius,py=y+dy*radius+dt**2*size*.14;
      g.globalAlpha=(1-u)**1.22*(.81+.19*sin(i+dt*14));
      glow(px,py,8.5,c,.62);
      dot(g,px,py,1.28,c);
      for(let j=1;j<5;j++){
        const s=max(0,dt-.026*j),r=size*(1-Math.exp(-2.6*s));
        g.globalAlpha*=.69;dot(g,x+dx*r,y+dy*r+s*s*size*.14,1,c);
      }
    }
  }
  g.restore();
}
function auroraBeam(color) {
  const p=surface(40,192);
  const curtain=p.createLinearGradient(0,0,0,192);
  for(const [offset,alpha] of [[0,'00'],[.43,'40'],[.74,'9c'],[.83,'fe'],[.9,'52'],[1,'00']])
    curtain.addColorStop(offset,color+alpha);
  p.fillStyle=curtain;p.fillRect(0,0,40,192);
  p.globalCompositeOperation='destination-in';
  const feather=p.createLinearGradient(0,0,40,0);
  feather.addColorStop(0,'#fff0');feather.addColorStop(.5,'#fff');feather.addColorStop(1,'#fff0');
  p.fillStyle=feather;p.fillRect(0,0,40,192);
  return p.canvas;
}
const beams=['#40ffcd','#9187ff'].map(auroraBeam);
function skyShow(t) {
  g.save();g.globalCompositeOperation='lighter';
  const alpha=fade(t,.4,10,1.8);
  g.transform(1,0,-.16*w/h,1,0,0);
  // A moving curtain of two-tone aurora over the distant mountains.
  for(let i=0;i<2;i++){
    for(let j=-8;j<193;j++){
      const f=j/170,a=f*8+.53*t+i;
      const y=h*(.28+sin(a)*.06+.02*cos(a*2.1));
      g.globalAlpha=alpha*(.025+.055*(.5+.5*cos(a*2-.7*t))+.013*sin(j*1.07+t));
      g.drawImage(beams[i],w*(f-.027),y-h*.245,w*.054,h*.29);
    }
  }
  g.restore();
  firework(.78*w,h*.31,1.68,.157,'#ffc46a',t);
  firework(.19*w,h*.41,2.6,.129,'#ff7895',t);
  firework(.9*w,h*.19,4.1,.108,'#9ceaff',t);
  firework(.28*w,h*.23,5.4,.163,'#ffc25c',t);
  firework(.76*w,h*.41,6.8,.178,'#ff789a',t);
  firework(.14*w,h*.32,7.4,.11,'#a2dfff',t);
  firework(.86*w,h*.29,8.1,.144,'#ffd786',t);
}
function sleigh(t) {
  const u=(t-.52)/6.13;
  if(u<0||u>1.18)return;
  const size=min(w*.62,h*.411);
  function track(f) {
    const x=mix(-size*.58,w+size*.58,f);
    const y=h*(.154+.166*(2*f-1)**2+.026*sin(4*PI*f));
    const angle=Math.atan(h*(.664*(2*f-1)+.104*PI*cos(4*PI*f))/(w+size*1.16));
    return {x,y,angle};
  }
  const {x,y,angle}=track(u);
  g.save();g.globalCompositeOperation='lighter';
  for(let i=0;i<220;i++){
    const p=particles[i],s=i/220,z=track(u-.194*s);
    const px=z.x-size*(.465*cos(z.angle)+.08*sin(z.angle))+(p.x-.5)*size*.16*s;
    const py=z.y+size*(.08*cos(z.angle)-.465*sin(z.angle))+size*(s*(p.y-.5)*.18+s*s*.135);
    g.globalAlpha=(1-s)**1.4;
    glow(px,py,size*.041,'#ffaf32',.24);
    sparkle(g,px,py,p.a*size*.016+.7,'#ffe19b');
  }
  g.restore();g.save();g.translate(x,y);g.rotate(angle);
  window.drawSleigh(g,t,size);g.restore();
}
function train(t,front) {
  if(t<=0||t>=10)return;
  g.save();g.globalAlpha=fade(t,0,10,.72);
  g.translate(mid,base-th*.043);
  window.drawTrain(g,t,rx,front);g.restore();
}
function greeting(t) {
  const opacity=t<1?1-smooth(t/.62):smooth((t-6.4)/1.2);
  g.save();g.globalAlpha=opacity;
  g.drawImage(headline.canvas,0,0,headline.canvas.width/dpr,headline.canvas.height/dpr);
  const label=['愿你所盼，皆如愿','第一颗星，送你平安','第二颗星，送你喜乐','圣诞快乐，愿你岁岁欢喜'][count];
  const fs=max(short?12:14,min(h*.022,w*.037,23));
  g.font='500 '+fs+'px "Songti SC", "SimSun", serif';
  g.fillStyle='#ffebb7';g.textAlign='center';g.textBaseline='middle';
  const dx=fs*1.32,half=(label.length-1)*dx*.5;
  [...label].forEach((a,i)=>g.fillText(a,mid-half+dx*i,subtitleY));
  for(const side of [-1,1]){
    const x=mid+side*(half+fs*1.52),len=min(55,w*.072);
    const grad=g.createLinearGradient(x,0,x+len*side,0);
    grad.addColorStop(0,'#fdda91');grad.addColorStop(1,'#ffdd9000');
    g.fillStyle=grad;g.fillRect(x,subtitleY,side*len,1);
    sparkle(g,x,subtitleY,4,'#ffe1a8');
  }
  if(t>4.65&&t<8.75){
    g.globalCompositeOperation='lighter';
    const f=smooth((t-4.65)/2.55);
    for(let i=0;i<lettering.length;i++){
      const [x,y]=lettering[i],p=particles[i%620];
      const k=smooth((f-p.a*.24)*1.36);
      const px=mix(mid+(p.x-.5)*w*.82,x,k),py=mix(top+(p.y-.5)*h*.28,y,k);
      g.globalAlpha=fade(t,4.65,8.75,1.25)*(.53+.47*cos(p.p+t*4));
      if(i%5===0)glow(px,py,8,'#ffb229',.48);
      sparkle(g,px,py,1+p.a*2.8,'#ffdd8f');
    }
  }
  g.restore();
}
function render(){
  if(!ready)return;
  const t=clock-show;
  g.drawImage(backdrop.canvas,0,0,w,h);
  stars();
  if(t<11)skyShow(t);
  weather(false);
  train(t,false);tree(t);train(t,true);
  if(t<9)sleigh(t);
  for(const b of wishes)wishBurst(b);
  weather(true);greeting(t);
}

function animate(now) {
  frame=0;
  if(!playing||document.hidden||!ready||$('viewer').open)return;
  if(last&&now-last<14){wake();return;}
  if(last)clock+=min(.12,(now-last)/1000);
  last=now;
  cursor.dx*=.91;cursor.dy*=.91;
  if(!done&&count===3&&clock-show>10.42)finish();
  render();wake();
}
function wake(){
  if(ready&&!frame&&playing&&!document.hidden&&!$('viewer').open)frame=requestAnimationFrame(animate);
}
function sync(){
  last=0;
  const stop=!playing||document.hidden||$('viewer').open;
  window.NoelMusic.pause(stop);
  if(stop){cancelAnimationFrame(frame);frame=0;}
  else wake();
}
function buttonName(id,label) {
  $(id).title=label;$(id).setAttribute('aria-label',label);
}
function motion(on) {
  playing=on;
  document.body.toggleAttribute('data-paused',!on);
  buttonName('motion',on?'暂停动效':'播放动效');
  sync();
}
function audio(on) {
  audioChosen=true;
  sound=window.NoelMusic.set(on);
  $('music').setAttribute('aria-pressed',String(sound));
  buttonName('music',sound?'关闭音乐':'开启音乐');
  if(on&&!sound)notice('当前设备暂不支持音乐');
}
function finish(){
  done=true;document.body.dataset.scene='finale';
  $('action').textContent='再看一次';
  $('wish').disabled=false;
  $('live').textContent='圣诞快乐！可以再看一次。';
}
function wish(e){
  if(!ready||(!done&&count===3))return;
  if(!audioChosen&&!reduce.matches)audio(true);
  const replay=done;
  count=min(3,count+1);
  if(count===3){
    done=false;show=clock;
    document.body.dataset.scene='flight';
    $('wish').disabled=true;
    if(!playing){
      // Respect reduced motion and manual pause with a still of the surprise.
      show=clock-3.81;finish();
    }
  }
  for(const [i,star] of [...$('count').children].entries())star.classList.toggle('lit',i<count);
  if(!replay&&!done)$('action').textContent=['','再点一次','开启惊喜','星愿成真'][count];
  $('live').textContent=['','已点亮一颗星，还差两次。','已点亮两颗星，再点一次就有惊喜。','星愿成真！礼物列车与圣诞雪橇来了。'][count];
  const hit=e.target===view;
  const b={x:hit?e.clientX/w:.5,y:hit?e.clientY/h:(top+th*.68)/h,time:clock,n:count};
  if(playing){
    wishes.push(b);
    if(wishes.length>3)wishes.shift();
  }else wishes.length=0;
  window.NoelMusic.tap(count);
  render();wake();
}
let noteTimer,photoURL;
function notice(message) {
  $('notice').textContent=message;clearTimeout(noteTimer);
  noteTimer=setTimeout(()=>$('notice').textContent='',3500);
}
function failed(){ $('notice').textContent='雪景加载失败，请刷新重试。'; }
function save() {
  if(!ready||$('viewer').open)return;
  const snapshot=surface(w,h,min(3,Math.sqrt(5400000/(w*h))));
  const quality=snapshot.canvas.width/w;
  snapshot.drawImage(view,0,0,w,h);
  // During the fly-by keep the sky open and stamp the greeting on the snow.
  if(clock-show>.7&&clock-show<7.2){
    const size=min(h*.077,w*.091);
    snapshot.font=size+'px Noel, Georgia, serif';
    snapshot.shadowColor='#28304e';snapshot.shadowBlur=quality*6;
    centeredText(snapshot,'Merry Christmas',mid,h*.949,'#ffedbe');
  }
  snapshot.canvas.toBlob(blob=>{
    if(!blob)return notice('无法生成图片，请稍后重试');
    photoURL=URL.createObjectURL(blob);
    $('capture').src=$('download').href=photoURL;
    $('viewer').showModal();sync();
  },'image/jpeg',.96);
}
$('close').onclick=()=>$('viewer').close();
$('viewer').addEventListener('close',()=>{
  URL.revokeObjectURL(photoURL);$('capture').removeAttribute('src');sync();
});
$('viewer').onclick=e=>{if(e.target===$('viewer'))$('viewer').close();};
$('motion').onclick=()=>motion(!playing);
$('music').onclick=()=>{if(!playing&&!sound)motion(true);audio(!sound);};
$('save').onclick=save;$('wish').onclick=wish;view.onclick=wish;
view.addEventListener('pointermove',e=>{
  if(!playing)return;
  const x=e.clientX,y=e.clientY;
  cursor.dx=max(-50,min(50,cursor.dx+(x-cursor.x)*.42));
  cursor.dy=max(-50,min(50,cursor.dy+(y-cursor.y)*.42));
  cursor.x=x;cursor.y=y;
},{passive:true});
for(const button of document.querySelectorAll('[data-light]')){
  button.onclick=()=>{
    colors=lights[button.dataset.light];
    for(const b of document.querySelectorAll('[data-light]'))b.setAttribute('aria-pressed',String(b===button));
    $('live').textContent=button.title+'灯光';
    render();
  };
}
document.addEventListener('visibilitychange',sync);
reduce.addEventListener?.('change',e=>motion(!e.matches));
motion(playing);
function loadFir(){
  return new Promise((resolve,reject)=>{
    fir.onload=resolve;fir.onerror=reject;fir.src='./fir.webp';
  });
}
Promise.all([loadFir(),document.fonts.load('100px Noel').catch(()=>[])]).then(()=>{
  detectLamps();layout();
  if(window.ResizeObserver)new ResizeObserver(()=>{
    if(view.clientWidth!==w||view.clientHeight!==h)layout();
  }).observe(view);
  else addEventListener('resize',layout);
}).catch(failed);
})();
