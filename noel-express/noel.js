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
// Capacity hints stay local. Devices with no hints retain the normal preset.
const lean=!!navigator.connection?.saveData||(navigator.deviceMemory>0&&navigator.deviceMemory<=2)
  ||(navigator.hardwareConcurrency>0&&navigator.hardwareConcurrency<=2);
let colors=lights.gold, playing=!reduce.matches, sound=false;
let w,h,dpr,mid,top,base,th,tw,rx,sr,portrait,short,deskTitleY,subtitleY,titleSize;
let clock=0,last=0,frame=0,count=0,show=-100,done=false,ready=false;
let wide,heroX,heroWidth,heroLeft,captionY,inkTop,titleLayout;
let backdrop,headline,lamps=[],glimmer=[],sceneArt,token=0;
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
  // The original painting stays visible: a soft ink wash reserves space for the letterpress title.
  const ink = wide?p.createLinearGradient(0,0,w,0):p.createLinearGradient(0,0,0,h);
  if(wide) {ink.addColorStop(0,'#101d38b8');ink.addColorStop(.38,'#102137a1');ink.addColorStop(.66,'#12203a15');ink.addColorStop(1,'#101b321c');}
  else {ink.addColorStop(0,'#1018295c');ink.addColorStop(.36,'#101b3010');ink.addColorStop(.78,'#13223b00');ink.addColorStop(1,'#0e1b2b73');}
  p.fillStyle=ink;p.fillRect(0,0,w,h);
  const grad=p.createLinearGradient(0,h*.72,0,h);
  grad.addColorStop(0,'#00144300');grad.addColorStop(1,'#041634b0');
  p.fillStyle=grad;p.fillRect(0,h*.74,w,h*.26);
  if(!short)moon(p,w*(wide?.89:.169),h*(wide?.226:.393),min(w*.043,h*.032));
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
// Printable typography lives on canvas, so the saved card includes the same poster.
function tracked(p,txt,x,y,spacing,align='left') {
  const letters=[...txt]; const width=letters.reduce((a,c)=>a+p.measureText(c).width,0)+spacing*(letters.length-1);
  if(align==='center')x-=width/2;
  for(const c of letters){p.fillText(c,x,y);x+=p.measureText(c).width+spacing;}
  return width;
}
function makeGreeting() {
  const left=wide, maxWidth=heroWidth;
  const p=headline=surface(w,Math.ceil(captionY+22),dpr);
  p.fillStyle='#f4e7ce';p.textAlign='left';p.textBaseline='alphabetic';
  const tiny=short?8:(wide?10:9), pad=wide?15:10;
  p.font='600 '+tiny+'px Arial,sans-serif';
  const k='Nº 1225    /    WINTER EDITION',tracking=wide?2.15:1.65;
  const metric=[...k].reduce((a,c)=>a+p.measureText(c).width,0)+tracking*(k.length-1);
  const start=left?heroLeft:heroX-metric/2;
  if(wide){p.fillStyle='#b76467';p.fillRect(start,inkTop-tiny*.78,21,3);}
  p.fillStyle='#f3dbaf';tracked(p,k,start+(left?31:0),inkTop,tracking);
  const serif='Georgia,"Times New Roman",serif', script='Noel,Georgia,serif';
  const sizing=(word,font,baseSize,limit)=>{
    p.font='100px '+font;const m=p.measureText(word),width=m.actualBoundingBoxLeft+m.actualBoundingBoxRight;
    return min(baseSize,100*limit/width);
  };
  const first=sizing('Merry',serif,titleSize*.94,maxWidth*.89),second=sizing('Christmas',script,titleSize*1.015,maxWidth);
  const row1=inkTop+first*(wide?.86:.84)+pad,row2=row1+second*.67;
  titleLayout={row1,row2};const words=[['Merry',serif,first,row1,0,'#fcf5e6'],['Christmas',script,second,row2,wide?titleSize*.11:0,'#f4d2a0']];
  for(const [word,font,size,y,indent,col] of words) {
    p.font=size+'px '+font;const m=p.measureText(word);
    const width=m.actualBoundingBoxLeft+m.actualBoundingBoxRight;
    const x=(left?heroLeft+indent:heroX-width/2)+m.actualBoundingBoxLeft;
    p.shadowColor='#101a2c96';p.shadowBlur=4*dpr;p.shadowOffsetY=2*dpr;p.fillStyle=col;p.fillText(word,x,y);
    p.shadowBlur=0;p.shadowOffsetY=0;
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
  w=view.clientWidth;h=view.clientHeight;
  portrait=w/h<.95;short=h<=540;wide=!portrait&&w/h>1.12;
  mid=w*(wide?.7:.50); heroX=w*(wide?.25:.5);heroLeft=w*(short?.061:.068);
  // A pixel budget caps animated layers, not the CSS controls or the input artwork.
  dpr=min(devicePixelRatio||1,lean?1.4:(portrait?2.4:2),Math.sqrt((portrait?1750000:2500000)/(w*h)));
  view.width=Math.ceil(dpr*w);view.height=Math.ceil(dpr*h);
  g.setTransform(dpr,0,0,dpr,0,0);
  const lower=document.querySelector('.dock').getBoundingClientRect().top;
  const header=document.querySelector('header').getBoundingClientRect().bottom;
  const room=lower-header;
  heroWidth=wide?w*.42:w*.81;
  titleSize=wide?min(w*.135,room*.265,206):min(w*.195,room*.14,121);
  inkTop=wide?header+room*.223:header+min(38,max(18,room*.044));
  captionY=inkTop+titleSize*(wide?1.68:1.59)+(wide?35:23);
  deskTitleY=inkTop+titleSize;subtitleY=captionY;
  base=lower-max(13,room*.026);
  const budget=wide?room*.89:max(80,base-captionY-max(37,room*.073));
  th=min(budget,wide?w*.56:w*1.22);
  top=base-th;tw=th*2/3;rx=min(w*(wide?.271:.438),th*.52);sr=th*.049;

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
  const total=Math.round((lean?.65:1)*min(310,max(portrait?98:125,w*h/3900)));
  for(let i=0;i<total;i++){
    const {x,y,a,b,p,r}=particles[i],near=r>.77;
    if(near!==front)continue;
    const v=clock*(.7+b*.5),z=r*r;
    let py=(y*h*1.12+clock*(10+z*48)*(h/850+.4)*(.49+.59*a))%(h*1.12)-.06*h;
    let px=((x+2)*(w+100)+clock*(b-.34)*21+sin(v+p)*(5+21*z))%(w+100)-50;
    const gust=max(0,1-Math.hypot(cursor.x-px,cursor.y-py)/112)*z;
    px+=gust*cursor.dx;py+=gust*cursor.dy;
    const alpha=(.21+b*.57)*(.84+.16*cos(p+v*2.3));
    g.globalAlpha=alpha*(abs(px-heroX)<heroWidth*.52&&py<captionY?.37:1);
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
let airglow=null;
function polarHaze(){
  if(!airglow){
    const p=surface(420,89);p.globalCompositeOperation='lighter';
    for(let j=0;j<2;j++)for(let x=-12;x<433;x+=2){
      const f=x/420,y=41+Math.sin(f*(j?7.1:8.4)+j)*12+f*(j?2:13);
      const edge=Math.sin(Math.PI*clamp(f))**1.3;
      p.globalAlpha=(j?.16:.22)*edge*(.7+.3*Math.sin(x*.63+j));
      p.drawImage(beams[j],x-2,y-38,5.5,48+9*Math.cos(f*9));
    }
    airglow=p.canvas;
  }
  const a=.42+.1*sin(clock*.24);g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;
  const x=wide?w*.39:w*.01, y=wide?h*.082:h*.285;
  g.drawImage(airglow,x+w*.009*sin(clock*.12),y,w*(wide?.62:1.04),h*(wide?.31:.16));g.restore();
}
function stars() {
  g.save();g.globalCompositeOperation='lighter';
  for(let i=0;i<(portrait?40:58);i++){
    const {x,y,a,b,p}=particles[i],k=.5+.5*sin(p+clock*(.9+a));
    const px=x*w,py=y*h*.49;
    if(abs(px-heroX)<heroWidth*.52&&py<captionY*1.07)continue;
    const c=b>.43?'#ffe3a0':'#a4ceff';
    glow(px,py,5+k*10,c,.22*k);
    sparkle(g,px,py,(1+a**4*7)*(.55+k),c);
  }
  glimmer.forEach(([x,y],i)=>{
    const b=wishes.find(v=>v.n===2),elapsed=b?clock-b.time:-10;
    const response=elapsed>=0?Math.exp(-((elapsed-i*.16-.32)**2)/.085):0;
    glow(x,y,th*(.063+.055*response),'#ffac57',.18+.07*sin(clock*1.6+i*2.75)+.67*response);
    if(response>.3)glow(x,y,th*.027,'#ffdca5',.8*response);
  });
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
  // Always draw the complete original tree at the same upright coordinates.
  g.drawImage(fir,mid-tw/2,top,tw,th);
  g.save();g.globalCompositeOperation='lighter';
  const scale=th/490,boost=colors===lights.gold?.51:.76;
  for(let li=0;li<lamps.length;li+=lean?2:1){const l=lamps[li];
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
  const span=count>=2?.84:.42, inherited=g.globalAlpha;
  for(let i=0;i<(portrait?64:90);i++){
    const p=particles[i],phase=(p.x+.037*clock)%1;
    const a=phase*18.85+clock*.83;
    const radius=th*(.091+phase*.321);
    const x=mid+sin(a)*radius+(p.b-.5)*th*.065,y=top+th*(phase*.861+.054+.039*cos(a));
    if(cos(a)<0&&abs(x-mid)<radius*.81)continue;
    const k=span*(.56+.44*sin(p.p+clock*2.4));
    glow(x,y,scale*(6+7*p.a),colors[0],k);
    g.globalAlpha=inherited*k;dot(g,x,y,.8+p.a*1.3,colors[2]);g.globalAlpha=inherited;
  }
  g.restore();
  topper(pop,t);
  // One soft, localised star bloom on the third wish: no screen-wide flash.
  if(playing&&count===3&&t>=0&&t<1.14){
    const a=Math.sin(PI*clamp(t/1.14))**1.4;
    g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.56*a;
    glow(mid,top,sr*(2.1+1.5*a),colors[1],.69);
    sparkle(g,mid,top,sr*(.72+.76*a),'#fff5d7',.77);g.restore();
  }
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

// Three distinct aerial shells: a beaded double ring, six branching ice crystals,
// and long willow tails. Their light touches only a small patch of snow.
function firework(x,y,start,scale,color,t,shape='ring'){
  const dt=t-start;if(dt<-.69||dt>2.85)return;
  const size=scale*min(h,w*.84),soft=lean||portrait,R=Math.min(170,size);
  g.save();g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round';
  if(dt<0){
    const f=clamp((dt+.69)/.69),s=1-f,py=y+s*s*h*.38,px=x+sin(f*PI)*R*.065;
    g.globalAlpha=.75*smooth(f*5);g.strokeStyle=color;g.lineWidth=1;
    g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px+R*.01,py+R*.1,px+R*.03,py+R*.28);g.stroke();
    glow(px,py,9,color,.68);dot(g,px,py,1.4,'#ffead3');g.restore();return;
  }
  const flash=Math.exp(-dt*7.5),u=1-Math.exp(-dt*2.9);
  g.globalAlpha=1;glow(x,y,R*.54,color,.29*flash);
  g.save();g.translate(x,h*.82);g.scale(1,.105);
  glow(0,0,R*(1.4+.5*u),color,.14*Math.exp(-dt*2.1));g.restore();
  if(shape==='crystal'){
    // Each of six arms has a moving tip and two symmetric pairs of twigs.
    const alpha=fade(dt,-.025,2.35,.25)*(1-clamp(dt/3.05)),gr=dt*dt*R*.075;
    g.save();g.translate(x,y+gr);g.rotate(-.23+dt*.055);g.lineWidth=soft?1.1:1.45;
    for(let j=0;j<6;j++){
      const reach=R*u*(.86+.04*cos(j*3));
      g.strokeStyle=color;g.globalAlpha=.73*alpha;g.beginPath();g.moveTo(0,-reach*.1);
      g.lineTo(0,-reach);
      for(const k of [.43,.66]){
        const growth=clamp((dt-.11-k*.19)*4),off=reach*.17*growth;
        g.moveTo(0,-reach*k);g.lineTo(off,-reach*k-off*.58);
        g.moveTo(0,-reach*k);g.lineTo(-off,-reach*k-off*.58);
      }
      g.stroke();g.globalAlpha=alpha;
      sparkle(g,0,-reach,1.8+1.8*(1-clamp(dt/2)), '#f5fcff');
      for(let n=1;n<5;n++){
        const q=particles[j*7+n],sp=reach*(.29+.78*q.r),z=(q.b-.5)*R*.21*u;
        dot(g,z,-sp+.04*R*dt*dt,1+q.a*.85,color);
      }
      g.rotate(PI/3);
    }
    g.restore();
  }else if(shape==='willow'){
    const n=soft?26:43;
    for(let j=0;j<n;j++){
      const p=particles[j],angle=tau*(j+.22*p.a)/n;
      const life=1.39+1.26*p.b,k=clamp(dt/life);if(k>=1)continue;
      const loc=s=>{const q=1-Math.exp(-2.75*s);
        return [x+cos(angle)*R*(.72+.36*p.a)*q*(1-.11*clamp(s/2.6)),y+sin(angle)*R*(.67+.24*p.r)*q+R*(.14+.067*p.b)*s*s];};
      const head=loc(dt),tail=loc(max(0,dt-(.12+.21*p.b))),bend=loc(max(0,dt-(.06+.11*p.b)));
      g.globalAlpha=(1-k)**1.04*.78;g.strokeStyle=j%6?color:'#ffe6ac';g.lineWidth=.68+.57*p.a;
      g.beginPath();g.moveTo(...tail);g.quadraticCurveTo(...bend,...head);g.stroke();
      g.globalAlpha=(1-k)**.74;dot(g,...head,.79+.95*p.r,j%4?color:'#fff1c3');
      if(j%8===0)glow(...head,6,color,.45);
    }
  }else{
    const n=soft?38:58,turn=.18+.33*sin(start),ax=cos(turn),ay=sin(turn);
    for(let j=0;j<n;j++){
      const p=particles[j],angle=tau*j/n,depth=sin(angle),k=clamp(dt/(1.55+p.b*.74));
      if(k>=1)continue;
      const r=R*u*(.94+.037*p.a),v=depth*.69,px=x+r*(cos(angle)*ax-v*ay),py=y+r*(cos(angle)*ay+v*ax)+dt*dt*R*.067;
      g.globalAlpha=(1-k)**.9*(.74+.26*p.b);dot(g,px,py,.95+p.a*1.16,color);
      if(j%5===0){glow(px,py,6.3,color,.5);sparkle(g,px,py,2.2*(1-k),'#fff0cd');}
      if(j%2===0){const a=angle+.19;const rr=r*.64;
        dot(g,x+rr*cos(a),y+rr*sin(a)*.84+dt*dt*R*.037,.75+p.a*.73,'#ffeaca');}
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
  firework(.78*w,h*.31,1.68,.157,'#ffc46a',t,'ring');
  firework(.19*w,h*.41,2.6,.129,'#9ceaff',t,'crystal');
  firework(.9*w,h*.19,4.1,.108,'#eab99c',t,'willow');
  firework(.28*w,h*.23,5.4,.163,'#ffc25c',t,'ring');
  firework(.76*w,h*.41,6.8,.178,'#ff789a',t,'willow');
  firework(.14*w,h*.32,7.4,.11,'#a2dfff',t,'crystal');
  firework(.86*w,h*.29,8.1,.144,'#ffd786',t,'willow');
}
function sleigh(t) {
  const u=(t-.52)/6.13;
  if(u<0||u>1.18)return;
  const size=min(w*.62,h*.411);
  function track(f) {
    const x=mix(-size*.58,w+size*.58,f);
    const lift=portrait?.115:.166, drift=portrait?.016:.026, center=portrait?.327:.154;
    const y=h*(center+lift*(2*f-1)**2+drift*sin(4*PI*f));
    const angle=Math.atan(h*(4*lift*(2*f-1)+4*PI*drift*cos(4*PI*f))/(w+size*1.16));
    return {x,y,angle};
  }
  const {x,y,angle}=track(u);
  g.save();g.globalCompositeOperation='lighter';
  const N=portrait?104:155;
  for(let i=0;i<N;i++){
    const p=particles[i],s=i/N,z=track(u-.194*s);
    const px=z.x-size*(.465*cos(z.angle)+.08*sin(z.angle))+(p.x-.5)*size*.16*s;
    const py=z.y+size*(.08*cos(z.angle)-.465*sin(z.angle))+size*(s*(p.y-.5)*.18+s*s*.135);
    g.globalAlpha=(1-s)**1.4;
    glow(px,py,size*.041,'#ffaf32',.24);
    sparkle(g,px,py,p.a*size*.016+.7,'#ffe19b');
  }
  g.restore();g.save();g.translate(x,y);g.rotate(angle);
  window.drawSleigh(g,t,size);g.restore();
}
function greeting(t) {
  g.save();
  g.drawImage(headline.canvas,0,0,headline.canvas.width/dpr,headline.canvas.height/dpr);
  const labels=['圣诞快乐！','第一颗星，送你平安。','第二颗星，送你喜乐。','星愿已送达，愿你岁岁欢喜。'];
  const fontSize=wide?max(12,min(18,w*.014,h*.026)):max(12,min(16,w*.035));
  g.shadowColor='#0c1628';g.shadowBlur=5*dpr;
  g.font='500 '+fontSize+'px "PingFang SC","Microsoft YaHei",sans-serif';g.textBaseline='middle';g.textAlign='left';g.fillStyle='#fff5dd';
  tracked(g,labels[count],wide?heroLeft:heroX,captionY,wide?1.1:.6,wide?'left':'center');
  g.shadowBlur=0;
  if(wide&&!short){
    const y=captionY+33,x=heroLeft+1,len=min(136,w*.098);
    g.strokeStyle='#ead7b693';g.lineWidth=.9;g.beginPath();g.moveTo(x,y);g.lineTo(x+len,y);g.stroke();
    for(const f of [0,.46,1]){dot(g,x+f*len,y,3.1,'#d4ad83');dot(g,x+f*len,y,1.25,'#173040');}
    g.font='9px Arial,sans-serif';g.fillStyle='#ede1c7';tracked(g,'THE MIDNIGHT LINE',x,y+16,1.4);
  }
  g.restore();
}
function render(){
  if(!ready)return;
  const t=clock-show;
  g.drawImage(backdrop.canvas,0,0,w,h);
  polarHaze();stars();
  if(t<11)skyShow(t);
  weather(false);
  tree(t);
  if(t<9)sleigh(t);
  for(const b of wishes)wishBurst(b);
  weather(true);greeting(t);
}

function animate(now) {
  frame=0;
  if(!playing||document.hidden||!ready||$('viewer').open)return;
  if(last&&now-last<(lean?38:portrait?30:16)){wake();return;}
  if(last)clock+=min(.12,(now-last)/1000);
  last=now;
  cursor.dx*=.91;cursor.dy*=.91;
  if(!done&&count===3&&clock-show>10.96)finish();
  render();wake();
}
function wake(){
  if(ready&&!frame&&playing&&!document.hidden&&!$('viewer').open)frame=requestAnimationFrame(animate);
}
function sync(){
  last=0;
  const stop=!playing||document.hidden||$('viewer').open;
  window.NoelMusic.pause(document.hidden||$('viewer').open);
  if(stop){cancelAnimationFrame(frame);frame=0;}
  else wake();
}
function buttonName(id,label) {
  $(id).title=label;$(id).setAttribute('aria-label',label);
}
function motion(on) {
  playing=on;
  if(!on&&count===3&&!done){show=clock-3.81;finish();render();}
  document.body.toggleAttribute('data-paused',!on);
  buttonName('motion',on?'暂停动效':'播放动效');
  $('motion').setAttribute('aria-pressed',String(on));
  sync();
}
function audio(on) {

  sound=window.NoelMusic.set(on);
  $('music').setAttribute('aria-pressed',String(sound));
  buttonName('music',sound?'关闭音乐':'开启音乐');
  if(on&&!sound)notice('当前设备暂不支持音乐');
}
function finish(){
  done=true;document.body.dataset.scene='finale';
  $('action').textContent='重新许愿';$('wish').disabled=false;
  $('live').textContent='星愿已送达。再点一次可回到许愿起点。';
}
function updateStars(){
  for(const [i,star] of [...$('count').children].entries())star.classList.toggle('lit',i<count);
}
function resetWishes(){
  count=0;done=false;show=-100;wishes.length=0;
  document.body.dataset.scene='winter';$('wish').disabled=false;
  $('action').textContent='许个愿';$('live').textContent='可以再次点亮三颗星。';
  updateStars();render();wake();
}
function wish(e){
  if(!ready||(count===3&&!done))return;
  const hit=e.target===view;
  if(hit){
    const x=e.clientX,y=e.clientY,depth=clamp((y-top)/th);
    const half=max(23,tw*(.045+.52*depth));
    if(abs(x-mid)>half||y<top-sr*1.35||y>base+10)return;
  }
  if(done){resetWishes();return;}
  count++;updateStars();
  const b={x:hit?e.clientX/w:mid/w,y:hit?e.clientY/h:(top+th*.68)/h,time:clock,n:count};
  if(playing){wishes.push(b);if(wishes.length>3)wishes.shift();}else wishes.length=0;
  $('live').textContent=['','第一颗星点亮了，还差两颗。','窗灯亮起了，再点一次开启惊喜。','星愿已点亮。烟花绽放，圣诞老人乘雪橇飞过。'][count];
  if(count===3){
    show=playing?clock:clock-3.81;
    document.body.dataset.scene='flight';$('action').textContent='星愿放映中';$('wish').disabled=true;
    if(!playing)finish();
  }else $('action').textContent=count===1?'再点一次':'开启惊喜';
  window.NoelMusic.tap(count);render();wake();
}
let noteTimer,photoURL,photoPending=false;
function notice(message) {
  $('notice').textContent=message;clearTimeout(noteTimer);
  noteTimer=setTimeout(()=>$('notice').textContent='',3500);
}
function failed(){ $('notice').textContent='雪景加载失败，请刷新重试。'; }
function save() {
  if(!ready||$('viewer').open)return;
  if(photoPending)return;
  photoPending=true;
  const snapshot=surface(w,h,min(3,Math.sqrt(5400000/(w*h))));
  const quality=snapshot.canvas.width/w;
  snapshot.drawImage(view,0,0,w,h);
  const stampY=h-max(16,h*.032),pad=max(16,w*.039),fs=max(8,min(13,w*.012));
  snapshot.fillStyle='#efe5ce';snapshot.font='600 '+fs+'px Arial,sans-serif';snapshot.textBaseline='bottom';
  snapshot.shadowBlur=quality*4;snapshot.shadowColor='#071321';snapshot.textAlign='left';
  snapshot.fillText('NOËL EXPRESS  /  雪夜圣诞',pad,stampY);
  snapshot.textAlign='right';snapshot.fillText('Nº 1225',w-pad,stampY);
  snapshot.canvas.toBlob(blob=>{
    photoPending=false;
    if(!blob)return notice('无法生成图片，请稍后重试');
    photoURL=URL.createObjectURL(blob);
    $('capture').src=$('download').href=photoURL;
    if(typeof $('viewer').showModal==='function')$('viewer').showModal();else $('viewer').setAttribute('open','');sync();
  },'image/jpeg',.96);
}
function closeViewer(){if(typeof $('viewer').close==='function')$('viewer').close();else{$('viewer').removeAttribute('open');$('viewer').dispatchEvent(new Event('close'));}}
$('close').onclick=closeViewer;
$('viewer').addEventListener('close',()=>{
  URL.revokeObjectURL(photoURL);$('capture').removeAttribute('src');$('download').removeAttribute('href');$('save').focus();sync();
});
$('viewer').onclick=e=>{if(e.target===$('viewer'))closeViewer();};
$('motion').onclick=()=>motion(!playing);
$('music').onclick=()=>audio(!sound);
$('save').onclick=save;$('wish').onclick=wish;view.onclick=wish;
view.addEventListener('pointermove',e=>{
  if(!playing)return;
  const x=e.clientX,y=e.clientY;
  cursor.dx=max(-50,min(50,cursor.dx+(x-cursor.x)*.42));
  cursor.dy=max(-50,min(50,cursor.dy+(y-cursor.y)*.42));
  cursor.x=x;cursor.y=y;
},{passive:true});
const swatches=[...document.querySelectorAll('[data-light]')];
for(const button of swatches){
  button.onkeydown=e=>{
    const i=swatches.indexOf(button);
    const next=e.key==='ArrowRight'?swatches[(i+1)%3]:e.key==='ArrowLeft'?swatches[(i+2)%3]:null;
    if(next){e.preventDefault();next.focus();next.click();}
  };
  button.onclick=()=>{
    colors=lights[button.dataset.light];
    for(const b of document.querySelectorAll('[data-light]'))b.setAttribute('aria-pressed',String(b===button));
    $('live').textContent=button.title+'灯光';
    render();
  };
}
document.addEventListener('visibilitychange',sync);
reduce.addEventListener?.('change',e=>motion(!e.matches));
$('action').textContent='许个愿';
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
