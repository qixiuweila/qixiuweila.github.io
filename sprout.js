'use strict';

// The homepage and the study notes share one pointer effect, independent of the ring canvas.
window.attachSprout = function attachSprout({move,leave,layerChange}={}) {
  const {sin,cos}=Math;
  const modal=document.getElementById('modal');
  const fine=matchMedia('(any-hover: hover) and (any-pointer: fine)');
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
    leave?.();
    light.style.opacity = '0';
    trail.getAnimations?.({subtree:true}).forEach(animation=>animation.cancel());
  }
  function renderPointer(now) {
    moveFrame = 0;
    if(!mouse || document.documentElement.dataset.motion!=='on' || document.hidden) return;
    const {x,y} = mouse;
    move?.(x,y);
    light.style.transform = 'translate3d('+x+'px,'+y+'px,0)';
    light.style.opacity = '1';
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(()=>{
      light.style.opacity = '0';
      leave?.();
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
    return document.documentElement.dataset.motion==='on' && fine.matches && event.pointerType==='mouse';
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
  if(modal) new MutationObserver(()=>{
    // A native dialog occupies its own top layer, above even fixed page elements.
    resetTrail();
    (modal.open?modal:document.body).append(trail);
    layerChange?.();
  }).observe(modal,{attributes:true,attributeFilter:['open']});
  return resetTrail;
};
