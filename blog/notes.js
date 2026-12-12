'use strict';

(() => {
  const $ = selector => document.querySelector(selector);
  const root = document.documentElement;
  const resetTrail = window.attachSprout?.();
  const quiet = $('#quiet');
  quiet.hidden = false;
  quiet.onclick = () => {
    const paused = root.dataset.motion==='on';
    root.dataset.motion = paused ? 'off' : 'on';
    quiet.setAttribute('aria-pressed',String(!paused));
    quiet.textContent = paused ? '恢复动效' : '暂停动效';
    if(paused) resetTrail?.();
  };
  const count = $('#count');
  try {
    const saved = JSON.parse(localStorage.getItem('qixiuweila-favorites-v1')||'[]');
    if(Array.isArray(saved) && saved.length) {
      count.textContent = new Set(saved).size;
      count.hidden = false;
    }
  } catch {}
  if(!$('.prose')) return;

  // Keep article anchors useful without JavaScript, and collapse the index on small screens.
  const menu = $('#toggle-index');
  const compact = matchMedia('(max-width:900px)');
  const links = [...document.querySelectorAll('#outline a')];
  const sections = links.map(link=>$(link.hash));
  const header = $('header');
  function fitMenu() {
    menu.hidden = !compact.matches;
    menu.setAttribute('aria-expanded',String(!compact.matches));
  }
  menu.onclick = () => menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'));
  links.forEach(link=>link.addEventListener('click',()=>{
    if(compact.matches) menu.setAttribute('aria-expanded','false');
  }));
  fitMenu();
  compact.addEventListener?.('change',fitMenu);
  let current = -1;
  function markSection() {
    const limit = header.offsetHeight + 75;
    let selected = 0;
    sections.forEach((section,i)=>{ if(section.getBoundingClientRect().top<=limit) selected=i });
    if(scrollY+innerHeight>=root.scrollHeight-4) selected=sections.length-1;
    if(current===selected) return;
    links[current]?.removeAttribute('aria-current');
    links[selected].setAttribute('aria-current','location');
    current = selected;
  }
  markSection();
  window.addEventListener('scroll',markSection,{passive:true});
  window.addEventListener('resize',markSection);
  window.addEventListener('pageshow',markSection);

  document.querySelectorAll('pre').forEach(pre=>{
    pre.tabIndex = 0;
    const bar = document.createElement('div');
    bar.className = 'code-label';
    bar.textContent = pre.querySelector('.language-python') ? 'Python · PyTorch' : '训练伪代码';
    const copy = document.createElement('button');
    copy.textContent = '复制代码';
    copy.setAttribute('aria-live','polite');
    bar.append(copy);
    pre.before(bar);
    let timer;
    copy.onclick = async ()=>{
      try {
        await navigator.clipboard.writeText(pre.textContent);
        copy.textContent = '已复制';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copy.textContent = '已选中，请手动复制';
      }
      clearTimeout(timer);
      timer=setTimeout(()=>copy.textContent='复制代码',2600);
    };
  });

  if($('.rotation')) {
    const m = $('#m'), n = $('#n'), step = $('#translate');
    function update() {
      const qm = m.valueAsNumber, kn = n.valueAsNumber;
      // SVG y points down. Positive mathematical rotations use negative SVG angles.
      const q = qm*30, k = 90+kn*30;
      const delta = ((k-q+540)%360)-180;
      const rad = angle => -angle*Math.PI/180;
      const point = angle => (49*Math.cos(rad(angle)))+' '+(49*Math.sin(rad(angle)));
      $('#m-value').value=qm;
      $('#n-value').value=kn;
      $('#q-arrow').setAttribute('transform','rotate('+(-q)+')');
      $('#k-arrow').setAttribute('transform','rotate('+(-k)+')');
      $('#angle').setAttribute('d',delta===0?'M0 0':'M0 0 L'+point(q)+' A49 49 0 0 '+(delta<0?1:0)+' '+point(k)+' Z');
      $('#relative-pos').textContent=String(kn-qm).replace('-','−');
      $('#delta').textContent=Math.abs(delta)+'°';
      $('#dot').textContent=(Math.round(Math.cos(rad(delta))*1000)/1000).toFixed(3).replace('-','−');
      step.disabled=qm===12||kn===12;
    }
    m.oninput=n.oninput=update;
    step.onclick=()=>{ m.stepUp();n.stepUp();update() };
    $('#reset').onclick=()=>{ m.value=3;n.value=1;update() };
    update();
  }

  if($('.comparison')) {
    const buttons = [...document.querySelectorAll('[data-method]')];
    const labels = [...document.querySelectorAll('.frames span')];
    const states = {
      tf:['干净参考','干净参考','带噪参考','前两块都来自干净的参考视频。第二块的轮子是圆的，模型练习从正确的历史出发，给第三块去噪。'],
      df:['轻度加噪','重度加噪','带噪参考','前两块都从参考视频加噪得到。第二块更难辨认，但这些噪声来自人为设定的过程。各块噪声等级独立抽取，图中仅为一种组合。'],
      sf:['自己生成','自己生成','噪声起步','前两块来自模型自己。第二块的前轮已经变扁，生成第三块时，模型会直接读到这个偏差。']
    };
    buttons.forEach(button=>button.onclick=()=>{
      const mode=button.dataset.method;
      $('.comparison').dataset.mode=mode;
      buttons.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
      states[mode].slice(0,3).forEach((text,i)=>labels[i].textContent=text);
      const prefix = document.createElement('strong');
      prefix.textContent=mode.toUpperCase();
      $('#history-note').replaceChildren(prefix,'　'+states[mode][3]);
    });
  }
})();
