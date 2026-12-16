/* Noël in Snow · hand-scored music box. Audio only starts in set(true). */
(() => {
  'use strict';
  let ctx, master, mix, bed, samples, timer, freeze;
  const chimes = new Set();
  let enabled = false, paused = false, epoch = 0, next = 0, cues = [];

  // Silent Night (Gruber, 1818). Time in eighth notes, pitches in MIDI.
  const unit = .385;
  const opening = [[0,67],[1.5,69],[2,67],[3,64]];
  const answer = [[0,69],[2,69],[3,72],[4.5,71],[5,69]];
  const carol = [
    opening, opening, [[0,74],[2,74],[3,71]], [[0,72],[2,72],[3,67]],
    answer, opening, answer, opening,
    [[0,74],[2,74],[3,77],[4.5,74],[5,71]], [[0,72],[3,76]],
    [[0,72],[1.5,67],[2,64],[3,67],[4,65],[5,62]], [[0,60]], [], []
  ];
  const C = [48,55,52,60], F = [41,48,57,60], G = [43,50,53,59];
  const chords = [C,C,G,C,F,C,F,C,G,C,C,C,F,G];
  const loop = 6 * unit * carol.length;
  const score = [];
  const byTime = (a,b) => a[0] - b[0];
  carol.forEach((notes,i) => {
    const at = (beat,...voice) => score.push([(6*i + beat)*unit,...voice]);
    for (const [beat,pitch] of notes) {
      const accent = beat % 3 === 0 ? .217 : beat % 1 ? .134 : .17;
      at(beat,'box',pitch,accent,.08);
      if (beat === 0 && i % 2) at(.025,'glass',pitch+12,.034,.28);
    }
    const [bass,fifth,third,top] = chords[i];
    const change = i === 10 ? G : chords[i];
    at(0,'harp',bass,.168,-.2);
    at(1.02,'harp',fifth,.085,-.1);
    at(2.03,'harp',third,.088,.26);
    at(3,'harp',change[1],.122,-.15);
    at(4.06,'harp',change[3],.077,.22);
    if (i % 2 === 0) at(5,'harp',change[2],.064,.16);
    if (i > 11) {
      at(0,'glass',top+12,.104,.35);
      at(2,'glass',third+12,.078,.1);
      at(3,'glass',fifth+12,.067,-.15);
    }
  });
  score.sort(byTime);

  // Bake four short samples once. Each partial rings down at its own rate.
  function instrument(key, seconds, attack, partials) {
    const rate = 24000;
    const buffer = ctx.createBuffer(1,Math.ceil(seconds*rate),rate);
    const out = buffer.getChannelData(0);
    const root = 440 * 2 ** ((key-69)/12);
    for (const [multiple,volume,decay,delay=0] of partials) {
      const phase = 2*Math.PI*root*multiple/rate;
      const k = 2*Math.cos(phase), loss = Math.exp(-1/(rate*decay));
      const rise = 1/(rate*attack);
      let prev = -Math.sin(phase), y = 0, amp = volume, env = 0;
      for (let i = Math.round(delay*rate); i < out.length; i++) {
        out[i] += y*amp*env;
        const z = k*y - prev;
        prev = y;
        y = z;
        amp *= loss;
        env = Math.min(1, env + rise);
      }
    }
    for (let i = 0; i < 480; i++) out[out.length-1-i] *= i/480;
    return {key,buffer};
  }
  function build() {
    samples = {
      box: instrument(69,2.1,.006,[
        [1,.56,.36],[1.003,.22,.29],[2,.16,.22],[3.01,.092,.13],
        [5.37,.043,.072],[7.9,.017,.03],[.5,.09,.14]
      ]),
      harp: instrument(52,2.05,.012,[
        [1,.62,.34],[2,.29,.225],[3,.119,.16],[4,.056,.087],[5,.04,.064]
      ]),
      glass: instrument(84,2.6,.004,[
        [1,.46,.43],[1.002,.26,.4],[2.004,.11,.28],[2.76,.072,.17],
        [4.05,.033,.08],[5.09,.019,.06]
      ]),
      jingle: instrument(72,.43,.0015,[
        [3.7,.27,.054],[6.9,.28,.037],[9.33,.12,.031],
        [5.01,.24,.061,.017],[7.8,.21,.039,.017],[11.5,.09,.029,.017],
        [4.4,.23,.058,.056],[6.05,.18,.067,.056],[8.43,.12,.05,.056]
      ])
    };
    mix = ctx.createGain();
    bed = ctx.createGain();
    bed.connect(mix);
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    mix.connect(master);
    // A short stereo room, with 19 ms for the mallet strike to come through.
    const ir = ctx.createBuffer(2,Math.ceil(ctx.sampleRate*1.28),ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = ir.getChannelData(c);
      let tail = 1.9/Math.sqrt(ctx.sampleRate), value = 0;
      const decay = Math.exp(-5/ctx.sampleRate);
      for (let i = Math.floor(.019*ctx.sampleRate); i < data.length; i++) {
        value = value*.69 + (Math.random()*2-1)*tail;
        data[i] = value;
        tail *= decay;
      }
    }
    const room = ctx.createConvolver();
    room.normalize = false;
    room.buffer = ir;
    mix.connect(room);
    room.connect(master);
    epoch = ctx.currentTime + .035;
  }

  function sound(bus,time,name,pitch,volume,pan) {
    const {key,buffer} = samples[name];
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = buffer;
    source.playbackRate.value = 2 ** ((pitch-key)/12);
    gain.gain.value = volume;
    source.connect(gain);
    if (ctx.createStereoPanner) {
      const side = ctx.createStereoPanner();
      side.pan.value = pan;
      gain.connect(side);
      side.connect(bus);
    } else gain.connect(bus);
    if (bus === mix) {
      chimes.add(source);
      source.onended = () => chimes.delete(source);
    }
    source.start(time);
  }

  // Schedule against the audio clock, independent of animation frame rate.
  function tick() {
    const now = ctx.currentTime;
    if (now - epoch >= loop) {
      epoch += Math.floor((now-epoch)/loop) * loop;
      next = 0;
    }
    while (epoch + score[next][0] < now + .24) {
      const [offset,...note] = score[next++];
      if (epoch + offset > now - .075) sound(bed,epoch+offset,...note);
      if (next === score.length) { next = 0; epoch += loop; }
    }
    while (cues.length && cues[0][0] < now + .24) {
      const event = cues.shift();
      if (event[0] > now - .075) sound(mix,...event);
    }
  }
  function tap(n) {
    if (!enabled || paused || !ctx) return;
    if (ctx.state !== 'running') ctx.resume().catch(()=>{});
    const t = ctx.currentTime + .008;
    const add = (s,...note) => cues.push([t+s,...note]);
    if (n < 3) {
      const base = n === 1 ? 72 : 76;
      add(0,'glass',base,.223,-.24);
      add(.115,'glass',base + (n === 1 ? 7 : 8),.159,.27);
      add(.23,'glass',base+12,.074,.05);
    } else {
      cues = [];
      const g = bed.gain;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(.5,t,.15);
      g.setTargetAtTime(1,t+7.8,.55);
      add(0,'box',60,.27,0);
      [67,72,76,79,84,86,88,91,96].forEach((pitch,i) =>
        add(.115*i,'glass',pitch,.145-.007*i,-.5+i*.125));
      const twinkle = [91,88,84,79,86,88,81,84,88,91,93,88,91,86,79,84];
      twinkle.forEach((pitch,i) => {
        const pan = .57*Math.sin(i*.94);
        add(1.16+.375*i,'glass',pitch,i%4 ? .071 : .115,pan);
        add(1.4+.375*i,'glass',pitch,.03,-pan);
      });
      for (let i=0; i<8; i++) {
        add(1.1+i*.771,'jingle',71+(i%3),.049,-.65+i*.18);
        add(1.59+i*.771,'jingle',74-(i%2),.027,-.60+i*.18);
      }
      [60,67,72,76,79,84].forEach((pitch,i) =>
        add(7.57+i*.127,i<3?'box':'glass',pitch,.154-.01*i,-.25+i*.1));
    }
    cues.sort(byTime);
    tick();
  }
  function sync() {
    if (!ctx) return;
    clearTimeout(freeze);
    clearInterval(timer);
    const playing = enabled && !paused;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(playing ? .85 : 0,ctx.currentTime,.012);
    if (playing) {
      ctx.resume().catch(()=>{});
      tick();
      timer = setInterval(tick,75);
    } else {
      freeze = setTimeout(() => ctx.suspend().catch(()=>{}),95);
    }
  }
  function set(on) {
    if (on && !ctx) {
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        ctx = new Audio();
        build();
      } catch {
        if (ctx) ctx.close().catch(()=>{});
        ctx = null;
        return false;
      }
    }
    // Pausing freezes the whole scene. Muting leaves the animation running,
    // so discard one-shot sounds to avoid a late flourish after unmuting.
    if (!on && enabled) {
      cues = [];
      for (const source of chimes) source.stop(ctx.currentTime + .065);
      bed.gain.cancelScheduledValues(ctx.currentTime);
      bed.gain.setTargetAtTime(1,ctx.currentTime,.02);
    }
    enabled = Boolean(on);
    sync();
    return enabled;
  }
  function pause(on) {
    paused = Boolean(on);
    sync();
  }
  window.NoelMusic = {set,pause,tap};
})();
