'use strict';

// Illumination follows the original 728 × 728 engraving. The bitmap remains untouched
// so static reading, sharing, and the no-script fallback all use the same print.
window.annualRings = (() => {
  const nodes = [
    [159.9,-10.9],[146.2,-13],[172.5,3.3],[189.9,25.2],[178.5,20.2],[165.3,12.4],[169,32.1],
    [174.6,47.9],[161.1,47.8],[153,56.4],[164,68.5],[164.2,97.4],[162,89.5],[150.5,79],
    [137.4,101.5],[120,119.7],[132,113.8],[125.4,98.8],[99.5,114.1],[96.8,129.5],[87.5,120.7],
    [78.9,111.1],[68.1,115],[55.7,124.6],[54.8,116.2],[51.7,107.8],[41.4,115],[35.4,139.4],
    [31.6,124.4],[18.6,123.7],[16.9,135],[-8.9,154.4],[-1.3,142.6],[-5.9,131.2],[-18.6,138.3],
    [-34.1,146.1],[-32.8,135.2],[-26.8,118.5],[-53,131.7],[-58.9,144.3],[-65.3,135.4],[-47.9,123],
    [-88.7,134],[-101.8,119.3],[-93.7,119],[-87.4,103.5],[-102.7,104.8],[-124.8,101.5],[-115.6,91.8],
    [-103.9,88.7],[-132.2,78.6],[-150.3,61.3],[-138.9,62.1],[-127.4,47.2],[-144.6,42.8],[-162.6,35.2],
    [-156.9,30.1],[-145.1,31.4],[-168.6,21.6],[-181.8,15.1],[-172.7,2.2],[-150.9,-10.2],[-163.4,-12.8],
    [-150.7,-37.9],[-145.3,-28],[-133.5,-32.6],[-141.4,-42.6],[-146.8,-67.4],[-139.1,-63.6],[-130.5,-56.6],
    [-136.4,-77.4],[-115.8,-92.5],[-115.9,-86.2],[-120.2,-76.2],[-105.7,-95.5],[-109.8,-115.9],[-102.8,-106.6],
    [-89.7,-102.7],[-95.5,-123.2],[-104.5,-141.2],[-93.1,-145.1],[-86.2,-124.4],[-79.1,-150.7],[-78.9,-175.5],
    [-70.4,-171.1],[-71.5,-148.9],[-57.9,-185.7],[-32.3,-206.5],[-35.6,-201.2],[-31.4,-187.7],[-18.7,-192.9],
    [6.5,-192.9],[1,-184.3],[-3.7,-172],[15.2,-172.4],[30.1,-194],[30.5,-184],[36.1,-169.2],
    [44.7,-182.6],[58.2,-180.2],[60.7,-165.2],[56,-155.2],[74.4,-151.3],[79.8,-159.6],[84.8,-143.2],
    [73.4,-130.9],[99.9,-136.5],[121.1,-141.8],[120.6,-132.9],[113.5,-114.6],[127.1,-116.6],[139.7,-115.5],
    [132.2,-105.6],[123.8,-98.5],[146.3,-93.8],[157.3,-94.6],[153.1,-82.2],[139.3,-81.2],[149.2,-60.1],
    [159.7,-38.3],[149.1,-44.7],[131.7,-33.6],[145.7,-29],[162,-25.2]
  ];
  // Inner and outer radii of each printed wick, measured from r = 270.
  const wicks = [
    [19,30],[25,30],[23,31],[19,26],[20,26],[22,27],[21,25],[20,24],[21,27],[20,27],[22,28],[25,32],[24,34],
    [26,29],[23,33],[29,37],[31,40],[35,42],[33,44],[34,38],[33,40],[34,39],[33,41],[31,36],[31,34],[30,37],
    [34,40],[30,38],[27,34],[23,32],[23,30],[24,29],[19,29],[19,22],[19,23],[15,25],[14,20],[14,19],[10,17],
    [9,14],[10,21],[18,23],[20,25],[20,28],[22,27],[24,30],[25,29],[22,28],[23,26],[22,26],[22,28],[23,32],
    [27,33],[25,31],[24,31],[28,33],[27,31],[26,33],[29,34],[29,37],[33,42],[31,41],[28,37],[26,32],[29,33],
    [29,33],[29,35],[32,37],[34,39],[34,38],[35,39],[33,39],[30,38],[24,32],[25,31],[27,30],[24,30],[21,28],
    [16,26],[15,21],[14,18],[14,20],[12,18],[11,20],[14,20],[16,20],[16,23],[16,22],[13,21],[15,20],[15,23],
    [19,24],[20,25],[19,25],[21,33],[28,32],[28,32],[27,31],[29,34],[30,36],[33,40],[34,40],[31,37],[31,36],
    [28,34],[27,34],[28,31],[27,32],[25,30],[27,35],[28,37],[34,38],[31,38],[31,36],[32,37],[29,37],[26,34],
    [25,30],[24,30],[24,27],[23,29],[21,29],[16,26],[16,20],[17,24],[15,26],[17,24],[17,23],[15,22],[15,21],
    [15,21],[10,19],[10,14],[11,19],[14,23],[21,25],[20,28],[24,28],[23,29],[25,30],[27,36],[31,35],[30,35],
    [31,39],[34,42],[34,40],[33,37],[30,39],[29,35],[28,38],[32,36],[28,37],[28,35],[29,35],[33,38],[29,36],
    [26,35],[26,29],[23,30],[21,29],[27,32],[24,31],[21,29],[21,28],[23,28],[19,28],[20,25],[20,25],[22,25],
    [22,27],[25,29],[16,29],[13,19],[14,19],[13,20],[11,16],[12,17],[13,20],[17,22],[17,28],[21,25],[20,25],
    [21,24],[19,28],[26,35],[29,34],[30,37],[31,37],[30,37],[31,40],[34,39],[30,38],[30,38],[36,45],[37,43],
    [35,43],[32,39],[31,39],[32,36],[30,35],[26,32],[21,31],[21,26],[22,30],[24,30],[19,29],[20,25],[23,25],
    [19,26],[18,27],[23,28],[17,27],[18,26],[22,30],[17,30],[16,22],[14,21],[14,17],[14,20],[16,23],[19,25],
    [20,25],[20,25],[17,27],[20,26],[20,26],[19,25],[22,30],[25,29],[26,34],[29,34],[25,32],[26,32],[30,38],
    [34,38],[36,39],[34,43],[37,43],[39,46],[41,45],[32,45],[30,37],[29,36],[29,34],[29,33],[25,33],[23,29],
    [24,28],[23,27],[22,27],[21,28],[17,24],[19,24],[20,25],[18,27],[17,23],[18,24],[14,21],[14,21],[16,24],
    [16,23],[17,23]
  ];
  const root = document.documentElement;
  const canvas = document.getElementById('rings');
  const master = document.getElementById('master');
  const control = document.getElementById('motion');
  const modal = document.getElementById('modal');
  const ctx = canvas.getContext('2d');
  const fine = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const {PI, cos, sin, floor, min, max} = Math;
  const tau = PI*2, gold = '#ffe19a', mint = '#bcffdb', ivory = '#fffbd4';
  let active = true, visible = false, frame = 0, last = 0, time = 0;
  let topic = 'finance', ripple = -2, pointer = null, touchLight = 0;

  // Small reusable halos avoid animating a blur filter over the entire image.
  function makeHalo(color) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 80;
    const pen = tile.getContext('2d');
    const glow = pen.createRadialGradient(40,40,0,40,40,40);
    glow.addColorStop(0,color+'e0');
    glow.addColorStop(.24,color+'70');
    glow.addColorStop(.55,color+'24');
    glow.addColorStop(1,color+'00');
    pen.fillStyle = glow;
    pen.fillRect(0,0,80,80);
    return tile;
  }
  const amber = makeHalo('#ffca64'), jade = makeHalo('#7bffc5');
  function halo(tile,x,y,r,alpha) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(tile,x-r,y-r,2*r,2*r);
  }
  function dot(x,y,r,color,alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,tau);
    ctx.fill();
  }
  function line(x,y,u,v,width,color,alpha) {
    ctx.globalAlpha = alpha;
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(u,v);
    ctx.stroke();
  }
  function arc(x,y,r,a,b,width,color,alpha) {
    ctx.globalAlpha = alpha;
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(x,y,r,a,b);
    ctx.stroke();
  }
  function star(x,y,r,alpha) {
    halo(amber,x,y,r*7,alpha*.88);
    line(x-r*2.6,y,x+r*2.6,y,1,ivory,alpha*.86);
    line(x,y-r*2.6,x,y+r*2.6,1,ivory,alpha*.86);
    dot(x,y,r,ivory,alpha);
  }

  function market(angle,light) {
    const head = angle/tau*wicks.length;
    for(let i=-14;i<=2;i++) {
      const offset = floor(head)+i;
      const [lo,hi] = wicks[(offset%wicks.length+wicks.length)%wicks.length];
      const a = offset*tau/wicks.length, x = cos(a), y = sin(a);
      const k = light*max(0,1-Math.abs(head-offset)/(i>0?3:15));
      line(x*(270+lo),y*(270+lo),x*(270+hi),y*(270+hi),1.8,ivory,k);
      if(i%2===0) halo(amber,x*(270+(lo+hi)/2),y*(270+(lo+hi)/2),12,k*.56);
    }
    // One fine taper across the scale, leaving all the original ticks legible.
    for(let i=0;i<24;i++) {
      const a = angle-i*.022;
      arc(0,0,317,a-.022,a,1.9-i*.045,gold,light*(1-i/24));
    }
    star(cos(angle)*317,sin(angle)*317,3.6+.42*sin(time*3),light);
  }

  // Interpolate by distance along the network so short links don't stall the light.
  const links = [];
  let length = 0;
  nodes.forEach(([x,y],i)=>{
    const [u,v] = nodes[(i+1)%nodes.length];
    const size = Math.hypot(u-x,v-y);
    links.push({x,y,u,v,start:length,size});
    length += size;
  });
  function network(phase,light) {
    const head = phase%1*length;
    for(const {x,y,u,v,start,size} of links) {
      const d = (head-start+length)%length;
      if(d>110) continue;
      const strength = light*(1-d/110), k = min(1,d/size);
      const px = x+(u-x)*k, py = y+(v-y)*k;
      line(x,y,px,py,1.65,mint,strength);
      dot(x,y,2.9,ivory,strength);
      halo(jade,x,y,13,strength*.76);
      if(d<size) {
        halo(jade,px,py,21,light);
        dot(px,py,3,ivory,light);
      }
    }
  }

  function paint(dt) {
    const finance = topic==='finance';
    ctx.clearRect(-364,-364,728,728);
    ctx.lineCap = 'round';
    const breath = (1+sin(time*1.36))*.5;
    halo(amber,-17,8,59,.12+.18*breath);
    arc(-17,8,35,0,tau,1.3,ivory,.22+.46*breath);

    // Sparse specks drift within the empty areas of the compass, away from the text.
    for(let i=0;i<28;i++) {
      const a = 2.4*i+.006*time, r = 334+(i*37%56);
      const x = cos(a)*r, y = sin(a)*r+sin(i+time*.48)*6;
      if(max(Math.abs(x),Math.abs(y))>358) continue;
      const light = .36+.32*sin(i*1.52+time*(.7+i%3*.25));
      if(i%4===0) halo(amber,x,y,8,light*.63);
      dot(x,y,i%4===0?1.8:1.15,i%3?gold:mint,light);
    }
    market(time*tau/28-1.04,finance?1:.68);
    network(time/24+.38,finance ? .78 : 1);
    network(time/24+.88,finance ? .44 : .87);

    // Pointer light follows the nearest graduated marks without shifting the print.
    touchLight += ((pointer?.over ? 1 : 0)-touchLight)*min(1,dt*8);
    if(pointer && touchLight>.01) {
      const {x,y} = pointer;
      const angle = Math.atan2(y,x);
      arc(0,0,324,angle-.056,angle+.056,1.6,gold,touchLight);
      star(cos(angle)*324,sin(angle)*324,2.65,touchLight);
    }
    const age = time-ripple;
    if(age>=0 && age<1.35) {
      for(const delay of [0,.22]) {
        const t = (age-delay)/1.13;
        if(t<0 || t>1) continue;
        const k = 1-(1-t)**1.6, radius = 35+282*k;
        const strength = (1-t)*(delay ? .44 : .93);
        arc(-17*(1-k),8*(1-k),radius,0,tau,1.45,finance?gold:mint,strength);
        arc(-17*(1-k),8*(1-k),radius-3,0,tau,6,finance?gold:mint,strength*.14);
      }
    }
  }
  function resize() {
    if(!active || !visible || !ctx) return;
    const size = min(1080,Math.round(master.clientWidth*(window.devicePixelRatio||1)));
    if(!size || canvas.width===size && canvas.height===size) return;
    canvas.width = canvas.height = size;
    ctx.setTransform(size/728,0,0,size/728,size/2,size/2);
    paint(0);
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if(now-last<1000/30-1) return;
    const dt = min(.08,(now-last)/1000);
    last = now;
    time += dt;
    paint(dt);
  }
  function updateLoop() {
    const running = active && visible && !document.hidden && !modal.open;
    root.toggleAttribute('data-still',!running);
    if(!running) {
      cancelAnimationFrame(frame);
      frame = 0;
      pointer = null;
      touchLight = 0;
    } else if(ctx && !frame) {
      resize();
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  const cards = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries) {
      if(!isIntersecting || !target.isConnected) continue;
      cards.unobserve(target);
      if(active && !target.matches(':focus-within')) target.classList.add('arrive');
    }
  },{threshold:.05}) : null;
  function finishEffect(event) {
    if(event.animationName==='arrive') event.target.classList.remove('arrive');
    if(event.animationName==='keep') event.target.closest('.save')?.classList.remove('marked');
  }
  document.addEventListener('animationend',finishEffect);
  document.addEventListener('animationcancel',finishEffect);
  function sync() {
    root.dataset.motion = active?'on':'off';
    control.hidden = false;
    control.title = active?'临时暂停动效，刷新页面后恢复':'恢复页面动效';
    control.setAttribute('aria-label',active?'临时暂停动效':'恢复动效');
    control.setAttribute('aria-pressed',String(active));
    canvas.hidden = !active || !ctx;
    if(!active) {
      resetTrail();
      ripple = -2;
      cards?.disconnect();
      document.querySelectorAll('.arrive,.rolled,.turned,.marked').forEach(el=>{
        el.classList.remove('arrive','rolled','turned','marked');
      });
    }
    updateLoop();
  }
  control.onclick = ()=>{
    active = !active;
    sync();
    if(active) ripple = time;
  };
  // Keep the OS cursor sharp and immediate. Only the light and pollen are drawn by JS.
  const trail = document.createElement('div');
  trail.id = 'sprout-trail';
  trail.setAttribute('aria-hidden','true');
  const light = document.createElement('span');
  const pulse = document.createElement('b');
  trail.append(light,pulse);
  const grains = Array.from({length:16},()=>{
    const grain = document.createElement('i');
    trail.append(grain);
    return grain;
  });
  document.body.append(trail);
  let moveFrame = 0, fadeTimer = 0, mouse = null, lastGrain = null, seed = 0;
  function resetTrail() {
    cancelAnimationFrame(moveFrame);
    moveFrame = 0;
    clearTimeout(fadeTimer);
    mouse = lastGrain = null;
    if(pointer) pointer.over = false;
    light.style.opacity = '0';
    trail.getAnimations?.({subtree:true}).forEach(animation=>animation.cancel());
  }
  function renderPointer(now) {
    moveFrame = 0;
    if(!mouse || !active || document.hidden) return;
    const {x,y} = mouse;
    if(visible && !modal.open) {
      const box = master.getBoundingClientRect();
      pointer = {x:x-box.left-box.width/2,y:y-box.top-box.height/2,over:true};
    }
    light.style.transform = 'translate3d('+x+'px,'+y+'px,0)';
    light.style.opacity = '1';
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(()=>{
      light.style.opacity = '0';
      if(pointer) pointer.over = false;
      lastGrain = null;
    },680);

    if(lastGrain && (now-lastGrain.time<28 || Math.hypot(x-lastGrain.x,y-lastGrain.y)<11)) return;
    lastGrain = {x,y,time:now};
    const grain = grains[seed++ % grains.length];
    const dx = 7*sin(seed*2.4), dy = 6*cos(seed*2.4);
    const position = 'translate3d('+(x+dx)+'px,'+(y+dy)+'px,0)';
    grain.animate?.([
      {opacity:.9,transform:position+' translate(0,0) scale(1)'},
      {opacity:0,transform:position+' translate('+dx+'px,-14px) scale(.25)'}
    ],{duration:430,easing:'ease-out'});
  }
  function isMouse(event) {
    return active && fine.matches && event.pointerType==='mouse';
  }
  // Listen in capture phase so buttons, the sticky header and dialogs work alike.
  document.addEventListener('pointermove',event=>{
    if(!isMouse(event)) return;
    mouse = {x:event.clientX,y:event.clientY};
    if(!moveFrame) moveFrame = requestAnimationFrame(renderPointer);
  },{capture:true,passive:true});
  document.addEventListener('pointerdown',event=>{
    if(!isMouse(event) || event.button!==0 || event.target.closest('input,select')) return;
    const position = 'translate3d('+event.clientX+'px,'+event.clientY+'px,0)';
    pulse.getAnimations?.().forEach(animation=>animation.cancel());
    pulse.animate?.([
      {opacity:.85,transform:position+' scale(.18)'},
      {opacity:0,transform:position+' scale(1)'}
    ],{duration:500,easing:'ease-out'});
  },{capture:true,passive:true});
  document.addEventListener('pointerleave',resetTrail);
  window.addEventListener('blur',resetTrail);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) resetTrail() });
  new MutationObserver(()=>{
    // A native dialog occupies its own top layer, above even fixed page elements.
    resetTrail();
    (modal.open?modal:document.body).append(trail);
    updateLoop();
  }).observe(modal,{attributes:true,attributeFilter:['open']});
  if('IntersectionObserver' in window) {
    // Content behind the sticky header is still "intersecting" the viewport.
    const header = document.querySelector('header');
    let observer, inset;
    function watchPrint() {
      if(inset===header.offsetHeight) return;
      inset = header.offsetHeight;
      observer?.disconnect();
      observer = new IntersectionObserver(([entry])=>{
        visible = entry.isIntersecting;
        updateLoop();
      },{rootMargin:'-'+inset+'px 0px 0px'});
      observer.observe(master);
    }
    watchPrint();
    if('ResizeObserver' in window) new ResizeObserver(watchPrint).observe(header);
    else window.addEventListener('resize',watchPrint);
  } else visible = true;
  if('ResizeObserver' in window) new ResizeObserver(resize).observe(master);
  else window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',updateLoop);
  window.addEventListener('pageshow',updateLoop);
  sync();

  function replay(element,name) {
    if(!active || !element) return;
    if(element.classList.contains(name)) {
      element.classList.remove(name);
      void element.offsetWidth;
    }
    element.classList.add(name);
  }
  return {
    quote(kind,animate) {
      topic = kind;
      if(!active || !animate) return;
      ripple = time;
      replay(document.querySelector('.verse'),'rolled');
      replay(document.getElementById('roll'),'turned');
    },
    library(shelf,animate) {
      cards?.disconnect();
      if(!active || !cards || !animate) return;
      Array.from(shelf.querySelectorAll('.card')).forEach((card,i)=>{
        card.style.setProperty('--order',i%3);
        cards.observe(card);
      });
    },
    bookmark(button) { replay(button,'marked') }
  };
})();
