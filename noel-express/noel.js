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
  moon(p,w*(wide?.89:.169),h*(wide?.226:.393),min(w*.043,h*(short?.025:.032)));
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
  const impact=count===3?-100:clock-(wishes.at(-1)?.time??-2),pop=fade(impact,0,1.55,.32);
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
  treeScore(t);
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

// A score rather than random bursts: an overture on the right, a quiet opening
// for the sleigh, then two overlapping bouquets and a long brocade coda.
const SCORE = [
  // time, flower, primary, tip, portrait[x,y,r/w], wide[x,y,r/min], depth
  [2.08,'crown','#ffac36','#fff5c3',[.765,.381,.210],[.77,.274,.141],.92],
  [2.90,'frost','#55c6ff','#effaff',[.171,.445,.163],[.544,.338,.118],.70],
  [3.61,'pearl','#ed6caa','#ffd8e1',[.88,.47,.089],[.90,.365,.073],.56],
  [5.73,'pearl','#62aaff','#e1f4ff',[.797,.429,.090],[.58,.222,.071],.52],
  [6.88,'chrys','#ffa63d','#fff3c1',[.779,.345,.222],[.792,.240,.185],.94],
  [7.16,'garnet','#f35d9e','#ffd1e2',[.201,.385,.204],[.506,.304,.142],.79],
  [7.70,'frost','#53c2ff','#e7faff',[.878,.444,.139],[.933,.388,.101],.62],
  [8.17,'willow','#ffc16d','#fff5c7',[.787,.406,.255],[.748,.333,.193],1],
  [8.52,'pearl','#94dcff','#e3f8ff',[.17,.446,.123],[.611,.389,.082],.54]
];
const shellCache=[];
const lensAtlas=new Map();
function starMist(p,x,y,r,hex,alpha){
  if(alpha<.012||r<.7)return;
  let sprite=lensAtlas.get(hex);
  if(!sprite){const c=surface(48,48),v=c.createRadialGradient(24,24,0,24,24,24);
    for(const [u,a] of [[0,'ff'],[.08,'d8'],[.23,'60'],[.55,'1d'],[1,'00']])v.addColorStop(u,hex+a);
    c.fillStyle=v;c.fillRect(0,0,48,48);sprite=c.canvas;lensAtlas.set(hex,sprite);}
  const before=p.globalAlpha;p.globalAlpha=before*clamp(alpha);
  p.drawImage(sprite,x-r,y-r,r*2,r*2);p.globalAlpha=before;
}
function makeShell(index){
  const spec=SCORE[index],kind=spec[1],rand=seeded(64012+index*6041);
  const n=Math.round(({crown:82,frost:48,pearl:38,chrys:108,garnet:72,willow:93})[kind]*(lean?.53:portrait?.79:1));
  const sparks=[],twist=rand()*tau;
  for(let i=0;i<n;i++){
    const u=rand(),v=rand(),k=rand(),phase=rand()*tau,a=twist+i*tau/n+(rand()-.5)*.061;
    const inner=(kind==='crown'&&i%3===0)||(kind==='chrys'&&i%4===0);
    let rr=inner?.42+.17*u:.74+.27*u,bx=cos(a)*rr,by=sin(a)*rr,drag=1.93,fall=.06+.032*v;
    if(kind==='crown'){bx=cos(a)*rr;by=sin(a)*rr*(inner?.91:.72)+.14*cos(a);}
    if(kind==='frost'){const fa=twist+(i%6)*PI/3+(rand()-.5)*.21;rr=.43+.56*u;bx=cos(fa)*rr;by=sin(fa)*rr;drag=2.8;fall=.053;}
    if(kind==='garnet'){const da=twist+Math.floor(i/6)*tau/Math.ceil(n/6),leaf=1-.65*(i%6)/6;
      bx=cos(da+.105*(i%6))*rr*leaf;by=sin(da+.105*(i%6))*rr*leaf;fall=.087;}
    if(kind==='willow'){bx=cos(a)*(.76+.20*u);by=sin(a)*(.75+.21*u)-.16;drag=1.7;fall=.115+.057*v;}
    const life=(kind==='willow'?2.84:kind==='pearl'?1.75:kind==='garnet'?2.66:2.35)*(.78+.31*k);
    sparks.push({bx,by,drag,fall,life,delay:.03*v,phase,thick:.54+.65*u,tip:i%6===0?2.1:1.1+.48*v,bright:k,inner});
  }
  const p=surface(296,336,lean?1:1.32);
  return {p,sparks,last:-100,kind};
}
const supp=Math.exp;
function sx(q,t){return q.bx*100*(1-supp(-q.drag*t));}
function sy(q,t){return q.by*100*(1-supp(-q.drag*t))+100*q.fall*t*t;}
function paintShell(index,dt){
  const c=shellCache[index]||(shellCache[index]=makeShell(index));
  const hz=lean?13:portrait?19:24,step=Math.floor(dt*hz);
  if(step===c.last)return c.p.canvas;
  c.last=step;
  const p=c.p,t=(step+.45)/hz,kind=c.kind,b=SCORE[index][2],hi=SCORE[index][3];
  p.clearRect(0,0,296,336);p.save();p.translate(148,122);p.globalCompositeOperation='lighter';p.lineCap='round';
  const flash=supp(-6.5*t);starMist(p,0,0,67+14*flash,b,.85*flash);starMist(p,0,0,17,hi,.72*flash);
  if(t<.35){p.globalAlpha=.85*flash;sparkle(p,0,0,6+11*flash,hi,.77);}
  p.globalAlpha=1;
  if(kind==='frost'){
    p.save();p.rotate(-.12+t*.042+index*.31);
    const arm=92*(1-supp(-2.7*t)),ax=fade(t,-.03,1.95,.24)*(1-clamp(t/2.7));
    p.globalAlpha=.64*ax;p.strokeStyle=b;p.lineWidth=1.68;
    p.beginPath();
    for(let j=0;j<6;j++){
      const a=j*PI/3,ux=cos(a),uy=sin(a),px=-uy,py=ux;
      p.moveTo(uk(.09)*ux,uk(.09)*uy);p.lineTo(arm*ux,arm*uy);
      for(const f of [.48,.71])for(const d of [-1,1]){
        const z=arm*.15*clamp((t-.18)*3.5);p.moveTo(arm*f*ux,arm*f*uy);
        p.lineTo((arm*f+z*.62)*ux+px*z*d,(arm*f+z*.62)*uy+py*z*d);}
    }
    function uk(f){return arm*f;} p.stroke();p.restore();
  }
  // The rind and the inner stars burn at different temperatures. This second
  // ignition keeps the chrysanthemum readable between launch and the falling tails.
  const rich=['chrys','garnet','willow','crown'].includes(kind);
  if(rich&&t>.18&&t<2.62){
    const u=t-.18,ex=1-Math.exp(-2.42*u),fadeOut=(1-clamp(u/2.43))**.68;
    const count=kind==='willow'?18:22,rot=index*.58;
    for(let j=0;j<count;j++){
      const a=j*tau/count+rot,petal=j%2?.83:1,rr=(kind==='willow'?64:57)*ex*petal;
      const sx1=cos(a)*rr,sy1=sin(a)*rr+8*u*u;
      const sx0=cos(a-.035)*rr*.42,sy0=sin(a-.035)*rr*.42+2.2*u*u;
      const z=p.createLinearGradient(sx0,sy0,sx1+(sx1===sx0?.01:0),sy1);
      z.addColorStop(0,b+'0a');z.addColorStop(.62,b+'a2');z.addColorStop(1,hi);
      p.globalAlpha=.86*fadeOut;p.strokeStyle=z;p.lineWidth=1.35+(j%3===0?.5:0);
      p.beginPath();p.moveTo(sx0,sy0);p.quadraticCurveTo(cos(a+.06)*rr*.80,sin(a+.06)*rr*.80+3*u*u,sx1,sy1);p.stroke();
      if(j%2===0){starMist(p,sx1,sy1,5.9,b, .82*fadeOut);dot(p,sx1,sy1,1.07,hi);}
    }
    if(kind==='garnet'||kind==='chrys'){
      // Three delayed satellite bursts blossom *inside* the primary ring.
      for(let j=0;j<3;j++){
        const age=t-.58-j*.10;if(age<0||age>1.4)continue;
        const a=j*tau/3+rot,ox=cos(a)*32,oy=sin(a)*26+2*t*t,rr=(1-Math.exp(-2.65*age))*22;
        p.globalAlpha=.90*(1-clamp(age/1.42))**.76;
        for(let n=0;n<8;n++){const ra=n*PI/4+rot,pX=ox+rr*cos(ra),pY=oy+rr*sin(ra)+age*age*4;
          p.strokeStyle=n%3?b:hi;p.lineWidth=1.28;p.beginPath();p.moveTo(ox+rr*cos(ra)*.45,oy+rr*sin(ra)*.45);
          p.lineTo(pX,pY);p.stroke();dot(p,pX,pY,1.04,hi);}
        starMist(p,ox,oy,14,b,.69*(1-age/1.4));
      }
    }
  }
  for(let i=0;i<c.sparks.length;i++){
    const q=c.sparks[i],age=t-q.delay;if(age<0||age>=q.life)continue;
    const f=age/q.life,lit=(1-f**1.78)**.68*min(1,age*18+.22);
    const flicker=.86+.14*cos(age*(8+q.bright*5)+q.phase),L=lit*flicker, col=q.inner||i%9<2?hi:b;
    const z=kind==='willow'?.84:kind==='chrys'?.47:kind==='frost'?.29:kind==='garnet'?.55:.28;
    const x=sx(q,age),y=sy(q,age);
    // Retarded samples of the exact trajectory, in three bands of decaying light.
    const pieces=lean?2:3;let x1=x,y1=y;
    if(i%3===0&&rich){
      const old=max(0,age-.52*z),xx=sx(q,old),yy=sy(q,old);
      p.globalAlpha=.20*L;p.strokeStyle=b;p.lineWidth=4.6*q.thick;
      p.beginPath();p.moveTo(xx,yy);p.lineTo(x,y);p.stroke();
    }
    for(let j=1;j<=pieces;j++){
      const u=j/pieces,old=max(0,age-u*z*(.68+.52*q.bright)),x2=sx(q,old),y2=sy(q,old);
      p.globalAlpha=L*(.96-.66*u);p.lineWidth=(2.66-1.28*u)*q.thick;p.strokeStyle=col;
      p.beginPath();p.moveTo(x1,y1);p.lineTo(x2,y2);p.stroke();x1=x2;y1=y2;
    }
    p.globalAlpha=L;dot(p,x,y,q.tip*(i%5===0?1.12:.78),i%4?col:hi);
    if(i%(lean?4:2)===0){starMist(p,x,y,8.1+3.1*q.bright,col,.9*L);
      if(q.bright>.77&&age>.17&&f<.77)sparkle(p,x,y,(2.6+.9*cos(q.phase+5*age))*L,hi);}
    // Individual embers separate from the leading sparks and fall out of the plume.
    if((kind==='willow'||kind==='chrys')&&i%3===0&&age>.56){
      for(let j=0;j<2;j++){const birth=.29+j*.21+.15*q.bright,lag=(age-birth),v=max(0,age-lag*.39);
        if(lag<0||lag>1.35)continue;
        p.globalAlpha=.53*L*(1-lag/1.35);
        dot(p,sx(q,v)+2.9*sin(q.phase+lag*2),sy(q,v)+9*lag*lag,1.12,hi);}
    }
  }
  p.restore();return p.canvas;
}
function shellAt(i,t){
  const e=SCORE[i],d=t-e[0];if(d<-.67||d>3.0)return;
  const conf=wide?e[5]:e[4],r=conf[2]*(wide?min(h,w*.84):w),x=w*conf[0],tint=e[2];
  const y=portrait?max(h*conf[1],captionY+12+r*.93):h*conf[1];
  g.save();g.globalCompositeOperation='lighter';
  if(d<0){const f=smooth((d+.67)/.67),px=x+(1-f)*r*.22,py=y+(1-f)*r*1.43;
    const z=g.createLinearGradient(px,py,px+r*.12,py+r*.49);
    z.addColorStop(0,e[3]+'cc');z.addColorStop(.38,tint+'62');z.addColorStop(1,tint+'00');
    g.strokeStyle=z;g.lineWidth=1.24;g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px+r*.02,py+r*.25,px+r*.12,py+r*.49);g.stroke();
    glow(px,py,9,tint,.62*f);g.restore();return;}
  g.globalAlpha=min(1,e[6]*1.28);g.drawImage(paintShell(i,d),x-r*1.48,y-r*1.22,r*2.96,r*3.36);
  const reflect=supp(-d*2.15)*e[6];
  if(reflect>.033){g.save();g.translate(x,base+th*.012);g.scale(1,.091);
    glow(0,0,r*1.42,tint,.29*reflect);g.restore();}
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
// All five beats run on the same pauseable scene clock.
const SHOW_END=11.18, TABLEAU=7.63;
let filmWash=null;
function skyExposure(t){
  const on=fade(t,0,SHOW_END,.9);if(on<=.002)return;
  if(!filmWash||filmWash.width!==w||filmWash.height!==h){
    const v=g.createLinearGradient(0,0,0,h);
    v.addColorStop(0,'#070e27');v.addColorStop(.52,'#0b1930');v.addColorStop(1,'#051125');
    filmWash={width:w,height:h,v};
  }
  g.save();g.globalAlpha=.21*on;g.fillStyle=filmWash.v;g.fillRect(0,0,w,h);g.restore();
}
function cork(u,offset,t){
  const a=-1.2+tau*2.12*u+offset+t*.27,deep=cos(a);
  const r=tw*(.038+.434*(1-u)**.83);
  return [mid+sin(a)*r,top+th*(.825*(1-u)+.022*deep*(1-u)),deep];
}
function treeScore(t){
  if(!playing||t<0||t>3.35)return;
  g.save();g.globalCompositeOperation='lighter';
  const breath=fade(t,0,1.76,.55);
  if(breath>.004){
    // Four short comets pull towards the existing star; their tails point outwards.
    for(let j=0;j<8;j++){
      const delay=(j%4)*.071,d=clamp((t-delay)/1.07);if(d<=0||d>=1)continue;
      const angle=j*2.4-.4,rad=sr*(.15+2.7*(1-smooth(d))),xx=mid+cos(angle)*rad,yy=top+sin(angle)*rad*.84;
      const a=sin(d*PI),dx=cos(angle)*sr*.6*a,dy=sin(angle)*sr*.6*a;
      const z=g.createLinearGradient(xx,yy,xx+dx,yy+dy);
      z.addColorStop(0,'#fff0c6bd');z.addColorStop(1,'#e4b87600');
      g.strokeStyle=z;g.lineWidth=1.1;g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+dx,yy+dy);g.stroke();
      glow(xx,yy,5,'#f8d08f',.83*a);dot(g,xx,yy,1.05*a,'#fff4d8');
    }
    const push=fade(t,.15,1.95,.59);glow(mid,top,sr*(1.35+push*1.4),'#ffdb91',.7*push);
    g.save();g.translate(mid,top);g.rotate(-.16);g.globalAlpha=.68*push;
    sparkle(g,0,0,sr*(.8+.64*push),'#fff5dc',.91);g.restore();
  }
  // Two fine filaments move up a cone. The fir occludes their rear portions.
  for(let band=0;band<(lean?1:2);band++){
    const progress=(t-.33-band*.19)/1.69;
    if(progress<=0||progress>=1.36)continue;
    const head=min(1,progress),tail=max(0,progress-.32),count=lean?24:42,k=fade(progress,0,1.36,.23);
    let prev=null;g.lineCap='round';
    for(let i=0;i<=count;i++){
      const q=i/count,u=mix(tail,head,q),pt=cork(u,band*.62,t);
      if(prev&&pt[2]>-.1&&prev[2]>-.1){
        g.globalAlpha=k*q**.97;g.strokeStyle=band?'#ffe7ac':'#df9b55';g.lineWidth=band?.87:1.35;
        g.beginPath();g.moveTo(prev[0],prev[1]);g.lineTo(pt[0],pt[1]);g.stroke();
        if(!band&&i%7===0)glow(pt[0],pt[1],th*.018,'#f5b35a',.54*q);
      }
      prev=pt;
    }
    if(prev&&prev[2]>-.1){g.globalAlpha=k;starMist(g,prev[0],prev[1],10,'#ffd289',.7);
      sparkle(g,prev[0],prev[1],2.5+1.8*k,'#fff1c9');}
  }
  const flare=fade(t,1.45,2.32,.30);
  if(flare>.005){g.globalAlpha=.60*flare;g.save();g.translate(mid,top);g.rotate(.22);
    sparkle(g,0,0,sr*(1.3+flare*.71),'#fff5de',.58);g.restore();
    glow(mid,top,sr*2.7,'#f8c779',.65*flare);}
  g.restore();
}
function skyShow(t){
  for(let i=0;i<SCORE.length;i++)shellAt(i,t);
}
function flightSize(){return min(w*(wide?.42:.675),h*.422);}
function flightTrack(f,size){
  const dir=wide?-1:1,xx=mix(-size*.7,w+size*.7,f),x=dir===1?xx:w-xx;
  // Track Santa's seated head, not the leading deer, across the original moon.
  const moon=wide?w*.89:w*.169,moonLogical=dir===1?moon:w-moon,delta=(xx-.333*size-moonLogical)/w;
  const moonY=h*(wide?.226:.393);
  const slope=wide?-.095:-.079;
  const pathY=moonY+.064*size+h*(slope*delta+.064*delta*delta)+size*.015*sin(delta*PI*2.3);
  const y=portrait?max(pathY,captionY+12+size*.151):pathY;
  const dy=(h*(slope+.128*delta)+size*.015*PI*2.3*cos(delta*PI*2.3))/w;
  return [x,y,Math.atan(dy),dir];
}
function sleigh(t) {
  const f=(t-3.08)/5.25;if(f<0||f>1.14)return;
  const size=flightSize(),[x,y,a,dir]=flightTrack(f,size);
  g.save();g.globalCompositeOperation='lighter';g.lineCap='round';
  // Two tapering, separated lines preserve the outline of the sleigh and its harness.
  for(let line=0;line<(lean?1:2);line++){
    let last=null;
    for(let i=0;i<=24;i++){
      const s=i/24,[xx,yy,angle]=flightTrack(f-s*.23,size);
      const px=xx-dir*size*.452*cos(angle);
      const py=yy-size*.452*sin(angle)+size*(.097+(line?.057:.007)*sin(s*7-t*3)*s+.075*s*s);
      if(last){g.globalAlpha=.51*(1-s)**1.55;g.lineWidth=1.1+.62*(1-s);g.strokeStyle=line?'#ffd890':'#f8dba4';
        g.beginPath();g.moveTo(last[0],last[1]);g.lineTo(px,py);g.stroke();}
      last=[px,py];
    }
  }
  const N=lean?36:portrait?75:108;
  for(let i=0;i<N;i++){
    const p=particles[i],s=i/N,[xx,yy,angle]=flightTrack(f-.247*s,size);
    const px=xx-dir*size*.452*cos(angle)+(p.x-.5)*size*.135*s;
    const py=yy-size*.452*sin(angle)+size*(.095+s*(p.y-.5)*.13+s*s*.16);
    g.globalAlpha=(1-s)**1.4*(.68+.32*sin(p.p+t*3.2));if(i%6===0)glow(px,py,size*.029,'#f5bd6e',.70);
    if(i%4===0)sparkle(g,px,py,.7+size*.011*p.a,'#ffedbf');else dot(g,px,py,.5+1.15*p.a,'#f7d596');
  }
  g.restore();g.save();g.translate(x,y);g.scale(dir,1);g.rotate(a);window.drawSleigh(g,t,size);g.restore();
}
function coda(t){
  if(t<7.80||t>SHOW_END)return;
  const N=lean?20:portrait?38:57;
  g.save();g.globalCompositeOperation='lighter';
  for(let i=0;i<N;i++){
    const z=particles[174+i],local=t-7.83-z.a*1.23,life=1.25+z.r*.82;
    if(local<=0||local>=life)continue;const f=local/life;
    const x=w*((z.b>.45?.79:.205)+(z.x-.5)*(wide?.23:.24))+
      min(w,h)*.014*sin(z.p+local*1.8);
    const y=h*((wide?.252:.383)+z.y*.093+.021*local+.017*local**2);
    g.globalAlpha=sin(PI*f)**.79*(.74+.26*cos(z.p+local*7));
    if(i%5===0){sparkle(g,x,y,1.3+z.r*2.35,'#ffe1a6');glow(x,y,7,'#eaba76',.38);}
    else{g.strokeStyle=i%4?'#e6ba79':'#e4d9cb';g.lineWidth=.69+z.r*.46;
      g.beginPath();g.moveTo(x,y-.8-2.8*f);g.lineTo(x,y);g.stroke();}
  }
  // The last ember returns to the upright star instead of fading the whole poster.
  const u=clamp((t-9.54)/1.34),k=fade(t,9.50,11.10,.29);
  if(k>.01){const d=1-smooth(u),xx=mid+tw*.57*d,yy=top-th*.038*sin(u*PI)+th*.072*d*d;
    g.globalAlpha=k;glow(xx,yy,13,'#ffcf86',.88);sparkle(g,xx,yy,3.1,'#fff1d1');}
  g.restore();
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
  if(count===3&&t<SHOW_END)skyExposure(t);
  polarHaze();stars();
  if(t>=0&&t<SHOW_END)skyShow(t);
  weather(false);
  tree(t);
  if(t<9.2)sleigh(!playing&&count===3?5.58:t);
  if(t<SHOW_END)coda(t);
  for(const b of wishes)if(b.n<3||count<3)wishBurst(b);
  weather(true);greeting(t);
}

function animate(now) {
  frame=0;
  if(!playing||document.hidden||!ready||$('viewer').open)return;
  if(last&&now-last<(lean?38:portrait?30:16)){wake();return;}
  if(last)clock+=min(.12,(now-last)/1000);
  last=now;
  cursor.dx*=.91;cursor.dy*=.91;
  if(!done&&count===3&&clock-show>=SHOW_END)finish();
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
  if(!on&&count===3&&!done){show=clock-TABLEAU;finish();render();}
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
    show=playing?clock:clock-TABLEAU;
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
