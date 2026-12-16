/* A flying Christmas procession, in a 1000-unit coordinate system. */
(() => {
  'use strict';
  const {sin, cos, PI} = Math;
  const ink = '#3a1926', gold = '#ffbf55', gleam = '#fff2b0', snow = '#fff9e9';
  const cache = new Map();

  function path(c, d, paint, edge, width) {
    if (!cache.has(d)) cache.set(d, new Path2D(d));
    const p = cache.get(d);
    if (paint) { c.fillStyle = paint; c.fill(p); }
    if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(p); }
  }
  function line(c, d, color, width) { path(c, d, null, color, width); }
  function circle(c, x, y, radius, color) {
    c.fillStyle = color;
    c.beginPath(); c.arc(x,y,radius,0,2*PI); c.fill();
  }
  function wash(c, top, bottom, light, dark) {
    const g = c.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, light); g.addColorStop(1, dark);
    return g;
  }
  function halo(c, x, y, r, center, edge) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0, center); g.addColorStop(1, edge);
    c.fillStyle = g; c.fillRect(x-r,y-r,r*2,r*2);
  }
  function glint(c,x,y,phase) {
    const scale = Math.pow((1+cos(phase))/2,8);
    if (scale<.06) return;
    c.save(); c.translate(x,y); c.scale(scale,scale);
    halo(c,0,0,38,'#ffd453cf','#ff9d3100');
    path(c,'M-20 0Q0 -1 0 -26Q1 -1 20 0Q1 1 0 26Q-1 1 -20 0',snow);
    c.restore();
  }
  function parcel(c, x, y, angle, paper, ribbon) {
    c.save(); c.translate(x,y); c.rotate(angle);
    path(c,'M-27 -50H27V0H-27Z',paper,ink,3);
    path(c,'M6 -50H27V0H6Z','#30112d4f');
    path(c,'M-30 -50H30V-37H-30Z',paper,ink,2);
    path(c,'M-6 -50H6V0H-6Z',ribbon);
    line(c,'M-25 -48H24','#fff8c288',3);
    line(c,'M0 -51C-32 -54 -24 -81 0 -51C21 -84 34 -55 0 -51',ribbon,6);
    c.restore();
  }
  function santa(c,t) {
    // Red velvet coat, mitten holding both reins.
    path(c,'M108 34Q114 -42 158 -33Q190 -38 211 -2L246 -11L253 12L213 24L220 43Z',
      wash(c,-35,38,'#fd4932','#8a0e29'),ink,4);
    line(c,'M235 -9L242 11',snow,12);
    path(c,'M245 -8Q255 -23 260 -10C291 -17 275 12 249 7Z','#e33424',ink,3);
    // Foreground shoulder, elbow and a fur cuff rotate about the shoulder.
    c.save(); c.translate(142,0); c.rotate(-.18+.23*sin(7*t));
    path(c,'M-14 9C-37 2 -56 -28 -54 -56L-27 -59Q-20 -29 4 -21C30 -8 12 25 -14 9Z',
      wash(c,-56,11,'#f74330','#ae0d1d'),ink,3);
    line(c,'M-46 -46Q-46 -21 -20 -6','#ff8661',5);
    c.translate(-40,-53); c.rotate(.36*sin(7*t+.7));
    path(c,'M-13 0C-40 -40 -6 -60 5 -26C17 -41 23 -19 12 -8L9 0Z',
      '#f52c28',ink,3);
    line(c,'M-18 -30Q-16 -39 -10 -36','#ffb989',4);
    line(c,'M-15 1L13 -5',snow,16);
    c.restore();
    // Face, fur, beard and hat.
    c.save(); c.translate(175,-50); c.rotate(.035*sin(6*t)-.05);
    path(c,'M-31 -17Q-46 -5 -32 10Q-39 32 -15 33Q-14 49 20 54Q15 49 18 46Q42 47 37 23Q48 12 30 1L25 -26Z',
      wash(c,8,53,snow,'#e7d0ae'),ink,2.6);
    path(c,'M-17 -20L26 -21Q32 -11 28 -5Q45 -3 31 8L6 13L-12 7Z','#ffb785');
    circle(c,5,0,6,'#ff7354');
    circle(c,18,-5,3.7,ink);
    circle(c,19,-6,1.3,snow);
    circle(c,28,3,7,'#fb7658');
    circle(c,7,18,7,'#862637');
    path(c,'M14 7Q6 2 -3 9Q-12 17 -22 13Q-8 33 14 12Q31 24 38 12Q32 15 24 9Z',snow);
    path(c,'M-36 -18C-24 -60 -19 -80 -67 -64C-27 -108 18 -83 30 -24Z',
      wash(c,-80,-25,'#ff4a3c','#ac071b'),ink,3);
    line(c,'M-43 -72Q-10 -83 13 -51','#ffac75',4);
    circle(c,-65,-63+sin(4*t)*2,13,snow);
    line(c,'M-33 -16Q-1 -30 30 -20',snow,17);
    c.restore();
  }
  function sleigh(c,t) {
    // Gift sack and a pair of parcels peeking over the seat.
    path(c,'M21 35C1 -3 12 -44 45 -45L28 -67L51 -61L55 -79L77 -54C126 -39 120 14 98 39Z',
      wash(c,-55,23,'#f84032','#8f112a'),ink,3);
    line(c,'M47 -45L73 -55',gold,6);
    line(c,'M24 -20Q28 -35 44 -35','#ff8e61',5);
    parcel(c,54,27,-.31,'#167976',gold);
    parcel(c,96,20,.17,'#ffab25','#c11623');
    // Brass skids and curled runners.
    const struts = 'M48 106Q77 100 75 75M104 106Q81 99 87 80M210 106Q180 100 181 77M242 103Q217 96 220 69';
    line(c,struts,ink,11); line(c,struts,gold,6);
    const rail = 'M6 102Q18 107 65 107H218C300 107 305 50 277 57C262 61 267 76 277 72';
    line(c,rail,ink,13); line(c,rail,'#e8993f',9); line(c,rail,gleam,4);
    santa(c,t);
    const rim = 'M19 -8C53 -7 78 17 117 18C190 21 203 40 237 21Q252 11 271 18';
    path(c,rim+'Q247 34 245 63Q236 86 194 86H87Q46 84 40 42Q37 12 19 -8Z',
      wash(c,22,82,'#f93324','#820d23'),ink,5);
    line(c,'M46 46Q60 74 91 75H202Q238 74 244 51','#fda32d',6);
    line(c,'M31 -5Q39 16 42 40Q47 83 87 85H192Q243 85 245 61Q249 34 268 19',gold,5);
    line(c,rim,ink,15); line(c,rim,'#e39535',11); line(c,rim,gleam,5);
    line(c,'M50 17C104 33 89 72 71 54Q62 42 76 44M217 39C173 40 181 74 199 59Q211 48 195 49',gold,4);
    c.save(); c.translate(142,50);
    for (let n=0;n<6;n++) {
      line(c,'M0 0V-18M-6 -12L0 -7L6 -12',gleam,3.2);
      c.rotate(PI/3);
    }
    c.restore();
    circle(c,22,-8,10,gold); circle(c,269,17,9,gold);
    circle(c,19,-11,4,snow); circle(c,266,14,4,snow);
    glint(c,269,17,4*t); glint(c,22,-8,4*t+2.5);
    glint(c,142,50,4*t-2);
  }

  // Each leg comprises three rotating bones. Knees fold forward on the
  // hind legs, while forelegs tuck under the chest in mid-stride.
  function leg(c,front,far,phase) {
    const stride = cos(phase), bend = cos(phase+.49);
    const a = front ? .18+.52*stride : .22-.65*stride;
    const b = front ? 1.11+.22*bend : -1.21-.39*bend;
    const d = front ? -.45+1.45*bend : -.58-.93*bend;
    const fur = far ? '#5e3032' : '#a4562e';
    const light = far ? '#ca8547' : '#ffc06a';
    c.save(); c.translate(front ? 30 : -44,front ? 5 : 3);
    c.rotate(-a);
    path(c,'M-12 -5Q-13 -13 0 -13Q13 -13 13 -4L5 24Q0 30 -6 24Z',fur);
    line(c,'M11 0L5 23',light,2.5);
    c.translate(0,23); c.rotate(a-b);
    path(c,'M-6 0Q0 -7 6 0L4 31Q0 37 -4 31Z',fur);
    line(c,'M5 0L3 31',light,2.6);
    c.translate(0,31); c.rotate(b-d);
    path(c,'M-5 0Q0 -6 5 0L4 24H-4Z',fur);
    line(c,'M4 0L3 23',light,2.5);
    path(c,'M-5 21H4L8 31L-4 30Z',ink,light,1.8);
    c.restore();
  }
  function deer(c,phase,leader) {
    const stride = cos(phase);
    leg(c,false,true,phase+1.32); leg(c,true,true,phase+1.15);
    path(c,'M-50 -13Q-67 -36 -81 -28Q-74 -6 -55 -4Z',snow,ink,2.5);
    // Back, chest, and neck.
    const back = 'M-60 9C-67 -17 -50 -25 -31 -21C11 -14 26 -14 49 -51L74 -47';
    path(c,back+'C61 -34 72 -9 45 11C16 33 -16 4 -40 18Q-50 19 -60 9Z',
      wash(c,-23,20,'#bf7141','#75332a'),ink,3.4);
    line(c,back,'#ffcb7d',3.7);
    path(c,'M-37 10Q-6 8 27 12Q5 26 -37 10M70 -54C65 -32 69 -3 44 11L44 5L34 9Q56 -13 61 -51Z','#ffead0');
    leg(c,false,false,phase); leg(c,true,false,phase);
    // Scarlet collar and bell.
    line(c,'M39 -38L66 -19',ink,14);
    line(c,'M39 -38L66 -19','#df1824',10);
    circle(c,44,-35,3,gleam); circle(c,55,-27,3,gleam);
    circle(c,65,-14,7,gold); circle(c,64,-16,3,snow);
    line(c,'M-26 -19Q-25 -2 -29 10','#a31720',8);
    line(c,'M-23 -17Q-22 -3 -26 9',gold,2.4);
    line(c,'M-57 -5Q-7 3 47 -29',ink,6.5);
    line(c,'M-57 -5Q-7 3 47 -29','#fdb149',3);
    circle(c,-27,-5,5,gold); circle(c,-28,-6,2,snow);
    glint(c,65,-14,phase);
    c.save(); c.translate(68,-56); c.rotate(stride*.068);
    const antlers = 'M-4 -10C-12 -38 -50 -25 -58 -51M-38 -33Q-42 -41 -40 -57M-19 -27Q-28 -40 -20 -52M5 -11Q-4 -30 9 -47M2 -26Q19 -30 20 -42';
    line(c,antlers,ink,8); line(c,antlers,'#f5ba69',4.8);
    path(c,'M-5 -7Q-21 -22 -37 -13Q-30 2 -7 1Z','#a75332',gold,2.3);
    path(c,'M-15 5Q-15 -17 -1 -17Q11 -21 20 -9L35 -5Q44 9 25 11L5 11Q-5 17 -15 5Z',
      wash(c,-17,12,'#ce7940','#91412c'),ink,3);
    line(c,'M-11 -10Q1 -25 19 -9L33 -6','#ffdb94',3);
    path(c,'M6 10Q30 9 29 0L36 0Q39 12 26 12H6Z',snow);
    circle(c,9,-5,4.3,ink); circle(c,10,-6,1.8,snow);
    if (leader) {
      halo(c,35,0,32,'#ff4807ed','#ff210000');
      circle(c,35,0,7.8,'#ff3329'); circle(c,37,-2,3.7,gleam);
    } else circle(c,35,0,5.7,ink);
    c.restore();
  }
  function reins(c,x,y,tx,ty,sag) {
    c.beginPath(); c.moveTo(x,y);
    c.quadraticCurveTo((x+tx)/2,(y+ty)/2+sag,tx,ty);
    c.strokeStyle = '#612a1c'; c.lineWidth = 5.6; c.stroke();
    c.strokeStyle = '#ffdc82'; c.lineWidth = 3.2; c.stroke();
  }
  window.drawSleigh = (c,seconds,size) => {
    if (!(size>0)) return;
    c.save();
    c.scale(size/1000,size/1000);
    c.translate(-500,0);
    c.lineJoin = c.lineCap = 'round';
    const sway = sin(4.4*seconds)*4, beat = 6.6*seconds;
    let x = 260, y = sway-1;
    for (let i=0;i<3;i++) {
      const phase = beat-i*1.83;
      const dx = 423+229*i, dy = 17-14*i+sin(phase)*7;
      reins(c,x,y,dx+50,dy-29,56+sin(phase)*8);
      reins(c,x,y,dx+47,dy-30,36+sin(phase-.3)*8);
      c.save(); c.translate(dx,dy); c.rotate(-.07+sin(phase)*.043);
      deer(c,phase,i===2);
      c.restore();
      x = dx+51; y = dy-29;
    }
    c.translate(0,sway);
    sleigh(c,seconds);
    c.restore();
  };
})();
