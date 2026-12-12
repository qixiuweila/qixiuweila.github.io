'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icon = i => '<svg class="ic" aria-hidden="true"><use href="#'+i+'"/></svg>';
const category = {finance:'金融投资',ai:'人工智能'};
const art = {
  finance:'<svg viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true"><path fill="#985520" d="M6 1h8v2h3v3h2v8h-2v3h-3v2H6v-2H3v-3H1V6h2V3h3z"/><path fill="#ffcc53" d="M6 3h8v2h2v2h1v6h-2v2h-2v2H7v-2H5v-2H3V7h2V5h1z"/><path fill="#ffef9e" d="M7 3h6v2H7zM4 6h2v6H4z"/><path fill="#a95c20" d="M7 7h6v6H7z"/><path fill="#fff6d9" d="M9 9h2v2H9z"/></svg>',
  ai:'<svg viewBox="0 0 22 20" shape-rendering="crispEdges" aria-hidden="true"><path fill="#244941" d="M10 3h2v3h7v3h2v8h-2v2H3v-2H1V9h2V6h7z"/><path fill="#69b6a3" d="M5 8h12v2h2v6h-2v1H5v-1H3v-6h2z"/><path fill="#e1fff8" d="M5 10h12v5H5z"/><path fill="#244941" d="M7 11h2v3H7zm6 0h2v3h-2z"/><path fill="#ea883f" d="M9 1h4v3H9z"/></svg>'
};
const tag = q => '<div class="topic '+q.topic+'">'+art[q.topic]+category[q.topic]+'</div>';
const number = q => String(quotes.indexOf(q)+1).padStart(2,'0');
const byId = id => quotes.find(q=>q.id===id);
const storageKey='qixiuweila-favorites-v1';
let saved = new Set(), persistent=true;
try {saved=new Set(JSON.parse(localStorage.getItem(storageKey)||'[]').filter(byId))} catch {persistent=false}
const now=new Date();
const day = Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
const firstDay=Date.UTC(2026,11,13)/86400000;
const daily=quotes[((day-firstDay)%quotes.length+quotes.length)%quotes.length];
let current=byId(new URLSearchParams(location.search).get('q')) || daily;
let topic='all', onlySaved=false, limit=6, bag=[], sound=false, audioCtx;
let toastTimer, bubbleTimer;
const modal=$('#modal');

