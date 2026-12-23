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
let wide,heroX,heroWidth,heroLeft,captionY,inkTop,titleLayout,crown,gifts,regrow=-1000,fallen=false,restoreQueued=false;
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
  // Sample only the title rectangle for the original stardust lettering reveal.
  lettering=[];const sx=Math.max(0,Math.floor((left?heroLeft-6:heroX-maxWidth*.6)*dpr));
  const sy=Math.max(0,Math.floor((inkTop+pad)*dpr));
  const nx=Math.min(p.canvas.width-sx,Math.ceil((maxWidth*(left?1.3:1.2)+12)*dpr));
  const ny=Math.min(p.canvas.height-sy,Math.ceil((row2+second*.35)*dpr)-sy);
  const img=p.getImageData(sx,sy,nx,Math.max(1,ny)),step=max(4,Math.round(titleSize*dpr/24));
  for(let y=0;y<img.height;y+=step)for(let x=0;x<img.width;x+=step)if(img.data[(y*img.width+x)*4+3]>200)lettering.push([(sx+x)/dpr,(sy+y)/dpr]);
}
// Keep the gift boxes on the ground while the boughs fold down into the snow.
function splitFir(){
  const W=fir.naturalWidth,H=fir.naturalHeight,mask=[[0,.872],[.034,.871],[.045,.845],[.073,.841],[.085,.813],[.114,.822],[.14,.839],[.15,.795],[.178,.792],[.18,.781],[.22,.768],[.269,.773],[.292,.789],[.297,.811],[.319,.805],[.335,.813],[.356,.804],[.392,.797],[.405,.811],[.407,.771],[.426,.772],[.449,.74],[.475,.737],[.51,.756],[.547,.739],[.579,.742],[.607,.77],[.682,.766],[.688,.791],[.707,.775],[.743,.778],[.765,.79],[.794,.779],[.827,.793],[.876,.795],[.881,.844],[.91,.823],[.931,.835],[.951,.847],[.989,.86],[1,.867]];
  function make(upper){const a=surface(W,H);a.drawImage(fir,0,0);a.globalCompositeOperation=upper?'destination-out':'destination-in';a.beginPath();a.moveTo(-1,H+1);for(const [x,y] of mask)a.lineTo(x*W,y*H);a.lineTo(W+1,H+1);a.closePath();a.fill();return a.canvas;}
  crown=make(true);gifts=make(false);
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
  const age=clock-regrow,returning=age>=0&&age<1.55;
  const fall=fallen?smooth((t-.6)/1.09):0;
  const folds=returning?1-smooth(age/1.45):fall;
  const posed=fallen||returning, pivot=base-th*.095;
  g.save();
  if(posed){
    const floor=base+th*.008;g.beginPath();g.rect(-2,-2,w+4,floor+2);g.clip();
    const angle=-1.46*folds, geometric=(mid-max(20,sr*1.22))/(max(.001,abs(sin(angle)))*(pivot-top+sr));
    g.translate(mid,pivot);g.rotate(angle);g.scale(1-.15*folds,min(1-(portrait?.52:.34)*folds,geometric));g.translate(-mid,-pivot);
    g.globalAlpha=1-.48*smooth((folds-.55)/.45);
  }
  g.drawImage(posed?crown:fir,mid-tw/2,top,tw,th);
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
  topper(pop,t);g.restore();
  if(posed)g.drawImage(gifts,mid-tw/2,top,tw,th);
}
/* Contact snow and regrowth backscatter. Put before render(), call treeSnow(t, age).
   Third arg optionally overrides the first snow contact point in CSS pixels. */
