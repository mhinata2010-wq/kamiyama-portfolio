'use strict';
const motion = matchMedia('(prefers-reduced-motion: reduce)');
function navigation(){
 const button=document.querySelector('.menu-toggle'),nav=document.querySelector('#primary-nav');
 if(!button||!nav)return;
 const close=()=>{button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','メニューを開く');nav.removeAttribute('data-open')};
 button.addEventListener('click',()=>{const open=button.getAttribute('aria-expanded')!=='true';button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'メニューを閉じる':'メニューを開く');nav.toggleAttribute('data-open',open)});
 nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&button.getAttribute('aria-expanded')==='true'){close();button.focus()}});
 matchMedia('(min-width: 721px)').addEventListener('change',e=>{if(e.matches)close()});
}
// The static HTML stays usable without JavaScript. Enhancements never hide essential content.
function identity(){
  const canvas=document.querySelector('#identity-canvas'), toggle=document.querySelector('#motion-toggle');
  if(!canvas||!toggle)return;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  let w=1,h=1,dpr=1,raf=0,visible=true,paused=false,start=0,elapsed=0;
  const n=72, pointer={x:.5,y:.5};
  const unit=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)};
  const points=Array.from({length:n},(_,i)=>{
    const col=i%12,row=Math.floor(i/12),x=.13+col*.067, y=.29+row*.074;
    const theta=Math.PI*(1-col/11);
    const radius=.19+row*.033;
    return {sx:.1+.8*unit(i,1),sy:.12+.76*unit(i,2),x,y,ax:.5+Math.cos(theta)*radius,ay:.68-Math.sin(theta)*radius};
  });
  const smooth=x=>x*x*(3-2*x);
  const mix=(a,b,t)=>a+(b-a)*t;
  const phases=[0,1,2,3,0];
  function pointAt(p,phase){
    if(phase===0)return [p.sx,p.sy];
    if(phase===1)return [p.x,p.y];
    if(phase===2)return [p.ax,p.ay];
    return [mix(.5,p.ax,1.23),mix(.54,p.ay,1.3)];
  }
  function render(ms){
    ctx.clearRect(0,0,w,h);
    const reduced=motion.matches;
    const stage=reduced?2:Math.floor(ms/2200)%4;
    const frac=reduced?0:smooth(Math.min(1,(ms%2200)/1550));
    const coords=points.map((p,i)=>{
      const a=pointAt(p,phases[stage]),b=pointAt(p,phases[stage+1]);
      const x=mix(a[0],b[0],frac),y=mix(a[1],b[1],frac);
      return [x*w+(reduced?0:(pointer.x-.5)*9*Math.sin(i)),y*h+(reduced?0:(pointer.y-.5)*9*Math.cos(i))];
    });
    ctx.lineWidth=.75;
    const radius=Math.min(w,h)*.165;
    for(let i=0;i<n;i++){
      for(let j=i+1;j<n;j++){
        const dx=coords[i][0]-coords[j][0],dy=coords[i][1]-coords[j][1],dist=Math.hypot(dx,dy);
        if(dist>radius)continue;
        ctx.strokeStyle='rgba(29,78,216,'+(0.42*(1-dist/radius)).toFixed(3)+')';
        ctx.beginPath();ctx.moveTo(...coords[i]);ctx.lineTo(...coords[j]);ctx.stroke();
      }
      ctx.fillStyle=i%6===0?'#1d4ed8':'#6188c9';
      ctx.beginPath();ctx.arc(coords[i][0],coords[i][1],i%6===0?3:1.7,0,Math.PI*2);ctx.fill();
    }
  }
  function resize(){
    const r=canvas.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);render(elapsed);
  }
  function tick(now){if(paused||!visible||document.hidden||motion.matches){raf=0;return} if(!start)start=now-elapsed;elapsed=now-start;render(elapsed);raf=requestAnimationFrame(tick)}
  function stop(){if(raf)cancelAnimationFrame(raf);raf=0;start=0}
  function update(){if(paused||!visible||document.hidden||motion.matches){stop();render(elapsed)}else if(!raf)raf=requestAnimationFrame(tick);toggle.hidden=motion.matches;toggle.textContent=paused?'モーションを再開':'モーションを停止'}
  const onPointer=e=>{const r=canvas.getBoundingClientRect();pointer.x=(e.clientX-r.left)/Math.max(r.width,1);pointer.y=(e.clientY-r.top)/Math.max(r.height,1)};
  const onLeave=()=>{pointer.x=.5;pointer.y=.5};
  const onToggle=()=>{paused=!paused;update()};
  resize();const ro=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;ro?.observe(canvas);
  if(!ro)addEventListener('resize',resize);
  const io=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;update()}):null;io?.observe(canvas);
  canvas.addEventListener('pointermove',onPointer,{passive:true});canvas.addEventListener('pointerleave',onLeave);
  toggle.addEventListener('click',onToggle);motion.addEventListener('change',update);document.addEventListener('visibilitychange',update);update();
  addEventListener('pagehide',stop);addEventListener('pageshow',update);
}
function works(){
 const controls=document.querySelector('.works-controls'),grid=document.querySelector('.project-grid');
 if(!controls||!grid)return;
 const cards=[...grid.querySelectorAll('[data-project]')],status=document.querySelector('.filter-status'),empty=document.querySelector('#empty');
 let filter='all',view='grid';
 const nav=document.querySelector('.gallery-nav');
 let items=[],current=0;
 function remember(){
   history.replaceState({...history.state,view,filter,current},'',location.pathname+location.search+(view==='gallery'?'#gallery':''));
 }
 function show(step){
   current=(current+step+items.length)%items.length;
   items.forEach((card,i)=>{
     let offset=i-current;
     if(Math.abs(offset)>items.length/2)offset-=Math.sign(offset)*items.length;
     card.dataset.side=Math.abs(offset)>1?'back':String(offset);
     card.inert=offset!==0;
   });
   if(step)remember();
   nav.querySelector('span').textContent=(current+1)+' / '+items.length+'　'+items[current].querySelector('h3').textContent.replace('↗','');
 }
 nav.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>show(i?1:-1));
 document.addEventListener('keydown',e=>{
   if(nav.hidden||e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
   const focused=grid.contains(document.activeElement);
   e.preventDefault();
   show(e.key==='ArrowLeft'?-1:1);
   if(focused)items[current].querySelector('a').focus({preventScroll:true});
 });
 let touch;
 grid.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
 grid.addEventListener('touchend',e=>{
   if(!touch||nav.hidden)return;
   const end=e.changedTouches[0],dx=end.clientX-touch.clientX;
   if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(end.clientY-touch.clientY)*1.5){
     if(e.cancelable)e.preventDefault();
     show(dx<0?1:-1);
   }
   touch=null;
 },{passive:false});
 function rearrange(){
   const wasGallery=grid.classList.contains('gallery');
   const first=new Map(cards.filter(c=>!c.hidden).map(c=>[c,c.getBoundingClientRect()]));
   cards.forEach(c=>{c.hidden=filter!=='all'&&!c.dataset.category.split(' ').includes(filter)});
   grid.classList.toggle('index',view==='index');
   const visible=cards.filter(c=>!c.hidden);
   empty.hidden=visible.length!==0;status.hidden=false;status.textContent=visible.length+'件の制作実績';
   const gallery=view==='gallery';
   grid.classList.toggle('gallery',gallery);
   nav.hidden=!gallery||visible.length<2;
   cards.forEach(card=>{
     card.inert=false;
     delete card.dataset.side;
     if(gallery)card.getAnimations().forEach(a=>a.cancel());
   });
   if(gallery&&visible.length){
     items=visible;
     current=0;
     show(0);
   }
   remember();
   if(gallery||wasGallery)return;
   if(motion.matches||typeof Element.prototype.animate!=='function')return;
   visible.forEach(c=>{c.getAnimations().forEach(a=>a.cancel());const next=c.getBoundingClientRect(),old=first.get(c);if(!old)return;const dx=old.left-next.left,dy=old.top-next.top,sx=old.width/Math.max(next.width,1),sy=old.height/Math.max(next.height,1);if(Math.abs(dx)+Math.abs(dy)+Math.abs(sx-1)+Math.abs(sy-1)>.01)c.animate([{transformOrigin:'top left',transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')'},{transformOrigin:'top left',transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.75,.25,1)'});});
 }
 controls.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;controls.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));rearrange()}));
 controls.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;controls.querySelectorAll('[data-view]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));rearrange()}));
 controls.hidden=false;
 const saved=history.state;
 if(saved?.filter) [...controls.querySelectorAll('[data-filter]')].find(b=>b.dataset.filter===saved.filter)?.click();
 if(location.hash==='#gallery'||saved?.view==='gallery'){
   controls.querySelector('[data-view="gallery"]').click();
   if(saved?.current&&saved.current<items.length)show(saved.current);
 }else if(saved?.view==='index')controls.querySelector('[data-view="index"]').click();
 else rearrange();
}
function process(){
 if(motion.matches||!('IntersectionObserver'in window))return;
 const io=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target)}})},{threshold:.35});
 document.querySelectorAll('[data-process]').forEach(el=>io.observe(el));
 addEventListener('pagehide',()=>io.disconnect());
}
function media(){
 const video=document.querySelector('video'),error=document.querySelector('.media-error'),retry=document.querySelector('[data-retry]');
 if(!video||!error||!retry)return;
 const show=()=>{error.hidden=false};const clear=()=>{error.hidden=true};
 video.addEventListener('error',show);video.addEventListener('loadedmetadata',clear);
 retry.addEventListener('click',()=>{clear();video.load();video.focus()});
 video.addEventListener('keydown',e=>{if(document.activeElement!==video||!Number.isFinite(video.duration)||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();video.currentTime=Math.min(video.duration,Math.max(0,video.currentTime+(e.key==='ArrowRight'?5:-5)))});
 if(video.error)show();
}
navigation();identity();works();process();media();

// First-entry curtain is a fixed, decorative layer only. Text and links are never disabled.
function opening(){
 const html=document.documentElement,screen=document.querySelector('.opening');
 if(!screen||!html.classList.contains('intro-active'))return;
 const clear=()=>html.classList.remove('intro-active');
 const finish=e=>{if(e.target===screen&&e.animationName==='opening-end')clear()};
 screen.addEventListener('animationend',finish);
 // The timeout is a fail-safe for stalled or disabled CSS animation, not a loading gate.
 setTimeout(clear,1600);
 motion.addEventListener('change',()=>{if(motion.matches)clear()});
 addEventListener('pagehide',clear,{once:true});
}
function storytelling(){
 const progress=document.querySelector('.reading-progress');
 let frame=0;
 function update(){
   frame=0;
   const maximum=document.documentElement.scrollHeight-innerHeight;
   if(progress)progress.style.transform='scaleX('+Math.max(0,Math.min(1,maximum>0?scrollY/maximum:0))+')';
 }
 function request(){if(!frame)frame=requestAnimationFrame(update)}
 addEventListener('scroll',request,{passive:true});addEventListener('resize',request);update();
 if(!motion.matches&&'IntersectionObserver'in window){
   const observer=new IntersectionObserver(entries=>{
     for(const e of entries){if(e.isIntersecting){e.target.classList.add('motion-entered');observer.unobserve(e.target)}}
   },{threshold:.12,rootMargin:'0px 0px -30px'});
   document.querySelectorAll('.project-card,.process-list').forEach(n=>observer.observe(n));
   addEventListener('pagehide',()=>observer.disconnect(),{once:true});
 }
 addEventListener('pagehide',()=>{if(frame)cancelAnimationFrame(frame)},{once:true});
}
opening();storytelling();
