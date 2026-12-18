'use strict';
(()=>{
 const $=s=>document.querySelector(s),main=$('main'),dialog=$('#layer'),overlay=$('#transient');
 const arrow='<svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16"><path d="M1 8h13M8.5 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
 const playIcon='<svg aria-hidden="true" width="11" height="11" viewBox="0 0 12 12"><path class="tri" d="M2 1L11 6 2 11Z" fill="currentColor"/><path class="pause" d="M3 1v10m6 0V1" stroke="currentColor" stroke-width="2.5"/></svg>';
 const loop='<button class="pill listen" data-loop aria-pressed="false">'+playIcon+'<span>Listen</span></button>';
 const pictures={
   front:['Front view of the instrument with five green keys, four rotary dials and a small display',1680,1100],
   keys:['Detail of the five keys, shift button and dark rotary dials',1480,1520],
   form:['Three-quarter view of Field Ambience on a pale yellow surface',1350,1280],
   dial:['Close view of the rotary controls',1120,1210],
   shell:['The aluminium frame around the pale body of the instrument',1720,988],
   mesh:['Detail of the speaker grille beside the keys',1130,1100]
 };
 const photo=(id,lazy=true)=>'<img src="assets/'+id+'.webp" width="'+pictures[id][1]+'" height="'+pictures[id][2]+'" alt="'+pictures[id][0]+'" loading="'+(lazy?'lazy':'eager')+'" decoding="async">';
 const artwork=type=>'<span class="art '+type+'"><canvas data-'+type+' role="img" aria-label="'+(type==='grid'?'A circular pattern of perforations':'A set of moving contour lines surrounding five points')+'"></canvas></span>';
 const bar=(side,title)=>'<span class="bar"><span class="code">'+side+'</span><span class="label">'+title+arrow+'</span></span>';
 function tile(id,type,name,image,bottom=''){
   return '<div class="tile"><a href="#'+id+'">'+bar(type,name)+'<span class="frame">'+image+'</span></a>'+bottom+'</div>';
 }
 function intro(left,right){
   return '<h1 class="intro"><span>'+left+'</span> <span>'+right+'</span></h1>';
 }
 function related(id,title){return '<a class="related" href="#'+id+'">'+title+arrow+'</a>'}
 function home(){
  return intro('Objects for listening.','Experiments in sound.')+
  '<section class="pair" aria-label="Featured work">'+
    tile('products','Product 01','Field Ambience',photo('keys',false))+
    tile('notes','Study 01','Five Notes',artwork('wave'),loop)+
  '</section>'+
  '<section class="story" aria-labelledby="process"><h2 class="section-title" id="process">From the studio</h2>'+
    '<div class="log-row"><div class="stamp">12.12.2026</div>'+
       '<button class="log-entry" data-open="journal">'+bar('Journal','A surface for sound')+'<span class="frame">'+photo('mesh')+'</span></button>'+
       '<a class="log-entry" href="#pattern">'+bar('Study 02','Perforations')+'<span class="frame">'+artwork('grid')+'</span></a>'+
    '</div></section>'+
    '<section class="macro"><a href="#products">'+photo('shell')+'<span class="glass">Field Ambience '+arrow+'</span></a></section>';
 }
 function products(){
   const gallery=['front','keys','dial','shell','form','mesh'].map((key,i)=>'<button data-zoom="'+i+'" class="gallery-shot" aria-label="Enlarge view '+(i+1)+'">'+photo(key,i>0)+'<span class="plus">+</span></button>').join('');
   return '<article class="detail"><div class="gallery">'+gallery+'</div>'+
    '<aside class="copy"><div class="kicker">Product 01 <span>In development</span></div><h1>Field Ambience</h1>'+
    '<p>A portable instrument for building layers of sound. Play one of five keys, let the note linger, then add another.</p>'+
    '<div class="mini-links">'+related('notes','Play Five Notes')+related('pattern','Explore the grille')+'</div>'+
    '<details><summary>Controls</summary><p>Five keys play the notes. Four rotary dials sit either side of the display. The smaller buttons control Shift, Hold, Drone, Generate and Clear.</p></details>'+
    '<details><summary>Prototype</summary><p>Rendered from the 6.3 CAD assembly. The dial caps, speaker mesh, interface graphics and finishes are design studies. The hardware is still in development.</p></details>'+
    '<details><summary>Sound</summary><p>The listening study uses a browser synthesizer. Its five notes are D, F, A, C and E. It illustrates the interaction while the instrument is being developed.</p></details>'+
    '<button class="under" data-open="journal">Read the journal '+arrow+'</button></aside></article>';
 }
 function playground(){
   return intro('Playground','Studies in sound and form.')+
    '<section class="pair experiments" aria-label="Interactive studies">'+
      tile('notes','Study 01','Five Notes',artwork('wave'),loop)+
      tile('pattern','Study 02','Perforations',artwork('grid'))+
    '</section><div class="trail">'+related('products','Related product — Field Ambience')+'</div>';
 }
 function notes(){
   const keys=[...Lab.keys].map((k,i)=>'<button data-note="'+i+'" aria-keyshortcuts="'+k+'" aria-pressed="false" aria-label="'+Lab.notes[i]+', key '+k+'">'+k+'</button>').join('');
   return '<article class="detail study"><div class="display">'+artwork('wave')+loop+'</div><aside class="copy">'+
     '<a class="back" href="#playground">← Playground</a><h1>Five Notes</h1>'+
     '<p>Tap a key or use A, S, D, F and G. Switch on Hold to layer notes. Tap a held key again to release it.</p>'+
     '<div class="keys">'+keys+'</div><div class="actions"><button id="hold" class="pill" aria-pressed="false">Hold</button><button id="stop" class="pill">Clear</button><span id="note-status" aria-live="polite">Ready</span></div>'+
     '<div class="settings"><label for="volume">Volume <output id="vol" for="volume"></output></label><input id="volume" min="0" max="100" type="range"></div>'+
     '<p class="meta">A sound study synthesized in your browser.</p><div class="mini-links">'+related('products','Field Ambience')+related('pattern','Next study — Perforations')+'</div></aside></article>';
 }
 function pattern(){
   let settings=[['size','Hole size'],['fade','Edge fade'],['phase','Phase']].map(([key,title])=>'<label for="'+key+'">'+title+' <output for="'+key+'" id="value-'+key+'"></output></label><input id="'+key+'" type="range" min="0" max="100" data-range="'+key+'">').join('');
   return '<article class="detail study"><div class="display">'+artwork('grid')+'</div><aside class="copy">'+
     '<a class="back" href="#playground">← Playground</a><h1>Perforations</h1><p>Change the spacing you see by varying the diameter of each hole. The centres stay in place.</p>'+
     '<div class="settings">'+settings+'</div><div class="actions"><button class="pill" id="reset">Reset</button><button class="pill gold" id="export">Save SVG ↓</button></div>'+
     '<p class="meta">A graphic study for a speaker grille. The drawing is not to scale.</p><div class="mini-links">'+related('products','Field Ambience')+related('notes','Next study — Five Notes')+'</div></aside></article>';
 }
 const journal=()=>'<article class="reader journal"><h2 id="heading">Journal</h2><p class="date">12.12.2026</p><h3>A surface for sound</h3>'+
   '<p>Two long openings sit on either side of the keys. Each one follows the end of a finger, with a round top and a long straight edge.</p>'+photo('mesh',false)+
   '<p>How much of the speaker should be visible? A dark slot frames the entire opening. A field of small holes lets the surface continue across it.</p>'+
   '<p>In the study, the holes stay on the same grid. Their diameters change from the centre out. Move the phase slider and the pattern appears to travel, even though no point changes position.</p>'+
   '<a class="white-link" href="#pattern">Try Perforations '+arrow+'</a>'+photo('shell',false)+
   '<a class="white-link" href="#products">View the instrument '+arrow+'</a></article>';
 const studio=()=>'<article class="reader studio"><h2 id="heading">Studio</h2>'+
   '<h3>Industrial design and sound in Stuttgart, Germany.</h3><p>This is a working collection of objects and experiments. An idea starts with a small interaction, like holding a note or turning a dial. A physical prototype and a browser study let you try the same idea in different ways.</p>'+
   photo('dial',false)+'<a class="white-link" href="#playground">Visit the playground '+arrow+'</a><a class="white-link" href="https://www.instagram.com/persancte/" target="_blank" rel="noopener noreferrer">Instagram ↗</a></article>';
 const menu=()=>'<h2 id="heading" class="sr">Menu</h2><div class="menu-grid">'+[
    ['products','Products',photo('form',false)],['playground','Playground',artwork('wave')],['journal','Journal',photo('mesh',false)],
    ['notes','Five Notes',photo('keys',false)],['pattern','Perforations',artwork('grid')],['studio','Studio',photo('dial',false)]
   ].map(([to,title,img])=>{
    const modal=['journal','studio'].includes(to),tag=modal?'button':'a';
    return '<'+tag+' '+(modal?'data-open="'+to+'"':'href="#'+to+'"')+'><span class="thumb">'+img+'</span>'+title+'</'+tag+'>';
   }).join('')+'</div>';
 const order=['front','keys','dial','shell','form','mesh'];
 let index=0,mode='',closeJob,lastFocus,prevY=0,lastPage='';
 function zoom(){
   return '<div class="zoom"><h2 class="sr" id="heading">Product gallery</h2>'+photo(order[index],false)+'<div class="zoom-control">'+
     '<button class="pill" data-step="-1" aria-label="Previous view">←</button><span aria-live="polite">0'+(index+1)+' / 06</span><button class="pill" data-step="1" aria-label="Next view">→</button></div></div>';
 }
 function open(name){
   clearTimeout(closeJob);mode=name;
   if(!dialog.open){lastFocus=document.activeElement;dialog.showModal();document.documentElement.classList.add('modal')}
   dialog.dataset.mode=name;dialog.classList.remove('closing');
   overlay.innerHTML=({studio,journal,menu,zoom})[name]();
   $('.pane').scrollTop=0;$('.close').focus({preventScroll:true});Lab.sync();
 }
 function close(immediate=false){
   if(!dialog.open)return;
   clearTimeout(closeJob);dialog.classList.add('closing');
   const done=()=>{
     dialog.close();overlay.replaceChildren();mode='';document.documentElement.classList.remove('modal');
     if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});Lab.sync();
   };
   if(immediate||matchMedia('(prefers-reduced-motion: reduce)').matches)done();else closeJob=setTimeout(done,280);
 }
 function slide(d){
   index=(index+d+order.length)%order.length;
   $('.zoom>img').outerHTML=photo(order[index],false);
   $('.zoom-control span').textContent='0'+(index+1)+' / 06';
 }
 const routes={home,products,playground,notes,pattern};
 const titles={home:'Objects and experiments',products:'Field Ambience',playground:'Playground',notes:'Five Notes',pattern:'Perforations'};
 function route(){
   if(location.hash==='#content'){main.focus();return}
   const slug=location.hash.slice(1);
   const id=Object.hasOwn(routes,slug)?slug:'home';
   close(true);
   if(lastPage)Lab.stop();
   document.title=titles[id];
   document.body.dataset.page=id;
   document.querySelectorAll('nav a').forEach(el=>{
     const root=id==='pattern'||id==='notes'?'playground':id;
     if(el.hash==='#'+root)el.setAttribute('aria-current',root===id?'page':'location');else el.removeAttribute('aria-current');
   });
   main.innerHTML=routes[id]();
   if(lastPage)main.focus({preventScroll:true});
   window.scrollTo(0,0);prevY=0;$('#head').classList.remove('away');Lab.sync();lastPage=id;
 }
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 document.addEventListener('click',e=>{
   const target=e.target.closest('button,a');
   if(dialog.open&&(e.target===dialog||e.target.matches('.pane,#transient,.menu-grid,.zoom'))){close();return}
   if(!target)return;
   if(target.dataset.open){open(target.dataset.open);return}
   if(target.hasAttribute('data-close')){close();return}
   if(target.hasAttribute('data-zoom')){index=+target.dataset.zoom;open('zoom');return}
   if(target.hasAttribute('data-step')){slide(+target.dataset.step);return}
   if(target.id==='top'){window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return}
   if(target.tagName==='A'&&target.hash&&target.getAttribute('href').startsWith('#')&&!e.ctrlKey&&!e.metaKey){
     close(true);
     if(location.hash===target.hash){e.preventDefault();window.scrollTo(0,0);main.focus({preventScroll:true})}
   }
 });
 document.addEventListener('keydown',e=>{
   if(mode==='zoom'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();slide(e.key==='ArrowLeft'?-1:1)}
 });
 let touchX=0,touchY=0;
 dialog.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX;touchY=e.changedTouches[0].clientY},{passive:true});
 dialog.addEventListener('touchend',e=>{const x=e.changedTouches[0].clientX-touchX,y=e.changedTouches[0].clientY-touchY;if(mode==='zoom'&&Math.abs(x)>46&&Math.abs(x)>Math.abs(y)*1.5)slide(x>0?-1:1)},{passive:true});
 window.addEventListener('scroll',()=>{
   const y=window.scrollY;
   if(Math.abs(y-prevY)<6)return;
   const head=$('#head');head.classList.toggle('away',y>140&&y>prevY&&!dialog.open&&!head.querySelector(':focus-visible'));
   head.classList.toggle('lift',y>96);prevY=y;
 },{passive:true});
 $('#head').addEventListener('focusin',()=>$('#head').classList.remove('away'));
 if('scrollRestoration'in history)history.scrollRestoration='manual';
 window.addEventListener('hashchange',route);
 const localTime=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',second:'2-digit'});
 function tick(){$('#clock').textContent=localTime.format(new Date())}
 tick();setInterval(tick,1000);route();
})();
