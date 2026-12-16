/* Noël in Snow — authored 3-D bough geometry, layered Canvas 2-D rendering.
   No requests, analytics, storage, or external assets. */
(() => {
"use strict";
const el=id=>document.getElementById(id), canvas=el("winter"), c=canvas.getContext("2d",{alpha:false}), panel=canvas.parentElement, art=panel.querySelector(".art-window");
if(!c)return;
const T=Math.PI*2, pi=Math.PI, clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t;
const rnd=(seed)=>()=>{seed=seed+0x6d2b79f5|0;let z=Math.imul(seed^seed>>>15,seed|1);z^=z+Math.imul(z^z>>>7,z|61);return ((z^z>>>14)>>>0)/4294967296;};
const Rand=rnd(151225), hue=(rgb,a=1)=>"rgba("+rgb.join(",")+","+clamp(a,0,1)+")";
const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
const small=window.matchMedia("(max-width: 42rem)");
const buttons=[...document.querySelectorAll("[data-color]")];
const reduced=()=>preference.matches;
const palettes={
 gold:{name:"暖金", colors:[[255,205,130],[255,237,181],[248,139,95]], star:[255,217,144]},
 ice:{name:"冰蓝", colors:[[121,219,255],[213,250,255],[138,168,255]], star:[176,232,255]},
 rose:{name:"莓红", colors:[[255,131,156],[255,226,180],[236,92,114]], star:[255,161,176]}
};
const s={w:0,h:0,d:1,k:1,x:0,y:0, t:0, raf:0,last:0,paint:0,
 palette:"gold",playing:!reduced(), burst:-Infinity, wished:0,displacement:0,lights:[], path:[],snow:[]};
function surface(){const image=document.createElement("canvas");return {image,ctx:image.getContext("2d")};}
const sky=surface(), pine=surface(), crystal=surface(), spriteCache=new Map();
function path(g,points,close=false){
 g.beginPath();g.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);if(close)g.closePath();
}
function dot(g,x,y,r){g.beginPath();g.arc(x,y,r,0,T);g.fill();}
function glow(g,x,y,r,color,a){
 if(r<1)return;
 const gr=g.createRadialGradient(x,y,0,x,y,r);
 for(const [p,f] of [[0,1],[.19,.72],[.48,.22],[1,0]])gr.addColorStop(p,hue(color,f*a));
 g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);
}
function mellow(g,x,y,rx,ry,color,a){
 g.save();g.translate(x,y);g.scale(1,ry/rx);glow(g,0,0,rx,color,a);g.restore();
}
function flash(g,x,y,r){
 g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.13,y-r*.13);g.lineTo(x+r*.70,y);g.lineTo(x+r*.13,y+r*.13);
 g.lineTo(x,y+r);g.lineTo(x-r*.13,y+r*.13);g.lineTo(x-r*.70,y);g.lineTo(x-r*.13,y-r*.13);g.closePath();g.fill();
}
const needleColors=["#132e32","#183c3b","#1e4944","#255952","#31695d","#45796b","#608d7e","#769b8e","#a1b8af","#c4d5ce"];
const stars=[...Array(180)].map((_,i)=>({x:Rand(),y:Rand()*.77,r:Rand(),a:Rand(),ph:Rand()*T,f:.36+Rand()*1.32,wide:i%17===4}));
const flakes=[...Array(192)].map((_,i)=>({x:Rand(),y:Rand(),speed:Rand(),z:Rand(),phase:Rand()*T,crystal:Rand()>.72,i}));
const burstSeeds=[...Array(115)].map((_,i)=>({a:Rand()*T,s:Rand(),w:Rand(),r:Rand(),p:Rand(),i}));
function coord(x,y,z=0) {
 const depth=1+z*.21;return [s.x+x*s.k*depth, s.y-(y-z*.16)*s.k*depth];
}
function grownWidth(y){return .405*Math.pow(Math.max(.002,1-y),.88);}
const makeTree=()=>{
 const branches=[], ornaments=[], r=rnd(451922);
 for(let j=0;j<23;j++){
  const tier=.054+j*.039, count=Math.max(4,Math.round(11-tier*6)); 
  for(let b=0;b<count;b++){
   const theta=b*T/count+j*2.4+(r()-.5)*.43, y=tier+(r()-.5)*.036;
   const span=grownWidth(y)*(.65+r()*.46);
   const drift=(r()-.5)*.20, bow=.060*(1-y)*(.8+r()*.5), side=r()-.5;
   const cs=Math.cos(theta),sn=Math.sin(theta);
   const trunk=t=>[cs*span*t-drift*sn*t*t,y-bow*Math.sin(pi*t*.61)+(.027+.023*side)*t*t*t,sn*span*t+drift*cs*t*t*.66];
   const twigs=[];
   for(let k=0;k<20;k++){
     const t=.16+k*.042+r()*.023, p=trunk(t), flip=k%2===0?1:-1;
     const a=theta+flip*(.55+r()*.78);
     const len=(.024+.158*span)*(1.12-t*.52)*(.65+r()*.68);
     const q=[p[0]+Math.cos(a)*len,p[1]+(.009+r()*.026)*(1.1-t),p[2]+Math.sin(a)*len];
     const needles=[];
     for(let m=0;m<42;m++){
       const v=r();
       const np=[mix(p[0],q[0],v),mix(p[1],q[1],v),mix(p[2],q[2],v)];
       const wide=(r()-.5)*2, ax=a+wide*1.33+(r()-.5)*.28;
       const ni=(.014+.024*r())*(.55+.45*(1-y))*(1-.32*v);
       const nq=[np[0]+Math.cos(ax)*ni,np[1]+(r()-.375)*ni*.93,np[2]+Math.sin(ax)*ni];
       const lit=(sn*.25-cs*.18+.58)+r()*.66+v*.25;
       let col=clamp(Math.floor(lit*4.4),0,7);
       if(r()<(.033+.04*v)*(sn>.15?1.45:.81))col=8+(r()<.35?1:0);
       needles.push([np,nq,col]);
     }
     twigs.push({p,q,needles,ice:r()>.85});
   }
   branches.push({trunk,twigs,depth:sn*span+y*.07,theta,y});
   if((sn>-.14||Math.abs(cs)>.93)&&j%2===0&&r()>.4){
    const p=trunk(.57+r()*.34);
    ornaments.push({p:[p[0],p[1]-.018,p[2]+.014],r:.009+r()*(.019-.010*y),color:(b+j)%5,style:(b+2*j)%4});
   }
  }
 }
 ornaments.sort((a,b)=>a.p[2]-b.p[2]);branches.sort((a,b)=>a.depth-b.depth);
 return {branches,ornaments};
};
const tree=makeTree();
const ruby=[[115,25,48],[244,139,148],[187,47,65]],
      gold=[[109,69,43],[255,237,191],[206,151,80]],
      jade=[[16,62,67],[155,218,204],[64,152,143]],
      pearl=[[62,108,130],[230,251,246],[157,203,197]],
      plum=[[77,31,68],[239,159,167],[153,70,119]];
