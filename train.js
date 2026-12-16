/* The midnight express. World units = 1/1000 of the track radius.
   Draw the far half before the tree, then the near half after it. */
(() => {
  'use strict';
  const {sin, cos, abs, sqrt, PI} = Math;
  const tau = PI * 2, pitch = .19, up = sqrt(1 - pitch * pitch);
  const iron = '#18182a', red = '#b31c29', gold = '#ffbf50', spark = '#fff3b9';
  const brass = ['#874117','#ffd477','#fff3b9','#df8728','#783922'];
  const emerald = ['#0e3c3b','#37a18b','#125149','#07302f','#031f26'];
  const ruby = ['#c3353f','#fe5852','#ac0f1b','#750d21','#400b1c'];
  const body = ['#0d5453','#063236','#217769'];
  const scarlet = ['#b11a28','#77172b','#ff5347'];

  function poly(c, paint, p, ...pts) {
    c.fillStyle = paint; c.beginPath(); c.moveTo(...p);
    for (const pt of pts) c.lineTo(...pt);
    c.closePath(); c.fill();
  }
  function line(c, color, width, a, b) {
    c.strokeStyle = color; c.lineWidth = width;
    c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke();
  }
  function circle(c, x, y, r, color) {
    c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, tau); c.fill();
  }
  function glow(c, [x,y], r, center, edge) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,center); g.addColorStop(1,edge);
    circle(c,x,y,r,g);
  }

  function railway(c, front) {
    const a = front ? 0 : PI;
    function arc(r, dy, color, width) {
      c.beginPath(); c.ellipse(0,dy,r,r*pitch,0,a,a+PI);
      c.strokeStyle = color; c.lineWidth = width; c.stroke();
    }
    arc(1000,3,'#13163140',24);
    c.beginPath();
    for (let i=0; i<52; i++) {
      const t = a+(i+.5)*PI/52, x = cos(t), y = pitch*sin(t);
      c.moveTo(x*928,y*928); c.lineTo(x*1072,y*1072);
    }
    c.strokeStyle = '#583a37'; c.lineWidth = 9; c.stroke();
    for (const r of [951,1049]) {
      arc(r,1,'#291d2c',8);
      arc(r,-2,'#c08847',5);
      arc(r,-4,'#ffde8b',2.5);
    }
    for (let i=0; i<13; i++) {
      const t = a+(i+.5)*PI/13;
      const x = 1050*cos(t), y = 1050*pitch*sin(t)-4;
      circle(c,x,y,12,'#ffbf4736'); circle(c,x,y,5,spark);
    }
  }

  // Local axes point along the track, upwards, and outwards. The last
  // component is the depth towards the viewer, used for culling and caps.
  function carAt(t, id) {
    const x = -sin(t), z = -cos(t), k = 1+.10*z;
    const tangent = [z,-pitch*x,-up*x], vertical = [0,-up,pitch], radial = [x,pitch*z,up*z];
    function p(u,h,d=0) {
      return [1000*x+k*(u*z+d*x), 1000*pitch*z+k*(pitch*(d*z-u*x)-up*h)];
    }
    return {id,x,z,k,p,tangent,vertical,radial};
  }

  function drawCar(c, car, turn) {
    const {x,z,k,p,tangent,vertical,radial,id} = car;
    const side = z<0?-1:1, end = x<0?1:-1;
    // Draw a local plane without flattening its perspective at either bend.
    function plane([a,b], axis, fn, ...args) {
      if (abs(axis[0]) < .015) return;
      c.save(); c.transform(k*axis[0],k*axis[1],0,-up*k,a,b);
      fn(...args); c.restore();
    }
    function block(u,b,w,h,d,colors,detail=null) {
      const l=u-w/2, r=u+w/2, near=side*d/2, far=-near;
      const top=b+h, e=u+end*w/2;
      poly(c, colors[0], p(l,b,near),p(r,b,near),p(r,top,near),p(l,top,near));
      poly(c, colors[1], p(e,b,far),p(e,b,near),p(e,top,near),p(e,top,far));
      poly(c, colors[2], p(l,top,far),p(r,top,far),p(r,top,near),p(l,top,near));
      if (detail) {
        plane(p(u,b,near),tangent,detail,w,h,false);
        plane(p(e,b),radial,detail,d,h,true);
      }
    }
    // A cylinder's end projects to an ellipse whose short axis is
    // proportional to depth. The highlight stays on its upper surface.
    function tube(u,h,d,axis,len,r,colors,cap) {
      const [a,b]=p(u,h,d), [dx,dy,dz]=axis;
      const span=Math.hypot(dx,dy), off=span*len/2, short=abs(dz)*r;
      c.save(); c.transform(k*dx/span,k*dy/span,-k*dy/span,k*dx/span,a,b);
      const s=dx<0?-r:r;
      const shade=c.createLinearGradient(0,-s,0,s);
      colors.forEach((v,i)=>shade.addColorStop(i/(colors.length-1),v));
      c.fillStyle=shade; c.beginPath();
      c.ellipse(-off,0,short,r,0,PI*.5,PI*1.5,!cap && dz<0);
      c.ellipse(off,0,short,r,0,-PI*.5,PI*.5,!cap && dz>0);
      c.closePath(); c.fill();
      if (cap && short>1) {
        c.fillStyle=cap; c.beginPath();
        c.ellipse(dz>0?off:-off,0,short,r,0,0,tau); c.fill();
      }
      c.restore();
    }
    function trim(w,h) {
      c.fillStyle=gold; c.fillRect(-w/2,h-5,w,5); c.fillRect(-w/2,1,w,3);
      for (let j=-1;j<=1;j+=2) c.fillRect(j*(w/2-8)-2,0,4,h);
    }
    function window(w,h,isEnd) {
      trim(w,h);
      const d=w*.34;
      c.fillStyle=iron; c.fillRect(-d,h*.30,2*d,h*.59);
      const light=c.createLinearGradient(0,h*.34,0,h*.85);
      light.addColorStop(0,'#fffbd3'); light.addColorStop(.65,'#ffc14f'); light.addColorStop(1,'#f27b25');
      c.fillStyle=light; c.fillRect(-d+3,h*.33,2*d-6,h*.52);
      c.fillStyle='#692420'; c.fillRect(-3,h*.30,6,h*.59);
      c.fillStyle=gold; c.fillRect(-d-3,h*.29,2*d+6,5);
      if (!isEnd) {
        c.fillStyle=red; c.fillRect(-20,10,40,18);
        circle(c,0,19,6,gold);
      }
    }
    function wheelFace(r,rot) {
      circle(c,0,0,r,iron); circle(c,0,0,r*.88,gold);
      circle(c,0,0,r*.76,'#621126');
      c.rotate(rot); c.beginPath();
      for(let i=0; i<4; i++){
        const dx=cos(i*PI/4)*r*.74, dy=sin(i*PI/4)*r*.74;
        c.moveTo(-dx,-dy); c.lineTo(dx,dy);
      }
      c.strokeStyle='#ff5031'; c.lineWidth=6; c.stroke();
      circle(c,0,0,r*.38,red); circle(c,0,0,r*.22,spark);
    }
    function wheel(u,r,d) {
      tube(u,r,d,radial,14,r,['#453844','#151622','#302536'],iron);
      if (d*side>0) plane(p(u,r,d+7*side),tangent,wheelFace,r,-turn*Math.round(1000/r));
    }
    function wheels(sign) {
      const d=sign*49;
      if(id) {
        wheel(-80,34,d); wheel(80,34,d);
      } else {
        wheel(-109,49,d); wheel(-5,49,d); wheel(88,32,d); wheel(150,26,d);
        if (side===sign) {
          const ang=-turn*Math.round(1000/49), dx=cos(ang)*25, y=49+sin(ang)*25;
          const a=p(-109+dx,y,d+10*side), b=p(-5+dx,y,d+10*side);
          line(c,iron,13,a,b); line(c,'#ffe095',7,a,b);
          circle(c,...a,7,iron); circle(c,...b,7,iron);
        }
      }
    }
    function cab() {
      block(-108,89,117,116,114,body,window);
      block(-109,202,146,10,144,['#912120','#570f1c',gold]);
      block(-109,212,150,7,150,brass);
      block(-109,219,146,13,141,scarlet);
      block(-109,232,126,6,126,['#ffe6b5','#d5dff4','#fff8e6']);
    }
    function lamp() {
      tube(157,138,0,tangent,22,54,brass,'#ffc058');
      tube(167,138,0,tangent,10,47,emerald,iron);
      tube(175,138,0,tangent,8,28,brass,gold);
      if (x<0) plane(p(179,138),radial,()=>circle(c,0,0,22,'#fffce5'));
      const q=p(180,138);
      glow(c,q,94*k,'#ffb625cc','#ff963000');
      circle(c,...q,9*k,'#fffbe4');
    }
    function stack() {
      tube(105,193,0,vertical,17,26,brass,gold);
      tube(105,219,0,vertical,35,20,emerald,iron);
      tube(105,238,0,vertical,8,26,brass,gold);
      tube(105,250,0,vertical,20,32,ruby,red);
      tube(105,262,0,vertical,8,37,brass,iron);
    }
    function boiler() {
      tube(49,137,0,tangent,212,53,emerald,'#0f202a');
      for(const u of [-40,30,76,137]) tube(u,137,0,tangent,8,55,brass);
      tube(0,199,0,vertical,31,26,ruby,red);
      tube(0,214,0,vertical,10,28,brass,gold);
      tube(0,222,0,vertical,8,17,brass,spark);
      stack();
    }

    function present(u,w,h,colors,ribbon) {
      const d=94, b=121;
      block(u,b,w,h,d,colors,(span,v)=>{
        c.fillStyle=colors[1]; c.fillRect(-span/2,v-15,span,4);
        c.fillStyle=ribbon; c.fillRect(-9,0,18,v);
      });
      const top=b+h;
      line(c,ribbon,10,p(u,top,-d/2),p(u,top,d/2));
      line(c,ribbon,8,p(u-w/2,top),p(u+w/2,top));
      const [a,y]=p(u,top);
      const size=k*(.72+.28*abs(z));
      for (const j of [-1,1]) {
        c.beginPath(); c.ellipse(a+j*14*size,y-9*size,16*size,8*size,-j*.55,0,tau);
        c.lineWidth=6*size; c.strokeStyle=ribbon; c.stroke();
      }
      circle(c,a,y-5,7*size,ribbon);
    }
    function cargo() {
      block(0,79,254,42,130,id===1?body:scarlet,trim);
      const packages = id===1
        ? [[-54,106,107,scarlet,gold],[56,98,68,['#ffc35c','#bf762a','#fff0a3'],red]]
        : [[-68,74,59,scarlet,spark],[20,84,90,body,gold],[87,44,55,scarlet,gold]];
      if (x>0) packages.reverse();
      for (const gift of packages) present(...gift);
      c.save(); c.globalAlpha*=Math.min(1,abs(z)*4);
      for (const u of [-90,-45,0,45,90]) {
        const lamp=p(u,100,66*side);
        circle(c,...lamp,13*k,'#ffc5285a'); circle(c,...lamp,5*k,spark);
      }
      c.restore();
    }
    wheels(-side);
    block(0,57,id?261:348,26,112,['#362031',iron,'#4e3745'],trim);
    wheels(side);
    if(id) cargo();
    else {
      block(0,81,351,11,129,scarlet);
      if(x<0) {cab(); boiler(); lamp();}
      else {lamp(); boiler(); cab();}
    }
  }

  function steam(c,t,front) {
    const phase = t*11-Math.floor(t*11);
    for (let i=13; i>=0; i--) {
      const age=(phase+i)/11, f=age*11/14;
      const car=carAt((t-age)*tau/9,0);
      if ((car.z>=0)!==front) continue;
      const [x,y]=car.p(105,274+age*139);
      const r=(21+age*54)*car.k;
      glow(c,[x+19*sin(6*age),y-8*sin(11*age)],r,'rgba(233,242,255,'+(.68*(1-f))+')','#c6dfff00');
    }
  }

  window.drawTrain = (c, sec, rx, front) => {
    if (!(rx>0)) return;
    c.save(); c.scale(rx/1000,rx/1000); c.lineCap='round'; c.lineJoin='round';
    railway(c,front);
    const turn=sec*tau/9;
    const cars=[carAt(turn,0),carAt(turn-.357,1),carAt(turn-.65,2)];
    for (let i=0;i<cars.length;i++) {
      const {p,z,k}=cars[i];
      if ((z>=0)!==front) continue;
      const l=i?132:175;
      line(c,'#15132272',20*k,p(-l,0),p(l,0));
      if(i) line(c,iron,9*k,p(129,68),cars[i-1].p(i===1?-173:-129,68));
      else {
        const [x,y]=p(236,0);
        c.save(); c.translate(x,y); c.scale(1,.26);
        glow(c,[0,0],170*k,'#ffcf65b0','#ff9a1600'); c.restore();
      }
    }
    steam(c,sec,front);
    cars.sort((a,b)=>a.z-b.z);
    for (const car of cars) if ((car.z>=0)===front) drawCar(c,car,turn);
    c.restore();
  };
})();
