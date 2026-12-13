const tracks = [
  ['Moonlight','moonlight'],
  ['Growing Up','growing-up'],
  ['Felicity','felicity'],
  ['Childhood','childhood'],
  ['Adrift Among Infinite Stars','adrift-among-infinite-stars'],
];
const element = id => document.getElementById(id);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
function createAudio() {
  let context, current, retiring, expected, transitionId=0;
  let playing=false, level=.48, effectLevel=.44, lastEffect=0;
  function wake() {
    try {
      context ||= new (window.AudioContext || window.webkitAudioContext)();
      if (context.state !== 'running') context.resume().catch(()=>{});
    } catch { context=undefined; }
  }
  function make(index) {
    const media = new Audio();
    media.preload='auto';
    media.loop=true;
    media.src='audio/'+tracks[index][1]+'.mp3';
    let gain;
    try {
      if (context) {
        gain=context.createGain();
        context.createMediaElementSource(media).connect(gain).connect(context.destination);
      }
    } catch { gain=undefined; }
    return {index,media,gain,weight:0};
  }
  function weight(track,value) {
    if (!track) return;
    track.weight=value;
    const volume=value*level*(track.index===1 ? .73 : 1);
    if (track.gain) track.gain.gain.value=volume;
    else track.media.volume=volume;
  }
  function release(track) {
    if (!track) return;
    track.media.pause();
    track.gain?.disconnect();
    track.media.removeAttribute('src');
    track.media.load();
  }
  function paint() {
    if (!current) return;
    element('track').textContent=tracks[current.index][0];
    element('play').textContent=playing?'Ⅱ':'▶';
    element('play').setAttribute('aria-label',playing?'Pausar':'Reproducir');
  }
  function fade(id, from) {
    const begin=performance.now(), outgoing=from?.weight??0, incoming=current.weight;
    function tick(now) {
      if (id!==transitionId || !playing) return;
      const step=Math.min(1,(now-begin)/3000);
      weight(current,incoming+(1-incoming)*step);
      weight(from,outgoing*(1-step));
      if (step<1) requestAnimationFrame(tick);
      else if (retiring===from) {release(retiring); retiring=undefined;}
    }
    requestAnimationFrame(tick);
  }
  function start(from) {
    const id=++transitionId;
    const active=current;
    element('audio-status').textContent='';
    playing=true;
    paint();
    active.media.play().then(()=>{
      if (id!==transitionId) return;
      fade(id,from);
    }).catch(()=>{
      if(id!==transitionId) return;
      playing=false;
      release(retiring);
      retiring=undefined;
      element('audio-status').textContent='Pulsa Reproducir para activar la música.';
      paint();
    });
  }
  function choose(index, user=false) {
    if (current?.index===index) return;
    const old=current;
    ++transitionId;
    release(retiring);
    retiring=playing?old:undefined;
    if (!playing) release(old);
    current=make(index);
    weight(current,0);
    paint();
    if (playing || user) start(retiring);
  }
  function toggle() {
    if (!current) return;
    if (playing) {
      ++transitionId;
      current.media.pause();
      release(retiring);
      retiring=undefined;
      playing=false;
      paint();
    } else {
      wake();
      start();
    }
  }
  function chapter(index, initial=false) {
    if (index===expected && !initial) return;
    expected=index;
    if(initial) wake();
    choose(index,initial);
  }
  function sound(kind) {
    if (!effectLevel || document.hidden) return;
    const now=performance.now();
    if (now-lastEffect<48) return;
    lastEffect=now;
    wake();
    if (!context || context.state==='closed') return;
    const at=context.currentTime;
    const patterns={
      cat:[[430,280,.26,.10,'sine'],[592,335,.20,.05,'triangle',.07]],
      step:[[98,47,.12,.07,'sine']],
      star:[[659,741,.48,.10,'sine'],[988,1047,.55,.065,'sine',.08],[1318,1175,.6,.035,'sine',.15]],
      purr:[[46,42,.85,.16,'triangle'],[52,46,.76,.065,'sine',.08]],
      paper:[[370,105,.14,.058,'triangle'],[232,95,.14,.041,'sine',.052]],
      heart:[[88,53,.27,.12,'sine'],[76,47,.26,.095,'sine',.25]],
    };
    for (const [from,to,duration,volume,type,delay=0] of patterns[kind]||[]) {
      const startAt=at+delay, wave=context.createOscillator(), gain=context.createGain();
      wave.type=type;
      wave.frequency.setValueAtTime(from,startAt);
      wave.frequency.exponentialRampToValueAtTime(to,startAt+duration);
      gain.gain.setValueAtTime(.0001,startAt);
      gain.gain.linearRampToValueAtTime(volume*effectLevel,startAt+.025);
      gain.gain.exponentialRampToValueAtTime(.0001,startAt+duration);
      wave.connect(gain).connect(context.destination);
      wave.start(startAt);
      wave.stop(startAt+duration+.01);
    }
  }
  const togglePanel=force=>{
    const panel=element('sound-panel');
    panel.hidden=typeof force==='boolean'?!force:!panel.hidden;
    element('sound-toggle').setAttribute('aria-expanded',String(!panel.hidden));
    element('sound-toggle').setAttribute('aria-label',panel.hidden?'Expandir reproductor':'Minimizar reproductor');
  };
  element('sound-toggle').onclick=()=>togglePanel();
  element('play').onclick=toggle;
  element('previous-track').onclick=()=>choose((current.index+tracks.length-1)%tracks.length);
  element('next-track').onclick=()=>choose((current.index+1)%tracks.length);
  element('volume').oninput=event=>{
    level=Number(event.target.value);
    weight(current,current?.weight??0);
    weight(retiring,retiring?.weight??0);
  };
  element('effects').oninput=event=>{effectLevel=Number(event.target.value);};
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden && playing) wake();
  });
  return {chapter,sound,show:()=>{element('sound').hidden=false;}, credits:tracks};
}
function createSky(canvas) {
  const context=canvas.getContext('2d');
  let w=0,h=0,dpr=1,frame=0,scene='neutral',count=0,burst,active=true;
  const rng=(() => {
    let s=9176;
    return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
  })();
  const dots=Array.from({length:63},()=>[rng(),rng(),rng(),rng()]);
  const petals=Array.from({length:25},()=>[rng(),rng(),rng(),rng()]);
  const nights=new Set(['neutral','gallery','distance','tribute','aurora','gift']);
  function draw(now) {
    context.clearRect(0,0,w,h);
    const moving=!motion.matches && !document.hidden && active;
    const t=moving?now/1000:0;
    if (nights.has(scene)) {
      const max=scene==='gallery'?Math.min(63,15+count*6):47;
      for(const [x,y,size,phase] of dots.slice(0,max)) {
        const opacity=.21+(.5+Math.sin(t*1.35+phase*7)*.5)*.54;
        context.fillStyle='rgba(255,228,166,'+opacity+')';
        context.beginPath();
        context.arc(x*w,y*h*.86,size*1.65+.3,0,Math.PI*2);
        context.fill();
      }
      if (scene!=='gallery' || count>=5) {
        const position=(t%14)/1.15;
        if (position>0 && position<1) {
          const x=w*(.17+.68*position), y=h*(.12+.25*position);
          const trail=context.createLinearGradient(x-90,y-27,x,y);
          trail.addColorStop(0,'#fff1b600');
          trail.addColorStop(1,'#fff1b6');
          context.strokeStyle=trail;
          context.lineWidth=1.65;
          context.beginPath();
          context.moveTo(x-90,y-27); context.lineTo(x,y); context.stroke();
        }
      }
    }
    if (scene==='october' || scene==='book' || scene==='gift') {
      for(const [x,y,size,phase] of petals.slice(0,scene==='gift'?23:13)) {
        const py=((y+t*(.023+size*.018))%1)*h;
        const px=x*w+Math.sin(t+phase*11)*28;
        context.save();context.translate(px,py);context.rotate(phase*8+t*.32);
        context.fillStyle=scene==='october'?'#f7b99288':'#f8cbed86';
        context.beginPath();context.ellipse(0,0,2+size*4,1.5+size*1.7,0,0,Math.PI*2);context.fill();context.restore();
      }
    }
    if (burst) {
      const age=moving?(now-burst.at)/920:1;
      if (age>=1) burst=undefined;
      else {
        for (let i=0;i<17;i++) {
          const angle=i*Math.PI*2/17, power=35+(i*17)%78;
          const x=burst.x+Math.cos(angle)*power*age, y=burst.y+Math.sin(angle)*power*age;
          context.fillStyle='rgba(255,215,151,'+(1-age)+')';
          context.fillRect(x,y,2.5,2.5);
        }
      }
    }
    if(moving) frame=requestAnimationFrame(draw);
    else frame=0;
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if(!document.hidden) draw(performance.now());
  }
  function resize() {
    w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    context.setTransform(dpr,0,0,dpr,0,0);
    refresh();
  }
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',refresh);
  motion.addEventListener('change',refresh);
  resize();
  return {
    scene(value){scene=value;refresh();},
    count(value){count=value;refresh();},
    active(value){active=value;refresh();},
    burst(x,y){if(!motion.matches){burst={x,y,at:performance.now()};}},
  };
}
export {createAudio, createSky};

