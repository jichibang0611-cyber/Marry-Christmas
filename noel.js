/* Noël in Snow — authored 3-D bough geometry, layered Canvas 2-D rendering.
   No requests, analytics, storage, or external assets. */
(() => {
"use strict";
const el=id=>document.getElementById(id), canvas=el("winter"), panel=canvas.parentElement, art=panel.querySelector(".art-window");
const focus=el("tree-focus"),fx=el("tree-fx");
const back=canvas.getContext("2d",{alpha:false}),front=focus.getContext("2d"),c=fx.getContext("2d");
if(!back||!front||!c)return;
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
const s={w:0,h:0,d:1,q:1,k:1,x:0,y:0,t:0,raf:0,last:0,paint:0,focusDirty:true,
 palette:"gold",playing:!reduced(),burst:-Infinity,displacement:0,lights:[],path:[],mode:"up",phaseAt:0,impactAt:-Infinity,taps:0,queued:false};
const layers=7, fallTime=2.58, growTime=3.78;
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
function setupLayer({image,ctx},ratio=s.d){
 image.width=Math.ceil(s.w*ratio);image.height=Math.ceil(s.h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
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
 const step=small.matches&&s.q<1.6?2:1;
 for(let color=0;color<needleColors.length;color++){
   g.strokeStyle=needleColors[color];g.lineWidth=(color>7?.71:.53)*Math.max(.88,s.k/456);g.beginPath();
   for(const twig of branch.twigs) for(let i=0;i<twig.needles.length;i+=step){
     const [p,q,k]=twig.needles[i];if(k!==color)continue;
     g.moveTo(...coord(...p));g.lineTo(...coord(...q));
   }
   g.stroke();
 }
}
function ornament(g,{p,r,color,style},target=null,scale=1,spin=0){
 const [x,y]=target||coord(...p),d=r*s.k*(1+p[2]*.23)*scale,[dark,light,mid]=bulbs[color];
 g.strokeStyle=hue(gold[1],.64);g.lineWidth=Math.max(.65,d*.075);
 path(g,[[x-Math.sin(spin)*d*.8,y-d*1.53],[x,y-d*.83]]);g.stroke();
 g.fillStyle=hue(gold[2],.95);g.fillRect(x-d*.26,y-d*1.09,d*.52,d*.32);
 const gr=g.createRadialGradient(x-d*.33,y-d*.48,d*.04,x+d*.19,y+d*.24,d*1.1);
 gr.addColorStop(0,hue(light));gr.addColorStop(.27,hue(mid));gr.addColorStop(.71,hue(dark));gr.addColorStop(.91,hue(dark));gr.addColorStop(1,hue(light,.54));
 g.fillStyle=gr;dot(g,x,y,d);
 if(style===1||style===2){
   g.save();g.beginPath();g.arc(x,y,d,0,T);g.clip();g.strokeStyle=hue(gold[1],.52);g.lineWidth=Math.max(.5,d*.07);
   for(let j=-1;j<=1;j++){g.beginPath();g.ellipse(x,y+j*d*.39,d*1.07,d*.28,-.23,0,T);g.stroke();}
   g.restore();
 }
 if(d>2.9&&(style===0||style===3)){
   g.save();g.beginPath();g.arc(x,y,d*.95,0,T);g.clip();
   if(style===0){
    g.lineWidth=Math.max(.47,d*.059);g.strokeStyle=hue([255,227,187],.74);
    g.translate(x+d*.08,y+d*.12);g.rotate(-.33);
    for(let i=0;i<6;i++){
      g.rotate(T/6);g.beginPath();g.moveTo(0,0);g.lineTo(0,-d*.51);
      g.moveTo(-d*.13,-d*.40);g.lineTo(0,-d*.27);g.lineTo(d*.13,-d*.40);g.stroke();
    }
   }else{
    g.fillStyle=hue(gold[1],.70);
    for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++){
      const cx=i*d*.234,cy=j*d*.39+Math.sin(i*.74+j)*d*.11;
      dot(g,x+cx,y+cy,Math.max(.36,d*(.045+.015*(1-Math.abs(i)/3))));
    }
   }
   g.restore();
 }
 g.strokeStyle=hue(light,.64);g.lineWidth=Math.max(.47,d*.063);
 g.beginPath();g.ellipse(x,y,d*.86,d*.85,.04,3.62,4.82);g.stroke();
 g.fillStyle=hue([255,248,229],.85);dot(g,x-d*.35,y-d*.47,Math.max(.52,d*.13));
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
function renderTree(g,layer=-1){
 const k=s.k;
 const foliage=g.createLinearGradient(s.x-k*.21,0,s.x+k*.25,0);
 foliage.addColorStop(0,"#102b30");foliage.addColorStop(.42,"#1a3d39");foliage.addColorStop(.76,"#214842");foliage.addColorStop(1,"#112a32");
 g.fillStyle="#62473c";
 const low=layer<0?-.015:layer/layers-.012,hi=layer<0?.81:Math.min(.81,(layer+1)/layers+.01);
 if(layer<0&&hi>low) {path(g,[coord(-.025*(1-low*.7),low),coord(.021*(1-low*.7),low),coord(.021*(1-hi*.7),hi),coord(-.025*(1-hi*.7),hi)],true);g.fill();}
 g.fillStyle=foliage;
 for(let j=0;j<19;j++){
   const y=.072+j*.047, r=grownWidth(y)*.83;
   if(layer>=0&&BAND(y)!==layer)continue;
   const p=[[0,y+.15],[-r*.37,y+.054],[-r*.82,y-.004],[-r,y-.052],[-r*.58,y-.076],[0,y-.059],[r*.61,y-.081],[r*.98,y-.038],[r*.72,y+.014],[r*.30,y+.057]].map(v=>coord(...v));
   path(g,p,true);g.fill();
 }
 for(const branch of tree.branches)if(layer<0||BAND(branch.y)===layer)singleNeedles(g,branch);
 if(layer===-1)for(const o of tree.ornaments)ornament(g,o);
}
function drawGifts(g){
 const k=s.k;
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
   const p=coord(x,y,z),band=BAND(y);spiral.push({p,visible,band,y});
   if(i%4===0&&visible)lights.push({p,z,band,y,phase:rng()*T,v:rng(),kind:i%3});
 }
 for(let i=0;i<88;i++){
   const y=.075+rng()*.85,a=rng()*pi;const r=grownWidth(y)*(.51+rng()*.47);
   const x=Math.cos(a)*r,z=Math.sin(a)*r;
   lights.push({p:coord(x,y,z),z,band:BAND(y),y,phase:rng()*T,v:rng(),kind:i%3});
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
 const before=g.globalAlpha;g.globalAlpha=before*alpha;g.drawImage(image,x-r,y-r,r*2,r*2);g.globalAlpha=before;
}
function skyStars(t,c){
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
function snow(t,foreground,c){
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
function wirePoint(p,y,vs){
 if(!vs)return p;
 const a=clamp(y*layers-.49,0,layers-1),i=Math.floor(a),j=Math.min(layers-1,i+1);
 const m=a-i,A=position(p,vs[i]),B=position(p,vs[j]);
 return [mix(A[0],B[0],m),mix(A[1],B[1],m)];
}
function decorate(t,P,vs){
 c.save();c.globalCompositeOperation="screen";
 c.strokeStyle=hue(P.colors[0],.42);c.lineWidth=Math.max(.68,s.k*.0022);c.beginPath();
 let visible=false,lastBand=-1;
 for(const p of s.path){
   const v=vs&&vs[p.band];if(!p.visible||(v&&v.shine<.42)){visible=false;continue;}
   const point=s.mode==="grow"?position(p.p,v):s.mode==="fall"||s.mode==="down"?warpPoint(p.p,s.mode==="down"?3.8:s.t-s.phaseAt):wirePoint(p.p,p.y,vs);
   if(!visible||(s.mode==="grow"&&lastBand!==p.band)){c.moveTo(...point);visible=true;}else c.lineTo(...point);
   lastBand=p.band;
 }
 c.stroke();
 for(const d of s.lights){
   const v=vs&&vs[d.band];if(v&&v.shine<.02)continue;
   const [x,y]=s.mode==="grow"?position(d.p,v):s.mode==="fall"||s.mode==="down"?warpPoint(d.p,s.mode==="down"?3.8:s.t-s.phaseAt):wirePoint(d.p,d.y,vs),r=(.68+d.v*1.12)*Math.max(.78,s.k/550)*(v?Math.max(.35,v.zx):1),a=(.65+.31*Math.sin(t*(.78+d.v*.91)+d.phase))*(v?v.shine:1),col=P.colors[d.kind];
   shine(c,x,y,r*(4.6+d.v*2.8),col,a*.9);
   c.fillStyle=hue(col,.28+.66*a);dot(c,x,y,r*(.70+.48*a));
   c.fillStyle=hue([255,250,232],.28+.55*a);dot(c,x,y,r*.59);
 }
 c.restore();
}
function starAt(t,P,v){
 if(v&&v.shine<.025)return;
 const [x,y]=position(coord(0,1.023),v),r=Math.max(13,s.k*.047)*(v?Math.max(.21,v.zx):1),age=t-s.burst;
 const boost=age>=0&&age<2?Math.exp(-age*1.9)*.49:!s.playing&&s.taps?.35:0;
 const a=(.80+Math.sin(t*1.62)*.10+boost)*(v?v.shine:1);
 c.save();if(v){c.globalAlpha=v.shine;c.translate(x,y);c.rotate(v.rot);c.translate(-x,-y);}c.globalCompositeOperation="screen";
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
 if(!v&&s.playing&&age>=0&&age<2.75){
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

const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const BAND = y=>clamp(Math.floor(y*layers),0,layers-1);
const hits=[1.205,1.324,1.448];
const motionKeys=[
 [0,0,0],[.16,-.027,-.02],[.32,.014,.37],[.54,.137,.77],[.75,.368,1.45],
 [.93,.709,2.30],[1.075,1.103,2.73],[1.205,1.468,1.83],[1.292,1.567,.12],
 [1.382,1.503,-.42],[1.475,1.534,.54],[1.570,1.554,.02],[1.69,1.540,-.15],
 [1.84,1.547,.06],[2.04,1.548,0]
];
function hinge(t) {
 if(t<=0)return 0;
 for(let i=1;i<motionKeys.length;i++){
  const [x1,y1,m1]=motionKeys[i], [x0,y0,m0]=motionKeys[i-1];
  if(t>x1)continue;
  const d=x1-x0,u=(t-x0)/d,u2=u*u,u3=u2*u;
  return (2*u3-3*u2+1)*y0+(u3-2*u2+u)*m0*d+(-2*u3+3*u2)*y1+(u3-u2)*m1*d;
 }
 return 1.548;
}
function fallReach(){
 const narrow=small.matches;
 return {dir:narrow?1:-1, reach:Math.min(s.k*(narrow?.64:.87),s.w*(narrow?.394:.39))};
}
function spine(u,t){
 const {dir,reach}=fallReach(),defer=.091*u+.022*u*u;
 const b=hinge(t-defer), shock=Math.max(0,t-hits[0]-u*.055);
 const ring=shock>0?Math.sin(shock*(19-u*3))*Math.exp(-shock*4.5)*.062*smooth(u/.65):0;
 const drift=b+ring;
 const contact=smooth((b-1.12)/.42);
 const sag=.075*smooth(u/.28)*(1-u*.53);
 const y=s.y-s.k*(u*Math.cos(drift)+contact*(.051*u+sag));
 const x=s.x+dir*reach*(u*Math.sin(drift)+.018*contact*u*Math.sin(shock*13)*Math.exp(-shock*3.8));
 return [x,y,b,contact];
}
function phaseData(i,mode=s.mode,elapsed=s.t-s.phaseAt){
 const u=(i+.49)/layers, ox=s.x, oy=s.y-u*s.k;
 if(mode==="up")return {ox,oy,x:ox,y:oy,rot:0,zx:1,zy:1,a:1,shine:1,contact:0};
 if(mode==="grow"){
  const t=smooth((elapsed-.13-i*.375)/1.22), sprout=smooth(t*2.7);
  return {ox,oy,x:ox+Math.sin(i*2.6)*s.k*.016*(1-t),y:oy+s.k*.131*(1-t),
   rot:Math.sin(i*1.43)*.29*(1-t),zx:Math.max(.026,t*(.84+.16*t)),zy:Math.max(.021,t),
   a:sprout,shine:smooth((t-.44)/.56),contact:0};
 }
 const t=mode==="down"?3.8:elapsed;
 const p=spine(u,t), q=spine(u+.018,t), prev=spine(u-.018,t);
 const dx=q[0]-prev[0],dy=q[1]-prev[1];
 const w=Math.hypot(dx,dy)/(s.k*.036), turn=Math.atan2(dx,-dy);
 const after=Math.max(0,t-hits[0]-.028*i);
 const lag=Math.sin(after*17-i*.19)*Math.exp(-4.8*after)*.16*smooth((p[2]-.75)/.95);
 const flex=(hinge(t-.046)-hinge(t-.12))*Math.sin(u*Math.PI*.86)*.25;
 return {ox,oy,x:p[0],y:p[1],rot:turn+fallReach().dir*(flex+lag),
  zx:mix(1,small.matches?.47:.56,p[3])*(1+Math.abs(lag)*.15),
  zy:clamp(w,.33,1.18),a:1,shine:mix(1,.74,p[3]),contact:p[3]};
}
function position(p,v){
 if(!v)return p;
 const a=(p[0]-v.ox)*v.zx,b=(p[1]-v.oy)*v.zy;
 return [v.x+Math.cos(v.rot)*a-Math.sin(v.rot)*b,v.y+Math.sin(v.rot)*a+Math.cos(v.rot)*b];
}
function arcShadow(g,elapsed,down){
 const t=down?3.8:elapsed;
 const b=hinge(t),contact=smooth((b-.33)/1.16);
 if(contact<.005)return;
 const reach=fallReach(), mid=spine(.49,t), tip=spine(.91,t);
 mellow(g,mid[0]+reach.dir*s.k*.034,s.y-s.k*.010,s.k*(.18+contact*.33),s.k*(.046+contact*.011),[5,20,28],contact*.88);
 mellow(g,tip[0],s.y-s.k*.046,s.k*.18,s.k*.039,[6,20,31],contact*.55);
}

let mesh=null;
function buildMesh(){
 if(mesh)return;
 const p=surface(), sx=Math.max(0,Math.floor(s.x-s.k*.535)),sy=Math.max(0,Math.floor(s.y-s.k*1.075));
 const w=Math.min(s.w-sx,Math.ceil(s.k*1.07)),h=Math.min(s.h-sy,Math.ceil(s.y+s.k*.11-sy));
 p.image.width=Math.ceil(w*s.q);p.image.height=Math.ceil(h*s.q);
 p.ctx.setTransform(s.q,0,0,s.q,-sx*s.q,-sy*s.q);
 renderTree(p.ctx,-2);mesh={image:p.image,sx,sy,w,h};
}
function crossAxis(u,t){
 const q=spine(u+.012,t),p=spine(u-.012,t), dx=q[0]-p[0],dy=q[1]-p[1];
 const norm=Math.hypot(dx,dy)||1, b=spine(u,t)[3];
 const snap=Math.max(0,t-hits[0]-.05*u);
 const twist=Math.sin(snap*17-u*2.1)*Math.exp(-5.0*snap)*.14*b;
 const angle=Math.atan2(dx,-dy)+fallReach().dir*twist;
 const flatten=mix(1,small.matches?.338:.409,b)*(1+.064*Math.sin(u*14+snap*20)*Math.exp(-5.5*snap)*b);
 return [Math.cos(angle)*flatten,Math.sin(angle)*flatten,angle];
}
function warpPoint(p,t){
 const u=(s.y-p[1])/s.k, origin=spine(u,t), norm=crossAxis(u,t), lateral=p[0]-s.x;
 return [origin[0]+lateral*norm[0],origin[1]+lateral*norm[1]];
}
function drawMesh(g,t,opacity=1){
 if(opacity<.01)return;
 buildMesh();
 // Continuous overlapping texture slices keep small neighboring needles connected.
 const {image,sx,sy,w,h}=mesh,rows=28,overlap=1.08,scaleX=image.width/w,scaleY=image.height/h;
 g.save();g.globalAlpha=opacity;
 for(let i=0;i<rows;i++){
  const y0=h*i/rows,y1=h*(i+1)/rows, step=y1-y0;
  const u0=(s.y-sy-y0)/s.k,u1=(s.y-sy-y1)/s.k;
  const p=spine(u0,t),q=spine(u1,t),a=crossAxis((u0+u1)*.5,t);
  const low=Math.min(y0,overlap),high=Math.min(h-y1,overlap);
  g.save();g.transform(a[0],a[1],(q[0]-p[0])/step,(q[1]-p[1])/step,p[0],p[1]);
  g.drawImage(image,0,(y0-low)*scaleY,w*scaleX,(step+low+high)*scaleY,sx-s.x,-low,w,step+low+high);
  g.restore();
 }
 g.restore();
}
function fallTip(t,v){
 const model=coord(0,1.023),p=warpPoint(model,t),u=(s.y-model[1])/s.k,d=crossAxis(u,t);
 return {...v,ox:model[0],oy:model[1],x:p[0],y:p[1],rot:d[2],zx:mix(1,.88,spine(u,t)[3]),zy:1};
}

let pieces=[];
function pieceTransform(g,v){
 g.translate(v.x,v.y);g.rotate(v.rot);g.scale(v.zx,v.zy);g.translate(-v.ox,-v.oy);
}
function makePieces(){
 if(pieces.length)return;
 for(let i=0;i<layers;i++){
  const part=surface(),m=(i+.5)/layers, dy=i===0?.245:.215, rx=(grownWidth(i/layers)+.12)*s.k;
  const sx=Math.max(0,Math.floor(s.x-rx)),sy=Math.max(0,Math.floor(s.y-(m+dy)*s.k));
  const w=Math.min(s.w-sx,Math.ceil(rx*2+2)),h=Math.min(s.h-sy,Math.ceil(2*dy*s.k+2));
  part.image.width=Math.ceil(w*s.q);part.image.height=Math.ceil(h*s.q);
  part.ctx.setTransform(s.q,0,0,s.q,-sx*s.q,-sy*s.q);
  renderTree(part.ctx,i);pieces.push({image:part.image,sx,sy,w,h});
 }
}
function drawPiece(g,i,v,opacity=1){
 const p=pieces[i];if(v.a*opacity<.01)return;
 g.save();g.globalAlpha=v.a*opacity;pieceTransform(g,v);
 g.drawImage(p.image,p.sx,p.sy,p.w,p.h);g.restore();
}
function drawSpine(g,time,opacity=1,growth=null){
 if(opacity<.01)return;
 const l=[],r=[],edge=[],glen=growth===null?1.023:growth;
 for(let i=0;i<=24;i++){
  const u=glen*i/24, a=growth===null?spine(u,time):[s.x+.009*s.k*Math.sin(u*7),s.y-u*s.k];
  const r0=s.k*(.023*Math.pow(1-u*.95,1.12)+.002);
  const b=growth===null?spine(u+.012,time):[a[0],a[1]-s.k*.012];
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
  l.push([a[0]-dy*r0/len,a[1]+dx*r0/len]);r.push([a[0]+dy*r0/len,a[1]-dx*r0/len]);
  edge.push([a[0]-dy*r0*.52/len,a[1]+dx*r0*.60/len]);
 }
 g.save();g.globalAlpha=opacity;
 path(g,l.concat(r.reverse()),true);g.fillStyle=growth===null?"#3f302f":"#496b54";g.fill();
 g.strokeStyle=growth===null?"#866555":"#86ae85";g.lineWidth=Math.max(.62,s.k*.003);
 path(g,edge);g.stroke();g.restore();
}
function dynamicOrnaments(g,vs,elapsed,mode,opacity=1){
 if(opacity<.01)return;
 for(const o of tree.ornaments){
  const i=BAND(o.p[1]+.026),v=vs[i];
  if(v.a*opacity<=.015)continue;
  const spin=mode==="fall"?Math.sin((elapsed-.34)*16.1-o.p[1]*4.2)
      *Math.exp(-Math.max(0,elapsed-.70)*2.4)*smooth((elapsed-.37)/.58)*(.35+.50*o.p[1]):0;
  const original=coord(...o.p),q=mode==="grow"?position(original,v):warpPoint(original,mode==="down"?3.8:elapsed),size=Math.max(.38,Math.sqrt(v.zx*v.zy));
  const bob=s.k*o.r*size;
  const hanging=[q[0]+Math.sin(spin)*bob*.95,q[1]+(1-Math.cos(spin))*bob*.47];
  g.save();g.globalAlpha=v.a*opacity;ornament(g,o,hanging,size,spin);g.restore();
 }
}
function landed(g,opacity=1){
 if(opacity<.01)return;
 const vs=Array.from({length:layers},(_,i)=>phaseData(i,"down"));
 drawSpine(g,3.8,opacity);
 drawMesh(g,3.8,opacity);
 dynamicOrnaments(g,vs,3.8,"down",opacity);
}
function focusDraw(vs,elapsed){
 const g=front;g.setTransform(s.q,0,0,s.q,0,0);g.clearRect(0,0,s.w,s.h);
 if(s.mode==="up"){
  g.drawImage(pine.image,0,0,s.w,s.h);
 }else{
  if(s.mode==="grow"){
   makePieces();
   const old=1-smooth(elapsed/.91);
   landed(g,old);
   const shoot=.99*smooth((elapsed+.06)/3.2);
   if(shoot>.005)drawSpine(g,0,smooth(elapsed/.24),shoot);
   for(let i=0;i<layers;i++)drawPiece(g,i,vs[i]);
   dynamicOrnaments(g,vs,elapsed,s.mode);
  }else if(s.mode==="fall"){
   drawSpine(g,elapsed);
   drawMesh(g,elapsed);
   dynamicOrnaments(g,vs,elapsed,s.mode);
  }else landed(g);
 }
 drawGifts(g);s.focusDirty=false;
}
const powder=(()=>{const r=rnd(724101);
 return Array.from({length:280},(_,i)=>({i,near:i%6>2,pos:r(),lat:r(),throw:r(),shape:r(),rad:r(),flake:r(),delay:r(),hold:r()}));
})();
const veils=(()=>{const r=rnd(11697);
 return Array.from({length:31},(_,i)=>({i,near:i%4===1||i%4===3,origin:r(),dx:r(),b:r(),size:r(),delay:r(),lift:r(),shade:r()}));
})();
function powderOrigin(i){
 const u=[.30,.62,.88][i%3], p=spine(u,3.8);
 return [p[0],s.y-s.k*.048*u];
}
function footprints(g,at){
 const opacity=smooth((at-1.28)/1.42);
 if(opacity<.01)return;
 for(let i=0;i<3;i++){
  const [x,y]=powderOrigin(i);
  mellow(g,x,y+s.k*.021,s.k*(i===0?.17:.132),s.k*.019,[177,211,220],.14*opacity);
 }
}
function impact(g,t,P,near){
 if(s.mode==="up")return;
 const age=t-s.impactAt;
 if(!near&&s.mode!=="grow")footprints(g,age+hits[0]);
 if(age<0||age>2.7)return;
 const {dir}=fallReach(), px=s.k;
 const fadeIntoGrowth=s.mode==="grow"?1-smooth((t-s.phaseAt)/1.16):1;
 if(fadeIntoGrowth<.01)return;
 for(const a of veils){
  if(a.near!==near)continue;
  const part=Math.floor(a.origin*3), q=age-(hits[part]-hits[0])-a.delay*.16;
  if(q<=0||q>1.79)continue;
  const [xx,ground]=powderOrigin(part),yy=ground+(near?px*.028:0),spread=(1-Math.exp(-q*2.27));
  const ex=(a.dx-.42)*(.26+.16*part)*spread, x=xx+dir*px*ex;
  const y=yy+px*(.009-a.lift*.056*Math.sin(Math.min(1,q*.91)*Math.PI));
  const r=px*(.023+a.size*.045+.133*spread);
  const opacity=smooth(q/.18)*Math.pow(1-q/1.8,2.0)*(.095+.162*a.b)*fadeIntoGrowth;
  const col=a.shade>.76?[191,205,199]:near?[161,212,228]:[126,183,205];
  const sprite=sparkleSprite(col), saved=g.globalAlpha;
  g.globalAlpha=opacity;g.drawImage(sprite,x-r,y-r*.29,r*2,r*.52);g.globalAlpha=saved;
 }
 for(const q of powder){
  if(q.near!==near)continue;
  const group=Math.floor(q.pos*3);
  const a=age-(hits[group]-hits[0])-q.delay*(near?.14:.22);
  if(a<=0||a>2.35)continue;
  const [ox,oy]=powderOrigin(group), impulse=(q.throw*.85+.23)*(near?1:.73);
  const vx=(q.lat-.41)*(.44+.61*impulse)*(near?1.33:.79)*dir, vy=.19+impulse*(near?.77:.56);
  const g0=1.04+(1-q.rad)*.77,first=2*vy/g0, second=.38*vy/g0;
  let flight=Math.max(0,vy*a-.5*g0*a*a),moving=a<first;
  if(a>first&&a<first+second){
   const d=a-first;flight=Math.max(0,(.19*vy)*d-.5*g0*d*d);moving=true;
  }
  const decel= a<first?a:first+(1-Math.exp(-(a-first)*5))*.16;
  const x=ox+(vx*decel+q.hold*.045-.022)*px, y=oy+(q.shape*.035+(near?.036:0)-flight)*px;
  const spark=q.flake>.925, col=spark?P.colors[group%3]:near?[219,244,246]:[173,219,233];
  let opacity=Math.pow(1-a/2.35,1.63)*(.33+q.rad*.67)*(near?1:.69)*fadeIntoGrowth;
  if(!moving)opacity*=.54;
  if(opacity<.013)continue;
  const r=(.42+(.4+q.rad*q.rad)*(near?2.82:1.18))*Math.max(.76,px/510);
  g.fillStyle=hue(col,opacity);
  if(spark&&moving&&near){flash(g,x,y,r*1.53);}
  else if(q.shape>.73&&moving){
   g.strokeStyle=hue(col,opacity*.65);g.lineWidth=Math.max(.65,r*.54);
   path(g,[[x,y],[x-vx*px*.027,y+(vy-g0*Math.min(a,first))*px*.027]]);g.stroke();
   dot(g,x,y,r*.71);
  }else if(q.shape<.27&&near&&moving){
   path(g,[[x-r,y],[x,y-r*.73],[x+r*.93,y+r*.22],[x+r*.16,y+r*.72]],true);g.fill();
  }else dot(g,x,y,r*(moving?.81:.65));
 }
}
function announce(message,label=""){
 el("live").textContent=message;
 el("easter").textContent=label;
}
function mode(m){
 s.mode=m;s.phaseAt=s.t;s.focusDirty=true;s.paint=0;
 document.body.dataset.tree=m;
 const wording={
  up:"午夜森林里，圣诞树立在雪地上，灯在闪，星雪飘落。",
  fall:"圣诞树的枝冠逐层倾倒，扬起一场落雪。",
  down:"散落的树枝和灯串停在雪地上。可以再次点亮，让树重新长出来。",
  grow:"圣诞树从新芽开始向上长出枝冠，灯串随枝条重新点亮。"
 };
 // During transitions the accessible description must not describe a standing tree.
 canvas.setAttribute("aria-label",wording[m]);
}
function startFall(){
 s.queued=false;s.burst=-Infinity;
 if(s.playing){s.impactAt=s.t+hits[0];mode("fall");announce("彩蛋触发，圣诞树正在倒下。","");}
 else {s.impactAt=s.t-3;mode("down");announce("彩蛋触发，圣诞树倒在雪地上。再点一次让它长回来。","再点一次，让树长回来。");}
}
function startGrow(){
 s.queued=false;
 if(s.playing){mode("grow");announce("树正在从雪地里重新长出来。","一层一层，重新长回来。");}
 else {s.taps=0;mode("up");announce("圣诞树已经重新长好。","");}
}
function advance(){
 const dt=s.t-s.phaseAt;
 if(s.mode==="fall"&&dt>=hits[0]&&dt<fallTime&&!s.queued&&el("easter").textContent==="")el("easter").textContent="嘭！扬起一片雪。";
 if(s.mode==="fall"&&dt>=fallTime){
   if(s.queued)startGrow();
   else{mode("down");announce("圣诞树已倒在雪地上。再点一次让它长回来。","再点一次，让树长回来。");}
 }else if(s.mode==="grow"&&dt>=growTime){
   s.taps=0;mode("up");s.burst=s.t-.24;announce("圣诞树已经重新长好。","树长回来了！");
 }
}
function draw(){
 const {w,h,d,t}=s,P=palettes[s.palette];if(!w||!h)return;
 const elapsed=t-s.phaseAt,vs=s.mode==="up"?null:Array.from({length:layers},(_,i)=>phaseData(i));
 const phase=s.mode==="fall"?(elapsed<.43?"tip":elapsed<.76?"lean":elapsed<hits[0]?"swing":elapsed<1.49?"contact":elapsed<1.84?"spray":"settle"):s.mode;
 if(document.body.dataset.phase!==phase)document.body.dataset.phase=phase;
 back.setTransform(d,0,0,d,0,0);
 back.drawImage(sky.image,0,0,w,h);skyStars(t,back);snow(t,false,back);
 if(s.mode==="fall"||s.mode==="down")arcShadow(back,elapsed,s.mode==="down");
 else if(s.mode==="grow"&&elapsed<.85){back.save();back.globalAlpha=1-smooth(elapsed/.85);arcShadow(back,elapsed,true);back.restore();}
 impact(back,t,P,false);
 if(s.focusDirty||(s.playing&&(s.mode==="fall"||s.mode==="grow")))focusDraw(vs,elapsed);
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
 decorate(t,P,vs);
 const cap=vs&&(s.mode==="grow"?vs[layers-1]:fallTip(s.mode==="down"?3.8:elapsed,vs[layers-1]));
 starAt(t,P,cap);impact(c,t,P,true);snow(t,true,c);
}
function frame(ms){
 s.raf=0;if(document.hidden)return;
 if(s.playing){
  if(s.last)s.t+=Math.min(.060,(ms-s.last)*.001);
  s.last=ms;advance();
 }
 if(!s.playing||ms-s.paint>=22){draw();s.paint=ms;}
 if(s.playing)wake();
}
function wake(){if(!s.raf&&!document.hidden)s.raf=requestAnimationFrame(frame);}
function resize(){
 const box=panel.getBoundingClientRect(), compact=small.matches;
 const w=Math.max(1,box.width-2),h=Math.max(1,box.height-2);
 const native=window.devicePixelRatio||1;
 const d=Math.min(native,compact?1.25:1.55),q=Math.min(native,compact?2.25:1.95);
 const x=w*(compact?.50:.647);
 let y=h*.823,k=Math.min(w*.69,h*.687);
 if(compact){
  const a=art.getBoundingClientRect();
  const artTop=a.top-box.top-1;
  k=Math.min(w*1.085,a.height/1.18);
  y=artTop+(a.height-k*1.18)*.5+k*1.085;
 }
 if(w===s.w&&h===s.h&&d===s.d&&q===s.q&&x===s.x&&y===s.y&&k===s.k)return;
 Object.assign(s,{w,h,d,q,x,y,k});
 for(const v of [canvas,fx]){v.width=Math.ceil(w*d);v.height=Math.ceil(h*d);}
 focus.width=Math.ceil(w*q);focus.height=Math.ceil(h*q);
 setupLayer(sky);setupLayer(pine,q);
 paintSky();renderTree(pine.ctx);projectedLights();pieces=[];mesh=null;s.focusDirty=true;s.paint=0;wake();
 if(typeof window.requestIdleCallback==="function")window.requestIdleCallback(()=>{if(!document.hidden&&s.w===w)buildMesh();});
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
const messages=["星愿已点亮，圣诞快乐。","愿这一点星光，陪你过冬。"];
function wish(){
 if(s.mode==="fall"){
  if(!s.queued){s.queued=true;announce("已经记下。雪落定后，树会自动长回来。","已记下，雪落定就重新发芽。");}
  else announce("已经记下，不需要再点。","已记下，雪落定就重新发芽。");
 }else if(s.mode==="down")startGrow();
 else if(s.mode==="grow")announce("树正在长回来。请等它长好。","一层一层，重新长回来。");
 else{
   s.taps++;
   if(s.taps===3)startFall();
   else{s.burst=s.t+.00001;announce(messages[s.taps-1],"");}
 }
 s.paint=0;wake();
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