function info(message) {
  $('#toast').textContent=message;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('#toast').textContent='',2450);
}
function chime() {
  if(!sound) return;
  try {
    audioCtx ||= new AudioContext();
    if(audioCtx.state==='suspended') audioCtx.resume();
    [659.26,987.77].forEach((hz,i)=>{
      const tone=audioCtx.createOscillator(), gain=audioCtx.createGain();
      const start=audioCtx.currentTime+i*.12;
      tone.type='sine';tone.frequency.value=hz;
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(.055,start+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.72);
      tone.connect(gain).connect(audioCtx.destination);tone.start(start);tone.stop(start+.74);
    });
  } catch {sound=false;info('当前浏览器暂不支持音效')}
}
$('#audio').onclick=()=>{
  sound=!sound;chime();
  const label=sound?'关闭音效':'开启音效';
  $('#audio').setAttribute('aria-pressed',String(sound));
  $('#audio').setAttribute('aria-label',label);
  $('#audio').title=label;
};
function saveButton(button,q) {
  const active=saved.has(q.id);
  button.setAttribute('aria-pressed',String(active));
  button.title=active?'取消收藏':'收藏这条语录';
  button.setAttribute('aria-label',button.title+' · '+q.name);
  button.onclick=()=>toggle(q);
}
function toggle(q) {
  const active=saved.has(q.id);
  if(active) saved.delete(q.id); else saved.add(q.id);
  try {localStorage.setItem(storageKey,JSON.stringify([...saved])); persistent=true} catch {persistent=false}
  saveButton($('#save'),current);
  showLibrary();
  const message=(active?'已取消收藏':'已收入我的收藏')+(persistent?'':'，仅本次访问有效');
  if(modal.open) $('#dialogFeedback').textContent=message;else info(message);
}
function showQuote(q,motion=true) {
  current=q;
  $('#bubble').hidden=true;
  $('#tag').textContent=category[q.topic];
  $('#number').textContent='第 '+number(q)+' 签';
  $('#wisdom').textContent=q.cn;
  $('#wisdom').className=q.cn.length>25?'long':q.cn.length>17?'mid':'';
  $('#english').textContent=q.en;
  $('#name').textContent=q.name;
  $('#roman').textContent=q.author;
  saveButton($('#save'),q);
  if(motion){
    const verse=$('.verse');
    verse.classList.remove('rolled');void verse.offsetWidth;verse.classList.add('rolled');
    chime();
  }
}
function draw() {
  if(!bag.length)bag=quotes.filter(q=>q!==current);
  const q=bag.splice(Math.floor(Math.random()*bag.length),1)[0];
  showQuote(q);
  if(location.protocol!=='file:')history.replaceState(null,'','?q='+q.id+'#today');
  if(scrollY>80) $('#today').scrollIntoView();
}
// Reserve room for the tallest quote, so the dice stay in place across draws.
function sizeVerse(){
  const verse=$('.verse'), probe=verse.cloneNode(true);
  probe.removeAttribute('aria-live');
  probe.setAttribute('aria-hidden','true');
  probe.style.cssText='position:absolute;visibility:hidden;pointer-events:none;min-height:0;width:'+verse.getBoundingClientRect().width+'px';
  probe.classList.remove('rolled');
  verse.after(probe);
  let height=0;
  for(const q of quotes){
    const text=probe.querySelector('h1');
    text.textContent=q.cn;
    text.className=q.cn.length>25?'long':q.cn.length>17?'mid':'';
    probe.querySelector('p').textContent=q.en;
    probe.querySelector('#name').textContent=q.name;
    probe.querySelector('#roman').textContent=q.author;
    height=Math.max(height,probe.offsetHeight);
  }
  probe.remove();
  verse.style.minHeight=height+'px';
}
let resizeTimer;
document.fonts.ready.then(sizeVerse);
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(sizeVerse,120)});
$('#roll').onclick=draw;
$('#master').onclick=()=>{
  const bubble=$('#bubble');
  bubble.textContent=current.note;
  bubble.hidden=!bubble.hidden;
  clearTimeout(bubbleTimer);
  bubbleTimer=setTimeout(()=>bubble.hidden=true,6000);
  if(!bubble.hidden)chime();
};
function showLibrary() {
  $('#count').textContent=saved.size;
  $('#count').hidden=!saved.size;
  $('#heading span').textContent=onlySaved?'我的收藏':'语录阁';
  const search=$('#query').value.trim().toLowerCase();
  const list=quotes.filter(q=>(!onlySaved||saved.has(q.id))&&(topic==='all'||topic===q.topic)&&
    [q.name,q.author,q.cn,q.en,q.title,q.date].join(' ').toLowerCase().includes(search));
  const shelf=$('#collection');
  shelf.replaceChildren();
  $('#more').hidden=list.length<=limit;
  if(!list.length){
    const empty=document.createElement('div'); empty.className='empty';
    const none=onlySaved&&!saved.size;
    empty.innerHTML='<img src="assets/cat.svg" width="54" height="54" alt=""><p>'+
      (none?'收藏夹还空着。点一下爱心，留住喜欢的句子。':'没有找到匹配的语录，换个词试试？')+
      '</p><button>'+(none?'去语录阁逛逛':'清空筛选')+'</button>';
    empty.querySelector('button').onclick=()=>none?go('library'):reset();
    shelf.append(empty);
  }
  list.slice(0,limit).forEach(q=>{
    const card=document.createElement('article'); card.className='card';
    card.innerHTML='<div class="meta">'+tag(q)+'<button class="save">'+icon('heart')+'</button></div>'+
      '<button class="cardText">'+q.cn+'</button><div class="by">'+q.name+'</div>';
    card.querySelector('.cardText').onclick=()=>detail(q);
    saveButton(card.querySelector('.save'),q);shelf.append(card);
  });
}
function reset() {
  $('#query').value='';topic='all';limit=6;
  $$('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===topic)));
  showLibrary();
}
function markNav() {
  const inLibrary=$('#library').getBoundingClientRect().top<=$('header').offsetHeight+48 ||
    (scrollY>25 && scrollY+innerHeight>=document.documentElement.scrollHeight-3);
  const section=inLibrary?(onlySaved?'saved':'library'):'today';
  $$('nav a').forEach(a=>a.hash==='#'+section?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
function go(where,push=true) {
  if(push && location.protocol!=='file:') history.pushState(null,'',location.pathname+'#'+where);
  onlySaved=where==='saved';
  reset();
  if(where==='today'){bag=[];showQuote(daily)}
  $(where==='today'?'#today':'#library').scrollIntoView();
  markNav();
}
$$('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();go(a.hash.slice(1))});
window.addEventListener('popstate',()=>{
  const q=byId(new URLSearchParams(location.search).get('q'));
  go(location.hash.slice(1)||'today',false);if(q)showQuote(q,false);
});
window.addEventListener('scroll',markNav,{passive:true});
$('#query').oninput=()=>{limit=6;showLibrary()};
$$('[data-topic]').forEach(b=>b.onclick=()=>{
  topic=b.dataset.topic;limit=6;
  $$('[data-topic]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  showLibrary();
});
$('#more').onclick=()=>{limit+=6;showLibrary()};
function openModal(content){
  $('#dialogFeedback').textContent='';
  $('#inside').innerHTML=content;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function detail(q){
  openModal(tag(q)+'<h2 id="modalTitle">'+q.cn+'</h2><p class="original" lang="en">'+q.en+'</p>'+
    '<p class="sign">— '+q.name+' · '+q.author+'</p><p class="story">'+q.context+'</p>'+
    '<a class="source" target="_blank" rel="noopener noreferrer" href="'+q.url+'">'+q.title+' · '+q.date+'</a>'+
    '<div class="note"><img src="assets/cat.svg" alt="" width="40" height="40"><div><strong>橘猫批注</strong><p>'+q.note+'</p></div></div>'+
    '<div class="modal-actions"><button id="pin" class="solid">放到山顶</button><button class="save">'+icon('heart')+'<span></span></button>'+
    '<button id="send">'+icon('share')+'分享</button></div>');
  $('#pin').onclick=()=>{
    modal.close();showQuote(q);bag=[];
    if(location.protocol!=='file:')history.pushState(null,'','?q='+q.id+'#today');
    $('#today').scrollIntoView();
  };
  const btn=$('#inside .save');
  const refresh=()=>{btn.setAttribute('aria-pressed',String(saved.has(q.id)));btn.querySelector('span').textContent=saved.has(q.id)?'已收藏':'收藏'};
  refresh();btn.onclick=()=>{toggle(q);refresh()};
  $('#send').onclick=()=>share(q);
}
$('#who').onclick=()=>detail(current);
$('#shareBtn').onclick=()=>share(current);
modal.onclick=e=>{
  const b=modal.getBoundingClientRect();
  if(e.target===modal&&(e.clientY<b.top||e.clientY>b.bottom||e.clientX<b.left||e.clientX>b.right))modal.close();
};
function wrapText(ctx,text,width){
  const lines=[];let line='';
  for(const char of text){
    if(line && ctx.measureText(line+char).width>width && !'。，、；？！'.includes(char)){
      lines.push(line);line='';
    }
    line+=char;
  }
  if(line)lines.push(line);
  return lines;
}
async function poster(canvas,q){
  await Promise.all([$('#art').decode(),document.fonts.ready]);
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fcf2cc';ctx.fillRect(0,0,1200,800);
  ctx.drawImage($('#art'),0,347,1200,453);
  const fade=ctx.createLinearGradient(0,347,0,488);
  fade.addColorStop(0,'#fcf2cc');fade.addColorStop(1,'rgba(252,242,204,0)');
  ctx.fillStyle=fade;ctx.fillRect(0,347,1200,142);
  ctx.fillStyle='#1e513c';ctx.font='bold 32px Shan,serif';
  ctx.fillText('弃修为啦',65,73);
  ctx.font='24px sans-serif';ctx.fillText(category[q.topic]+'  /  第 '+number(q)+' 签',898,73);
  ctx.font='bold 52px Shan,serif';
  const lines=wrapText(ctx,q.cn,1020);
  lines.forEach((s,i)=>ctx.fillText(s,64,181+i*80));
  ctx.font='30px sans-serif';ctx.fillText('— '+q.name+'   '+q.author,66,208+lines.length*80);
  ctx.font='24px Georgia,serif';ctx.fillText('qixiuweila.github.io',66,419);
}
function share(q){
  const url='https://qixiuweila.github.io/?q='+q.id;
  openModal('<h2 id="modalTitle">分享签文</h2><canvas id="poster" width="1200" height="800" aria-label="'+q.cn+'"></canvas>'+
    '<input id="link" aria-label="签文链接" readonly value="'+url+'">'+
    '<div class="modal-actions"><button class="solid" id="copyLink">复制链接</button><button id="downloadBtn" disabled>'+icon('download')+'保存图片</button></div>');
  const canvas=$('#poster'), download=$('#downloadBtn');
  poster(canvas,q).then(()=>{download.disabled=false}).catch(()=>{canvas.hidden=true;download.hidden=true;$('#dialogFeedback').textContent='本地预览无法生成图片，请在网站中打开。'});
  $('#copyLink').onclick=async()=>{
    try {await navigator.clipboard.writeText(url);$('#dialogFeedback').textContent='链接已复制'}
    catch {$('#link').select();$('#dialogFeedback').textContent='链接已选中，请手动复制。'}
  };
  download.onclick=()=>{
    try{
      const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download='弃修为啦-第'+number(q)+'签.png';a.click();
    }catch{$('#dialogFeedback').textContent='请通过网站访问后保存图片。'}
  };
}
showQuote(current,false);
onlySaved=location.hash==='#saved';
showLibrary();
if(onlySaved||location.hash==='#library') requestAnimationFrame(()=>$('#library').scrollIntoView());
markNav();