const treeSnow = (() => {
  const drawRand = seeded(792025);
  const specs = Array.from({ length: 104 }, () => ({
    u:drawRand(), v:drawRand(), a:drawRand(), b:drawRand(), c:drawRand(),
    p:drawRand()*tau, shade: Math.floor(drawRand()*3)
  }));
  const shades = ['#bddeff','#f0f8ff','#ffe0b2'];
  let vapor;
  function softDisk(css) {
    const p=surface(64,64);
    const a=p.createRadialGradient(31,32,1,32,32,32);
    a.addColorStop(0,css+'b6');a.addColorStop(.40,css+'72');
    a.addColorStop(.74,css+'29');a.addColorStop(1,css+'00');
    p.fillStyle=a;p.fillRect(0,0,64,64);
    return p.canvas;
  }
  return function treeSnow(t, age, contact) {
    const hit=t-1.64, dust=hit>=-.07&&hit<2.28, grow=age>0&&age<1.63;
    if(!dust&&!grow)return;
    if(!vapor)vapor=['#7fa8ec','#c8e5ff','#fdf1d0'].map(softDisk);
    const k=min(490,max(118,th));
    const touchX=Number.isFinite(contact?.x)?contact.x:mid-min(w*.275,th*.53);
    const touchY=Number.isFinite(contact?.y)?contact.y:base-th*.042;
    const n=portrait?63:99;
    g.save();
    if(dust){
      // Close-to-ground layers: first displaced powder rolls left, then the smaller root puff.
      const dt=max(0,hit), hazeA=fade(hit,-.07,2.13,.25);
      g.globalCompositeOperation='source-over';
      for(let i=0;i<(portrait?10:15);i++){
        const q=specs[i], s=max(0,dt-q.a*.18);
        const step=1-Math.exp(-2.55*s);
        const side=q.c<.73?-1:1;
        const spread=k*(.04+q.v*.10+step*.095);
        const x=touchX+k*(.03+q.u*.26)+side*k*(.047+q.b*.15)*step;
        const y=touchY+k*(.006+q.b*.047)-k*(.013+q.v*.045)*step;
        const height=k*(.018+q.a*.038+step*.031);
        g.globalAlpha=hazeA*(.15+q.c*.18)*(1-q.a*.23);
        g.drawImage(vapor[i%7===0?2:i%3===0?1:0],x-spread,y-height,spread*2,height*2);
      }
      // Packed fragments land with one damped bounce; fine shards turn and die at their own depths.
      for(let i=0;i<n;i++){
        const q=specs[i], s=hit-(q.b*.115);
        const life=.48+q.c*1.19;
        if(s<=0||s>=life)continue;
        const depth=.58+.64*q.v;
        const side=q.u<.73?-1:1, vx=side*k*(.061+q.a*.405)*depth;
        const arc=k*(.075+q.u*.246)*depth, gravity=k*(.53+q.v*.39);
        const park=2*arc/gravity;
        const lift=s<=park?arc*s-.5*gravity*s*s:max(0,arc*.21*(s-park)-.5*gravity*(s-park)**2);
        const drift=(1-Math.exp(-1.9*s))/1.9;
        const x=touchX+k*(q.v-.21)*.175+vx*drift;
        const y=touchY+k*(q.b-.18)*.071-lift+k*(q.b-.26)*.052*drift;
        const opacity=(.55+q.a*.41)*(1-s/life)**1.04*min(1,s*35);
        const size=(.43+q.c**2*2.8)*depth*min(1.35,max(.66,k/342));
        g.globalAlpha=opacity;
        if(size>1.44){
          const angle=q.p+s*(q.a-.44)*7;
          const ux=cos(angle)*size, uy=sin(angle)*size;
          const bx=-uy*.57, by=ux*.57;
          g.fillStyle=shades[q.shade];g.beginPath();
          g.moveTo(x+ux,y+uy);g.lineTo(x+bx,y+by);g.lineTo(x-ux*.73,y-uy*.73);
          g.lineTo(x-bx,y-by);g.closePath();g.fill();
          if(i%7===0&&s<.54){g.globalAlpha=opacity*.65;glow(x,y,size*2,'#a7dcff',.4);}
        }else dot(g,x,y,size,shades[q.shade]);
      }
      // Tiny crust highlights that glint only under the moving warm tree light.
      g.globalCompositeOperation='lighter';
      for(let i=0;i<8;i++){
        const q=specs[24+i], s=(hit-.04-q.a*.36), amp=fade(s,0,.51,.12);
        if(!amp)continue;
        const x=touchX+k*(q.u-.31)*.34,y=touchY+k*(q.b-.15)*.064;
        g.globalAlpha=amp*.48;
        sparkle(g,x,y,.75+q.a*1.55,i%4===0?'#ffdfaa':'#e5f6ff');
      }
    }
    if(grow){
      // Light runs upward along the branch silhouette; the sparse head arrives last.
      g.globalCompositeOperation='lighter';
      const length=1.54, fraction=smooth(age/length), stem=1-fraction;
      const skirt=fade(age,0,1.51,.25);
      g.globalAlpha=.31*skirt;
      g.drawImage(vapor[2],mid-k*.204,base-k*.102,k*.408,k*.075);
      for(let i=0;i<(portrait?39:63);i++){
        const q=specs[15+i], delay=.04+q.u*.32;
        const s=age-delay, life=.62+q.c*.49;
        if(s<=0||s>=life)continue;
        const amp=sin(PI*s/life)*fade(age,0,1.49,.26);
        const f=clamp(fraction-q.b*.28+q.v*.032), ny=1-f;
        const arm=.024+.32*ny;
        const a=q.p+age*(2.1+q.a*.72)+f*1.8;
        const x=mid+cos(a)*k*arm*(.55+.46*q.u);
        const y=base-k*(f*.93+.048)+sin(a)*k*.036;
        const size=.6+q.c*1.3, bright=sin(a)>.04;
        g.globalAlpha=amp*(bright?.83:.30);
        if(i%6===0&&bright){
          glow(x,y,size*4.1,colors[0],.56);
          sparkle(g,x,y,size*1.44,colors[2],.59);
        }else dot(g,x,y,size,bright?colors[2]:shades[0]);
      }
      if(age>1.0){
        const amp=fade(age,1.04,1.62,.2), y=top+k*.04+stem*k*.16;
        glow(mid,y,k*.108,colors[0],amp*.36);
        g.globalAlpha=amp*.84;
        sparkle(g,mid,y,k*.031,colors[2],.68);
      }
    }
    g.restore();
  };
})();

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
let curtainCache=null,curtainTick=-1;
function skyShow(t) {
  const alpha=fade(t,.4,10,1.8), key=Math.floor(t*14);
  if(alpha>.004){
    if(!curtainCache)curtainCache=surface(336,84);
    if(key!==curtainTick){
      curtainTick=key;const a=curtainCache;a.clearRect(0,0,336,84);a.save();a.globalCompositeOperation='lighter';
      for(let i=0;i<2;i++)for(let j=-5;j<83;j++){
        const f=j/75,turn=f*8+.53*t+i,ht=84*(.64+sin(turn)*.14+.046*cos(turn*2.1));
        a.globalAlpha=.048+.105*(.5+.5*cos(turn*2-.7*t));
        a.drawImage(beams[i],336*(f-.045),ht-64,336*.078,76);
      }
      a.restore();
    }
    g.save();g.globalCompositeOperation='lighter';g.globalAlpha=alpha*.84;g.transform(1,0,-.12*w/h,1,0,0);
    g.drawImage(curtainCache.canvas,0,0,w,h*.49);g.restore();
  }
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
    const y=h*(.154+.166*(2*f-1)**2+.026*sin(4*PI*f));
    const angle=Math.atan(h*(.664*(2*f-1)+.104*PI*cos(4*PI*f))/(w+size*1.16));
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
function train(t,front) {
  if(t<=0||t>=10)return;
  g.save();g.globalAlpha=fade(t,0,10,.72);
  g.translate(mid,base-th*.043);
  window.drawTrain(g,t,rx,front);g.restore();
}
function greeting(t) {
  // The poster never disappears completely when the train passes.
  const opacity=t<1?1-.60*smooth(t/.62):.4+.6*smooth((t-5.6)/1.5);
  g.save();g.globalAlpha=opacity;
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
  polarHaze();stars();
  if(t<11)skyShow(t);
  weather(false);
  train(t,false);tree(t);treeSnow(t,clock-regrow,{x:mid-th*(portrait?.33:.47),y:base-th*.09});train(t,true);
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
  if(restoreQueued&&clock-show>1.87)regrowTree();
  if(!done&&fallen&&clock-show>10.42)finish();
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
  if(!on&&restoreQueued)regrowTree();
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
  $('action').textContent='让树重生';$('wish').disabled=false;
  $('live').textContent='星愿已送达。再点一次，让树重新生长。';
}
function updateStars(){
  for(const [i,star] of [...$('count').children].entries())star.classList.toggle('lit',i<count);
}
function regrowTree(){
  restoreQueued=false;fallen=false;done=false;regrow=playing?clock:-1000;
  count=0;wishes.length=0;document.body.dataset.scene='winter';$('wish').disabled=false;
  $('action').textContent='许个愿';$('live').textContent='圣诞树已重新生长，可以再点亮三颗星。';updateStars();
  if(!playing)show=-100;render();wake();
}
function wish(e){
  if(!ready||restoreQueued)return;
  const hit=e.target===view;
  if(hit){
    const x=e.clientX,y=e.clientY,depth=clamp((y-top)/th);
    if(fallen){
      const low=y>base-th*.36&&y<base+14 && x>mid-th*(portrait?.55:.71)&&x<mid+tw*.58;
      const previous=wishes.at(-1);
      const repeated=clock-show<1.87&&previous?.n===3&&Math.hypot(x-previous.x*w,y-previous.y*h)<max(32,tw*.10);
      const standing=clock-show<.64&&abs(x-mid)<=max(23,tw*(.045+.52*depth))&&y>=top-sr*1.35&&y<=base+10;
      if(!low&&!repeated&&!standing)return;
    }else {
      const half=max(23,tw*(.045+.52*depth));
      if(abs(x-mid)>half||y<top-sr*1.35||y>base+10)return;
    }
  }
  if(fallen){
    if(playing&&clock-show<1.87){restoreQueued=true;$('action').textContent='重新生长';$('live').textContent='已收到，雪落后树会重新生长。';}
    else regrowTree();
    return;
  }
  count=Math.min(3,count+1);updateStars();
  if(count===3){
    fallen=true;regrow=-1000;done=false;show=playing?clock:clock-3.81;
    document.body.dataset.scene='flight';$('action').textContent='让树重生';
    if(!playing)finish();
  }else $('action').textContent=count===1?'再点一次':'开启惊喜';
  $('live').textContent=['','第一颗星点亮了，还差两颗。','窗灯亮起了，再点一次开启惊喜。','圣诞快乐！雪橇和火车来了。再点一次，让树重新生长。'][count];
  const b={x:hit?e.clientX/w:mid/w,y:hit?e.clientY/h:(top+th*.68)/h,time:clock,n:count};
  if(playing){wishes.push(b);if(wishes.length>3)wishes.shift();}else wishes.length=0;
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
  splitFir();detectLamps();layout();
  if(window.ResizeObserver)new ResizeObserver(()=>{
    if(view.clientWidth!==w||view.clientHeight!==h)layout();
  }).observe(view);
  else addEventListener('resize',layout);
}).catch(failed);
})();