const bulbs=[ruby,gold,jade,pearl,plum];
function setupLayer({image,ctx}){
 image.width=Math.ceil(s.w*s.d);image.height=Math.ceil(s.h*s.d);ctx.setTransform(s.d,0,0,s.d,0,0);
}
function grove(g,x,base,rise,radius,color,phase){
 g.fillStyle=color;g.beginPath();g.moveTo(x,base-rise);
 for(let i=1;i<=38;i++){
   const f=i/38, fringe=1-(i%3===1?.26:i%3===2?.49:0);
   g.lineTo(x+radius*f*fringe*(.82+.18*Math.sin(i*.73+phase)),base-rise+f*rise);
 }
 g.lineTo(x-radius,base);
 for(let i=38;i>=0;i--){
   const f=i/38, fringe=1-(i%3===1?.23:i%3===2?.43:0);
   g.lineTo(x-radius*f*fringe*(.84+.16*Math.cos(i*.73+phase)),base-rise+f*rise);
 }
 g.closePath();g.fill();
}
function paintSky(){
 const g=sky.ctx,{w,h,x,y,k}=s;
 const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#071423");gr.addColorStop(.57,"#153644");gr.addColorStop(1,"#142e3b");
 g.fillStyle=gr;g.fillRect(0,0,w,h);
 glow(g,x+k*.25,h*.26,Math.min(w,h)*.65,[83,133,148],.19);
 glow(g,x-k*.19,y-k*.5,k*.73,[34,133,118],.20);
 const moonX=small.matches?Math.min(w-27,x+k*.38):x+k*.50,moonY=y-k*.97,moonR=k*.041;
 glow(g,moonX,moonY,moonR*5.7,[163,224,230],.14);glow(g,moonX,moonY,moonR*2.3,[183,217,228],.17);
 g.strokeStyle="rgba(219,242,238,.72)";g.lineWidth=Math.max(1,k*.002);
 g.beginPath();g.arc(moonX,moonY,moonR*.92,-.18,pi*1.35);g.stroke();
 const haze=rnd(66582);
 for(let i=0;i<105;i++){
   const v=i/105, xx=v*w+(haze()-.5)*.07*w, yy=h*(.73+haze()*.10), hh=h*(.06+haze()*.29);
   const shade=i%3===0?"#244452":i%3===1?"#1b3848":"#173241";
   grove(g,xx,yy,hh,hh*(.16+haze()*.10),shade,i);
 }
 for(let i=0;i<40;i++){
   const xx=i/39*w+(haze()-.5)*.08*w, yy=h*(.84+haze()*.06), strength=1-.81*Math.exp(-Math.pow((xx-x)/(k*.56),2));
   const hh=h*(.087+haze()*.29)*strength;
   grove(g,xx,yy,hh,hh*.28,i%2===0?"#142c38":"#102735",i*.7);
 }
 const snowGrad=g.createLinearGradient(0,h*.75,0,h);snowGrad.addColorStop(0,"#779ba4");snowGrad.addColorStop(.17,"#517482");snowGrad.addColorStop(1,"#183746");
 g.beginPath();g.moveTo(0,h*.81);g.bezierCurveTo(w*.19,h*.72,w*.30,h*.86,w*.52,h*.79);g.bezierCurveTo(w*.72,h*.73,w*.84,h*.85,w,h*.76);g.lineTo(w,h);g.lineTo(0,h);g.closePath();
 g.fillStyle=snowGrad;g.fill();
 const under=g.createLinearGradient(0,y-k*.12,0,h);under.addColorStop(0,"rgba(161,199,202,.50)");under.addColorStop(1,"#122733");
 g.beginPath();g.moveTo(0,h*.885);g.bezierCurveTo(.26*w,h*.84,.45*w,h*.94,.66*w,h*.85);g.bezierCurveTo(.79*w,h*.79,.84*w,h*.91,w,h*.85);g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fillStyle=under;g.fill();
 mellow(g,x,y+k*.029,k*.58,k*.085,[9,24,36],.78);
 mellow(g,x,y+k*.05,k*.55,k*.119,[194,217,198],.26);
 for(let i=0;i<260;i++){
  const xx=w*haze(), yy=h*(.79+haze()*.22), rr=haze();
  g.fillStyle=hue([218,237,232],.07+rr*.21);g.fillRect(xx,yy,.45+rr*1.5,.45+rr*.65);
 }
}
function singleNeedles(g,branch){
 const points=[];for(let i=0;i<=12;i++)points.push(coord(...branch.trunk(i/12)));
 g.strokeStyle=branch.depth<0?"#1d383d":"#3d6660";g.lineWidth=Math.max(.5,s.k*(.004-.002*branch.y));path(g,points);g.stroke();
 for(const twig of branch.twigs){
   g.strokeStyle=twig.ice?"#72978b":"#3b6d60";g.lineWidth=Math.max(.5,s.k*.00145);
   path(g,[coord(...twig.p),coord(...twig.q)]);g.stroke();
 }
 const step=small.matches?2:1;
 for(let color=0;color<needleColors.length;color++){
   g.strokeStyle=needleColors[color];g.lineWidth=(color>7?.82:.58)*Math.max(.75,s.k/490);g.beginPath();
   for(const twig of branch.twigs) for(let i=0;i<twig.needles.length;i+=step){
     const [p,q,k]=twig.needles[i];if(k!==color)continue;
     g.moveTo(...coord(...p));g.lineTo(...coord(...q));
   }
   g.stroke();
 }
}
function ornament(g,{p,r,color,style}){
 const [x,y]=coord(...p),d=r*s.k*(1+p[2]*.23),[dark,light,mid]=bulbs[color];
 g.strokeStyle=hue(gold[1],.64);g.lineWidth=Math.max(.65,d*.075);
 path(g,[[x,y-d*1.43],[x,y-d*.83]]);g.stroke();
 g.fillStyle=hue(gold[2],.95);g.fillRect(x-d*.26,y-d*1.09,d*.52,d*.32);
 const gr=g.createRadialGradient(x-d*.33,y-d*.48,d*.04,x+d*.19,y+d*.24,d*1.1);
 gr.addColorStop(0,hue(light));gr.addColorStop(.27,hue(mid));gr.addColorStop(.71,hue(dark));gr.addColorStop(.91,hue(dark));gr.addColorStop(1,hue(light,.54));
 g.fillStyle=gr;dot(g,x,y,d);
 if(style===1||style===2){
   g.save();g.beginPath();g.arc(x,y,d,0,T);g.clip();g.strokeStyle=hue(gold[1],.52);g.lineWidth=Math.max(.5,d*.07);
   for(let j=-1;j<=1;j++){g.beginPath();g.ellipse(x,y+j*d*.39,d*1.07,d*.28,-.23,0,T);g.stroke();}
   g.restore();
 }
 g.fillStyle=hue([255,248,229],.79);dot(g,x-d*.35,y-d*.47,Math.max(.55,d*.14));
}
function gift(g,x,y,w,h,color,bow){
 const y2=y-h, skew=w*.23, thick=h*.27, [dark,mid,light]=color;
 g.fillStyle=hue(dark);path(g,[[x+w,y],[x+w+skew,y-thick],[x+w+skew,y2-thick],[x+w,y2]],true);g.fill();
 g.fillStyle=hue(mid);g.fillRect(x,y2,w,h);
 g.fillStyle=hue(light);path(g,[[x,y2],[x+skew,y2-thick],[x+w+skew,y2-thick],[x+w,y2]],true);g.fill();
 g.fillStyle=hue(bow);g.fillRect(x+w*.46,y2,w*.12,h);
 path(g,[[x+w*.46,y2],[x+w*.46+skew,y2-thick],[x+w*.58+skew,y2-thick],[x+w*.58,y2]],true);g.fill();
 g.strokeStyle=hue(bow);g.lineWidth=Math.max(.75,w*.035);
 const t=x+w*.56+skew*.55,k=y2-thick*.55;
 g.beginPath();g.moveTo(t,k);g.bezierCurveTo(t-w*.3,k-h*.44,t-w*.48,k-h*.19,t,k);g.bezierCurveTo(t+w*.28,k-h*.46,t+w*.47,k-h*.18,t,k);g.stroke();
}
function paintPine(){
 const g=pine.ctx,k=s.k;g.clearRect(0,0,s.w,s.h);
 const foliage=g.createLinearGradient(s.x-k*.21,0,s.x+k*.25,0);
 foliage.addColorStop(0,"#102b30");foliage.addColorStop(.42,"#1a3d39");foliage.addColorStop(.76,"#214842");foliage.addColorStop(1,"#112a32");
 g.fillStyle="#62473c";path(g,[coord(-.025,-.015),coord(.021,-.015),coord(.009,.81),coord(-.010,.81)],true);g.fill();
 g.fillStyle=foliage;
 for(let j=0;j<19;j++){
   const y=.072+j*.047, r=grownWidth(y)*.83;
   const p=[[0,y+.15],[-r*.37,y+.054],[-r*.82,y-.004],[-r,y-.052],[-r*.58,y-.076],[0,y-.059],[r*.61,y-.081],[r*.98,y-.038],[r*.72,y+.014],[r*.30,y+.057]].map(v=>coord(...v));
   path(g,p,true);g.fill();
 }
 for(const branch of tree.branches)singleNeedles(g,branch);
 for(const o of tree.ornaments)ornament(g,o);
 gift(g,s.x+k*.11,s.y+k*.034,k*.117,k*.077,[[65,44,46],[150,92,75],[179,126,101]],[241,198,127]);
 gift(g,s.x-k*.240,s.y+k*.069,k*.113,k*.076,[[62,31,44],[117,38,59],[172,65,81]],[236,192,128]);
 gift(g,s.x-k*.145,s.y+k*.085,k*.087,k*.066,[[23,58,68],[56,110,112],[106,160,149]],[224,213,164]);
 gift(g,s.x+k*.184,s.y+k*.091,k*.140,k*.070,[[74,56,47],[128,82,64],[176,132,100]],[223,200,151]);
}
function projectedLights(){
 const lights=[], spiral=[], rng=rnd(7430);
 for(let i=0;i<=831;i++){
   const t=i/831,y=.035+t*.89,a=t*T*7.08+.27, radius=grownWidth(y)*(.98+.035*Math.sin(a*3));
   const x=Math.cos(a)*radius,z=Math.sin(a)*radius;
   const visible=z>-.009||Math.abs(Math.cos(a))>.98;
   const p=coord(x,y,z);spiral.push({p,visible});
   if(i%4===0&&visible)lights.push({p,z,phase:rng()*T,v:rng(),kind:i%3});
 }
 for(let i=0;i<88;i++){
   const y=.075+rng()*.85,a=rng()*pi;const r=grownWidth(y)*(.51+rng()*.47);
   const x=Math.cos(a)*r,z=Math.sin(a)*r;
   lights.push({p:coord(x,y,z),z,phase:rng()*T,v:rng(),kind:i%3});
 }
 s.lights=lights;s.path=spiral;
}
function sparkleSprite(rgb){
 const key=rgb.join(",");
 if(spriteCache.has(key))return spriteCache.get(key);
 const p=surface();p.image.width=64;p.image.height=64;
 glow(p.ctx,32,32,31,rgb,.71);spriteCache.set(key,p.image);return p.image;
}
function shine(g,x,y,r,col,alpha){
 const image=sparkleSprite(col);
 g.globalAlpha=alpha;g.drawImage(image,x-r,y-r,r*2,r*2);g.globalAlpha=1;
}
function skyStars(t){
 c.save();c.globalCompositeOperation="screen";
 for(const p of stars){
   const x=p.x*s.w,y=p.y*s.h;
   const a=.24+p.a*.44+.19*Math.sin(p.ph+t*p.f),r=.42+p.r*p.r*1.19;
   c.fillStyle=hue([218,243,241],a);dot(c,x,y,r);
   if(p.wide){
    shine(c,x,y,8+r*6,[160,220,239],a*.46);
    c.fillStyle=hue([245,247,224],a*.84);flash(c,x,y,3+r*3.4);
   }
 }
 c.restore();
}
function crystalTexture(){
 crystal.image.width=64;crystal.image.height=64;
 const g=crystal.ctx;g.translate(32,32);g.strokeStyle="#edfbff";g.lineWidth=1.8;g.lineCap="round";
 for(let i=0;i<6;i++){g.rotate(T/6);g.beginPath();g.moveTo(0,0);g.lineTo(0,-29);g.moveTo(-6,-24);g.lineTo(0,-18);g.lineTo(6,-24);g.moveTo(-5,-16);g.lineTo(0,-11);g.lineTo(5,-16);g.stroke();}
}
crystalTexture();
function snow(t,foreground){
 const {w,h}=s;
 for(const p of flakes){
  const z=p.z;if((z>=.62)!==foreground)continue;
  const motion=t*(9+28*z*z+p.speed*13),y=(((p.y*h+motion)%(h+25))+h+25)%(h+25)-12;
  const xx=p.x*w+Math.sin(p.phase+t*(.44+z*.2))*(8+18*z)+t*(.55+z*5)+s.displacement*z;
  const x=((xx%(w+22))+w+22)%(w+22)-11;
  const a=.21+z*.43+Math.sin(p.phase+t*.72)*.13;
  const r=.58+z*z*2.25;
  if(foreground&&p.crystal&&z>.79){
   const size=(3.7+z*9.1)*(small.matches?.73:1);
   c.save();c.translate(x,y);c.rotate(p.phase+t*.11);c.globalAlpha=a; c.drawImage(crystal.image,-size/2,-size/2,size,size);c.restore();
  }else{
   if(z>.86)shine(c,x,y,5+z*4,[175,222,235],.22+a*.15);
   c.fillStyle=hue([225,243,249],a);dot(c,x,y,r);
  }
 }
}
function decorate(t,P){
 c.save();c.globalCompositeOperation="screen";
 c.strokeStyle=hue(P.colors[0],.42);c.lineWidth=Math.max(.68,s.k*.0022);c.beginPath();
 let visible=false;
 for(const p of s.path){
   if(!p.visible){visible=false;continue;}
   if(!visible){c.moveTo(...p.p);visible=true;}else c.lineTo(...p.p);
 }
 c.stroke();
 for(const d of s.lights){
   const [x,y]=d.p,r=(.68+d.v*1.12)*Math.max(.78,s.k/550), a=.65+.31*Math.sin(t*(.78+d.v*.91)+d.phase), col=P.colors[d.kind];
   shine(c,x,y,r*(4.6+d.v*2.8),col,a*.9);
   c.fillStyle=hue(col,.65+.29*a);dot(c,x,y,r*(.86+.32*a));
   c.fillStyle=hue([255,250,232],.28+.55*a);dot(c,x,y,r*.59);
 }
 c.restore();
}
function starAt(t,P){
 const [x,y]=coord(0,1.023),r=Math.max(13,s.k*.047),age=t-s.burst;
 const boost=age>=0&&age<2?Math.exp(-age*1.9)*.49:!s.playing&&s.wished?.35:0;
 const a=.80+Math.sin(t*1.62)*.10+boost;
 c.save();c.globalCompositeOperation="screen";
 shine(c,x,y,r*5.0,P.star,.47+a*.35);shine(c,x,y,r*2.2,P.star,.55+a*.28);
 c.strokeStyle=hue(P.star,.16+boost*.43);c.lineWidth=.85;
 c.beginPath();c.arc(x,y,r*1.54,0,T);c.stroke();
 for(let i=0;i<5;i++){
    const z=i*T/5-pi/2;c.strokeStyle=hue(P.star,.19+boost*.27);
    path(c,[[x+Math.cos(z)*r*.83,y+Math.sin(z)*r*.83],[x+Math.cos(z)*r*2.23,y+Math.sin(z)*r*2.23]]);c.stroke();
 }
 c.globalCompositeOperation="source-over";
 const nodes=[];for(let i=0;i<10;i++){const v=i*pi/5-pi/2,rr=i%2?r*.38:r;nodes.push([x+Math.cos(v)*rr,y+Math.sin(v)*rr]);}
 const facet=c.createLinearGradient(x-r*.7,y-r,x+r*.75,y+r*.83);
 facet.addColorStop(0,"#fffcdf");facet.addColorStop(.4,hue(P.star));facet.addColorStop(1,hue(P.colors[2]));
 c.fillStyle=facet;path(c,nodes,true);c.fill();c.strokeStyle="#ffefd1";c.lineWidth=.85;c.stroke();
 for(let i=0;i<5;i++){
   c.fillStyle=i%2?"#ffffff42":"#ffffffe0";
   path(c,[[x,y],nodes[i*2],nodes[(i*2+1)%10]],true);c.fill();
 }
 c.restore();
 if(s.playing&&age>=0&&age<2.75){
   c.save();c.globalCompositeOperation="screen";
   for(const p of burstSeeds){
      const max=r*(2.6+p.s*8.1), distance=max*(1-Math.exp(-(1.65+p.p)*age)), xx=x+Math.cos(p.a)*distance, yy=y+Math.sin(p.a)*distance+age*age*(9+13*p.p);
      const a=(1-age/2.75)*(.23+.74*p.w);
      c.fillStyle=hue(P.colors[p.i%3],a);
      if(p.i%7===0)flash(c,xx,yy,(1.2+4*p.r)*a);else dot(c,xx,yy,(.51+1.66*p.r)*a);
   }
   c.restore();
 }
}
function draw(){
 const {w,h,d,t}=s, P=palettes[s.palette];if(!w||!h)return;
 c.setTransform(d,0,0,d,0,0);
 c.drawImage(sky.image,0,0,w,h);skyStars(t);snow(t,false);
 c.drawImage(pine.image,0,0,w,h);
 decorate(t,P);starAt(t,P);snow(t,true);
}
function frame(ms){
 s.raf=0;if(document.hidden)return;
 if(s.playing){
  if(s.last)s.t+=Math.min(.045,(ms-s.last)*.001);
  s.last=ms;
 }
 if(!s.playing||ms-s.paint>=22){draw();s.paint=ms;}
 if(s.playing)wake();
}
function wake(){if(!s.raf&&!document.hidden)s.raf=requestAnimationFrame(frame);}
function resize(){
 const box=panel.getBoundingClientRect(), compact=small.matches;
 const w=Math.max(1,box.width-2),h=Math.max(1,box.height-2);
 const d=Math.min(window.devicePixelRatio||1,compact?1.25:1.55);
 const x=w*(compact?.50:.647);
 let y=h*.823,k=Math.min(w*.69,h*.687);
 if(compact){
  const a=art.getBoundingClientRect();
  const artTop=a.top-box.top-1;
  k=Math.min(w*1.085,a.height/1.18);
  y=artTop+(a.height-k*1.18)*.5+k*1.085;
 }
 if(w===s.w&&h===s.h&&d===s.d&&x===s.x&&y===s.y&&k===s.k)return;
 Object.assign(s,{w,h,d,x,y,k});
 canvas.width=Math.ceil(w*d);canvas.height=Math.ceil(h*d);
 for(const cache of [sky,pine])setupLayer(cache);
 paintSky();paintPine();projectedLights();s.paint=0;wake();
}
function motion(value){
 s.playing=value;s.last=0;s.paint=0;
 el("motion-icon").textContent=value?"Ⅱ":"▷";
 el("motion-text").textContent=value?"暂停动效":"播放动效";
 wake();
}
function palette(name){
 if(!Object.prototype.hasOwnProperty.call(palettes,name))return;
 s.palette=name;s.paint=0;document.body.dataset.palette=name;
 buttons.forEach(b=>b.setAttribute("aria-pressed",String(name===b.dataset.color)));
 el("live").textContent="灯色："+palettes[name].name;wake();
}
const messages=["星愿已点亮，圣诞快乐。","愿这一点星光，陪你过冬。","今夜有雪，也有光。"];
function wish(){
 s.wished++;s.burst=s.t+.00001;s.paint=0;
 el("live").textContent=messages[(s.wished-1)%messages.length];
 wake();
}
buttons.forEach(b=>{b.disabled=false;b.addEventListener("click",()=>palette(b.dataset.color));});
el("motion").disabled=false;el("motion").addEventListener("click",()=>motion(!s.playing));
el("wish").disabled=false;el("wish").addEventListener("click",wish);
const follow=e=>motion(!e.matches);if(preference.addEventListener)preference.addEventListener("change",follow);else preference.addListener(follow);
panel.addEventListener("pointermove",e=>{
 if(!s.playing||e.pointerType!=="mouse")return;const b=panel.getBoundingClientRect();s.displacement=(e.clientX-b.left-s.w*.5)*.062;
},{passive:true});
panel.addEventListener("pointerleave",()=>{s.displacement=0;},{passive:true});
document.addEventListener("visibilitychange",()=>{
 if(document.hidden&&s.raf){cancelAnimationFrame(s.raf);s.raf=0;}
 s.last=0;s.paint=0;wake();
});
if(typeof ResizeObserver==="function"){
 const layoutObserver=new ResizeObserver(resize);layoutObserver.observe(panel);layoutObserver.observe(art);
}
window.addEventListener("resize",resize,{passive:true});
motion(s.playing);resize();
})();

