'use strict';
// The two studies run entirely on the visitor's device.
const Lab = (() => {
  const tau=Math.PI*2, cos=Math.cos, sin=Math.sin;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const pitches=[146.832,174.614,220,261.626,329.628];
  const notes=['D3','F3','A3','C4','E4'];
  const keys='ASDFG';
  let ctx, bus, timer=0, step=0, gate=0, volume=52;
  const voices=new Set(), active=new Set(), touched=new Map();
  const defaults={size:56,fade:61,phase:20};
  const pattern={...defaults};
  const waves=new Map();
  const meter=document.querySelector('#sound');
  const message=t=>{document.querySelector('#announcer').textContent=t};
  function boot(){
    if(!ctx){
      const Engine=window.AudioContext||window.webkitAudioContext;
      if(!Engine) throw new Error('Audio unavailable');
      ctx=new Engine();
      bus=ctx.createGain(); bus.gain.value=volume/220;
      const compressor=ctx.createDynamicsCompressor();
      compressor.threshold.value=-16;compressor.knee.value=12;compressor.ratio.value=5;
      bus.connect(compressor); compressor.connect(ctx.destination);
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>message('Check the sound permissions for this tab.'));
  }
  function stopVoice(v){
    const t=ctx.currentTime;
    v.env.gain.cancelScheduledValues(t);
    v.env.gain.setTargetAtTime(0,t,.038);
    v.sources.forEach(o=>o.stop(t+.21));
    voices.delete(v);
    if(active.has(v.i)&&v.held)active.delete(v.i);
  }
  function play(i,held=false,auto=false){
    try{boot()}catch{message('This browser does not support Web Audio.');return false}
    const t=ctx.currentTime;
    if(held&&active.has(i)){
      const status=document.querySelector('#note-status');if(status)status.textContent=notes[i]+' off';
      for(const v of voices)if(v.held&&v.i===i)stopVoice(v);
      refresh();return true;
    }
    if(held)active.add(i);
    if(voices.size>=16)stopVoice([...voices].find(v=>!v.held)||voices.values().next().value);
    const env=ctx.createGain(),v={env,sources:[],i,held};
    env.connect(bus);
    env.gain.setValueAtTime(.0001,t);
    env.gain.exponentialRampToValueAtTime(auto?.19:.36,t+(auto?.53:.045));
    if(held)env.gain.setTargetAtTime(.18,t+.1,.44);
    else env.gain.exponentialRampToValueAtTime(.0001,t+(auto?7.2:4.7));
    for(const [ratio,amp] of [[1,1],[1.003,.25],[2,.21],[3.002,.08],[4.01,.028]]){
      const o=ctx.createOscillator(),gain=ctx.createGain();
      o.frequency.value=pitches[i]*ratio;gain.gain.value=amp;
      o.connect(gain);gain.connect(env);v.sources.push(o);
      o.start(t);if(!held)o.stop(t+(auto?7.4:4.9));
    }
    voices.add(v);
    v.sources[0].onended=()=>{voices.delete(v);env.disconnect()};
    const now=performance.now();touched.set(i,now);
    for(const w of waves.values()){w.note=i;w.at=now;w.spin+=.44+i*.085;w.draw(now)}
    const btn=document.querySelector('[data-note="'+i+'"]');
    if(btn){
      btn.classList.add('down');clearTimeout(btn.flash);
      btn.flash=setTimeout(()=>btn.classList.remove('down'),390);
      document.querySelector('#note-status').textContent=notes[i];
    }
    refresh();return true;
  }
  function refresh(){
    document.querySelectorAll('[data-note]').forEach((el,i)=>el.setAttribute('aria-pressed',String(active.has(i))));
    document.querySelectorAll('[data-loop]').forEach(el=>{
      el.setAttribute('aria-pressed',String(!!timer));
      el.querySelector('span').textContent=timer?'Pause':'Listen';
    });
    const text=timer?'Stop sound':'Play ambient loop';
    meter.setAttribute('aria-pressed',String(!!timer));meter.setAttribute('aria-label',text);meter.title=text;
  }
  function stop(){
    clearInterval(timer);timer=0;gate++;
    for(const v of voices)stopVoice(v);
    active.clear();touched.clear();refresh();
    const status=document.querySelector('#note-status');if(status)status.textContent='Ready';
    for(const w of waves.values()){w.at=-9999;w.draw(performance.now())}
  }
  function loop(){
    if(timer){stop();return}
    if(active.size)stop();
    const phrase=[0,2,4,3,1,2,0,4,2,1,3,2];
    let local=++gate;
    step=0;
    const run=()=>{if(local===gate)return play(phrase[step++%phrase.length],false,true)};
    if(run()){timer=setInterval(run,1220);refresh()}
  }
  // Draw each contour from its own polar function. No stored imagery.
  function wave(el){
    const pen=el.getContext('2d');
    if(!pen)return;
    const badge=el.closest('.thumb');
    const w={note:1,at:-9999,spin:0,turn:0,raf:0,visible:false,px:0,py:0};
    let width=0,height=0,scale=0,phase=.38,old=0;
    function resize(){
      width=el.clientWidth;height=el.clientHeight;
      if(!width||!height)return;
      const ratio=Math.min(2,window.devicePixelRatio||1);
      el.width=width*ratio;el.height=height*ratio;scale=Math.min(width,height)*ratio*(badge?.89:.918);
    }
    w.draw=time=>{
      if(!el.width||!scale)return;
      if(time-old>20&&time-old<260&&!reduced.matches)phase+=(time-old)*.00018;
      old=time;
      const a=el.width,b=el.height;
      pen.setTransform(1,0,0,1,0,0);pen.clearRect(0,0,a,b);
      const pulse=reduced.matches?0:Math.max(0,1-(time-w.at)/1800);
      w.turn+=(w.spin-w.turn)*.052;
      const t=phase+(reduced.matches?0:w.turn);
      pen.translate(a/2,b/2);pen.scale(scale,scale);
      pen.lineWidth=(badge?.54:.86)*(a/width)/scale;
      const count=badge?26:52,len=badge?115:224;
      for(let j=0;j<count;j++){
        const s=j/(count-1);
        pen.strokeStyle='rgba(30,48,35,'+(.76+.18*cos(s*5+t))+')';
        pen.beginPath();
        for(let k=0;k<=len;k++){
          const ra=tau*k/len;
          let dist=.156+.208*s+(.041+.041*s)*sin(3*ra+s*3.48+t)+.021*cos(5*ra-s*2.7-t*.9)+.025*sin(2*ra+1.22+w.py);
          dist+=.031*pulse*sin((3+w.note)*ra+s*4+t);
          const x=dist*cos(ra)*1.034+.016*sin(s*5+w.px)+.015*w.px;
          const y=dist*sin(ra)*.956+.019*cos(s*3+t)+.017*w.py;
          if(k)pen.lineTo(x,y);else pen.moveTo(x,y);
        }
        pen.closePath();pen.stroke();
      }
      pen.strokeStyle=pen.fillStyle='#213824';pen.lineWidth=1.15*(a/width)/scale;
      for(let i=0;i<5;i++){
        const on=active.has(i)||time-(touched.get(i)??-5000)<570;
        pen.beginPath();pen.arc((i-2)*.034,0,on?.0125:.0074,0,tau);
        if(on||(!touched.size&&(i===0||i===3)))pen.fill();else pen.stroke();
      }
    };
    const anim=time=>{
      if(!w.visible||reduced.matches||badge||document.hidden){w.raf=0;return}
      if(time-old>=41)w.draw(time);
      w.raf=requestAnimationFrame(anim);
    };
    w.schedule=()=>{if(!w.raf)w.raf=requestAnimationFrame(anim)};
    const ro=new ResizeObserver(()=>{resize();w.draw(performance.now())});
    const io=new IntersectionObserver(entries=>{
      w.visible=entries[0].isIntersecting;if(w.visible){w.schedule();w.draw(performance.now())}
    });
    el.onpointermove=e=>{
      if(reduced.matches||e.pointerType==='touch')return;
      const r=el.getBoundingClientRect();
      w.px=(e.clientX-r.left)/r.width-.5;w.py=(e.clientY-r.top)/r.height-.5;
    };
    el.onpointerleave=()=>{w.px=0;w.py=0};
    resize();w.draw(performance.now());ro.observe(el);io.observe(el);
    w.cleanup=()=>{ro.disconnect();io.disconnect();cancelAnimationFrame(w.raf)};
    waves.set(el,w);
  }
  function dots(){
    let result=[];
    for(let i=-21;i<=21;i++)for(let j=-15;j<=15;j++){
      const x=i*14,y=j*14,q=Math.hypot(x/290,y/205);
      if(q>1)continue;
      const osc=.5+.5*cos(q*19-i*.16+j*.05+pattern.phase*.06283);
      const r=(.74+4.55*osc)*(.42+.0104*pattern.size)*Math.max(.16,1-q**5)**(pattern.fade/49);
      result.push([315+x,224+y,Math.min(6.75,r)]);
    }
    return result;
  }
  function drawGrid(el){
    if(!el.clientWidth)return;
    const p=el.getContext('2d');if(!p)return;
    const d=Math.min(2,window.devicePixelRatio||1);
    el.width=el.clientWidth*d;el.height=el.clientHeight*d;
    const k=Math.min(el.width/675,el.height/500);
    p.translate(el.width/2,el.height/2);p.scale(k,k);p.translate(-315,-224);
    p.fillStyle='#343226';p.beginPath();
    for(let [x,y,r] of dots()){p.moveTo(x+r,y);p.arc(x,y,r,0,tau)}
    p.fill();
  }
  const grids=new Map();
  function redraw(){
    for(let el of grids.keys())drawGrid(el);
    for(let s in pattern){
      const el=document.querySelector('[data-range="'+s+'"]');
      if(!el)continue;
      el.value=pattern[s];el.setAttribute('aria-valuetext',pattern[s]+' percent');
      document.querySelector('#value-'+s).textContent=pattern[s]+'%';
    }
  }
  function save(){
    const body=dots().map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+r.toFixed(3)+'"/>').join('');
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="630" height="448" viewBox="0 0 630 448"><title>Perforation study</title><g fill="#343226">'+body+'</g></svg>';
    const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='perforations-'+Object.values(pattern).join('-')+'.svg';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
  }
  function sync(){
    for(const [el,w] of waves)if(!el.isConnected){w.cleanup();waves.delete(el)}
    for(const [el,ro] of grids)if(!el.isConnected){ro.disconnect();grids.delete(el)}
    document.querySelectorAll('canvas[data-wave]').forEach(el=>{if(!waves.has(el))wave(el)});
    document.querySelectorAll('canvas[data-grid]').forEach(el=>{
      if(grids.has(el))return;
      const ro=new ResizeObserver(()=>drawGrid(el));ro.observe(el);grids.set(el,ro);
    });
    const vol=document.querySelector('#volume');
    if(vol){vol.value=volume;document.querySelector('#vol').textContent=volume+'%'}
    redraw();refresh();
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stop();else for(const w of waves.values())w.schedule();
  });
  reduced.addEventListener('change',()=>{for(const w of waves.values())w.schedule()});
  window.addEventListener('pagehide',stop);
  document.addEventListener('input',e=>{
    if(e.target.id==='volume'){
      volume=+e.target.value;
      if(ctx)bus.gain.setTargetAtTime(volume/220,ctx.currentTime,.016);
      document.querySelector('#vol').textContent=volume+'%';
    }
    if(e.target.hasAttribute('data-range')){
      pattern[e.target.dataset.range]=+e.target.value;redraw();
    }
  });
  function press(i){if(timer)stop();play(i,document.querySelector('#hold')?.getAttribute('aria-pressed')==='true')}
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button');if(!btn)return;
    if(btn.hasAttribute('data-loop')||btn===meter)loop();
    if(btn.hasAttribute('data-note'))press(+btn.dataset.note);
    if(btn.id==='hold'){const prev=btn.getAttribute('aria-pressed')==='true';if(prev)stop();btn.setAttribute('aria-pressed',String(!prev))}
    if(btn.id==='stop')stop();
    if(btn.id==='export')save();
    if(btn.id==='reset'){Object.assign(pattern,defaults);redraw()}
  });
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||e.repeat||document.querySelector('dialog[open]')||!document.querySelector('[data-note]'))return;
    if(e.key.length!==1)return;
    const i=keys.indexOf(e.key.toUpperCase());if(i!==-1){e.preventDefault();press(i)}
  });
  return {sync,stop,notes,keys,defaults,pattern};
})();
