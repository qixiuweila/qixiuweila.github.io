'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icon = i => '<svg class="ic" aria-hidden="true"><use href="#'+i+'"/></svg>';
const category = {finance:'金融投资',ai:'人工智能'};
const art = {
  finance:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8v3m0 7v3m7-18v3m0 8v4m7-13v4m0 6v4"/><path d="M3 11h4v7H3zm7-5h4v8h-4zm7 3h4v6h-4z"/></svg>',
  ai:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 8 5 3m2 2 5 3M6 16l5-3m2-2 5-3M5 9v6m14-6v6"/><circle cx="5" cy="7" r="2"/><circle cx="19" cy="7" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="5" cy="17" r="2"/><circle cx="19" cy="17" r="2"/></svg>'
};
const escapeText = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const tag = q => '<div class="topic '+q.topic+'">'+art[q.topic]+category[q.topic]+'<span class="kind">'+escapeText(q.form)+'</span></div>';
const index=new Map(quotes.map((q,i)=>[q.id,i]));
const number = q => String(index.get(q.id)+1).padStart(2,'0');
const byId = id => quotes[index.get(id)];
const roman = q => /[\u3400-\u9fff]/.test(q.name.replace(/ 等$/,'')) ? q.author : '';
const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[·.\-’']/g,'');
const searchText=quotes.map(q=>normalize([q.name,q.author,q.coauthors,q.cn,q.en,q.title,q.date,q.form].join(' ')));
const pageSize=12;
let page=1, matches=[];
for(const label of new Set(quotes.map(q=>q.form)))$('#format').add(new Option(label,label));
const storageKey='qixiuweila-favorites-v1';
let saved = new Set(), persistent=true;
try {saved=new Set(JSON.parse(localStorage.getItem(storageKey)||'[]').filter(byId))} catch {persistent=false}
const now=new Date();
const day = Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
const firstDay=Date.UTC(2026,11,13)/86400000;
const daily=quotes[((day-firstDay)%quotes.length+quotes.length)%quotes.length];
let current=byId(new URLSearchParams(location.search).get('q')) || daily;
let topic='all', onlySaved=false, bag=[], sound=false, audioCtx;
let toastTimer;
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
  button.onclick=()=>toggle(q,button);
}
function toggle(q,button) {
  const active=saved.has(q.id);
  if(active) saved.delete(q.id); else saved.add(q.id);
  try {localStorage.setItem(storageKey,JSON.stringify([...saved])); persistent=true} catch {persistent=false}
  const cards=$$('.card .save'), position=cards.indexOf(document.activeElement);
  const card=cards[matches.indexOf(q)-(page-1)*pageSize];
  saveButton($('#save'),current);
  if(onlySaved){
    showLibrary(false);
    if(position!==-1){
      const next=$$('.card .save');
      (next[Math.min(position,next.length-1)] || $('.empty button'))?.focus({preventScroll:true});
    }
  }else{
    updateCount();
    if(card)saveButton(card,q);
  }
  if(!active)window.annualRings?.bookmark(button);
  const message=(active?'已取消收藏':'已收入我的收藏')+(persistent?'':'，仅本次访问有效');
  if(modal.open) $('#dialogFeedback').textContent=message;else info(message);
}
function fillVerse(verse,q){
  verse.querySelector('.label span').textContent=category[q.topic];
  verse.querySelector('.label [lang]').textContent=q.topic==='finance'?'ON INVESTING':'ARTIFICIAL INTELLIGENCE';
  const title=verse.querySelector('h1');
  title.textContent=q.cn;
  title.className=q.cn.length>40?'compact':q.cn.length>32?'extended':q.cn.length>23?'long':q.cn.length>16?'mid':'';
  verse.querySelector('.source-kind')?.remove();
  if(q.form==='论文原句'||q.form==='观点转述'||q.form==='原话转引'){
    const type=document.createElement('span');
    type.className='source-kind';type.textContent=q.form;
    verse.querySelector('.label').append(type);
  }
  verse.querySelector('p').textContent=q.en;
  const name=verse.querySelector('.author span'), en=verse.querySelector('.author [lang]');
  name.textContent=q.name;
  name.classList.toggle('roman-only',!roman(q));
  en.textContent=roman(q);en.hidden=!en.textContent;
}
function showQuote(q,motion=true) {
  current=q;
  showNote(false);
  fillVerse($('.verse'),q);
  saveButton($('#save'),q);
  window.annualRings?.quote(q.topic,motion);
  if(motion)chime();
}
function draw() {
  if(!bag.length)bag=quotes.filter(q=>q!==current);
  if(onlySaved){onlySaved=false;reset()}
  const q=bag.splice(Math.floor(Math.random()*bag.length),1)[0];
  showQuote(q);
  if(location.protocol!=='file:')history.replaceState(null,'','?q='+q.id+'#today');
  if(scrollY>20) $('#today').scrollIntoView();
}
$('#roll').onclick=draw;
function showNote(open){
  $('#bubble').hidden=!open;
  if(current.note){
    $('#master').setAttribute('aria-expanded',String(open));$('#master').removeAttribute('aria-haspopup');
  }else{
    $('#master').removeAttribute('aria-expanded');$('#master').setAttribute('aria-haspopup','dialog');
  }
  $('#who').title=current.note?'查看出处与札记':'查看原句与出处';
  $('#master').title=current.note?'点开年轮，读一则札记':'查看原句与出处';
  $('#master').setAttribute('aria-label',open?'收起札记':$('#master').title);
  if(open)$('#bubble p').textContent=current.note;
}
$('#master').onclick=()=>{
  if(!current.note){detail(current);return}
  const open=$('#bubble').hidden;
  showNote(open);
  if(open)chime();
};
$('#bubble button').onclick=()=>{showNote(false);$('#master').focus({preventScroll:true})};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !modal.open && !$('#bubble').hidden)$('#bubble button').click();
});
document.addEventListener('click',e=>{
  if(!e.target.closest('.artwork'))showNote(false);
});
function updateCount(){
  $('#count').textContent=saved.size;
  $('#count').hidden=!saved.size;
}
function showLibrary(animate=true) {
  updateCount();
  $('#heading span').textContent=onlySaved?'我的收藏':'语录阁';
  $('#heading use').setAttribute('href',onlySaved?'#bookmark':'#book');
  const terms=normalize($('#query').value).trim().split(/\s+/).filter(Boolean);
  const form=$('#format').value;
  matches=quotes.filter((q,i)=>(!onlySaved||saved.has(q.id))&&(topic==='all'||topic===q.topic)&&
    (!form||(form==='no-paper'?q.form!=='论文原句':q.form===form))&&terms.every(term=>searchText[i].includes(term)));
  const shelf=$('#collection');
  shelf.replaceChildren();
  const last=Math.max(1,Math.ceil(matches.length/pageSize));
  page=Math.min(page,last);
  $('#total').textContent='共 '+matches.length+' 条';
  $('#pages').hidden=last===1;
  $('#sample').hidden=!matches.length;
  $('#maxPage').textContent=last;
  $('#page').value=page;$('#page').max=last;
  $('#prev').disabled=page===1;$('#next').disabled=page===last;
  if(!matches.length){
    const empty=document.createElement('div'); empty.className='empty';
    const none=onlySaved&&!saved.size;
    empty.innerHTML=icon(none?'bookmark':'search')+'<p>'+
      (none?'还没有收藏。点一下书签，留住喜欢的句子。':'没有找到匹配的语录，换个词试试？')+
      '</p><button>'+(none?'去语录阁逛逛':'清空筛选')+'</button>';
    empty.querySelector('button').onclick=()=>none?go('library'):reset();
    shelf.append(empty);
  }
  matches.slice((page-1)*pageSize,page*pageSize).forEach(q=>{
    const card=document.createElement('article'); card.className='card';
    card.innerHTML='<div class="meta">'+tag(q)+'<button class="save">'+icon('bookmark')+'</button></div>'+
      '<button class="cardText">'+escapeText(q.cn)+'</button><div class="by">'+escapeText(q.name)+'</div>';
    card.querySelector('.cardText').onclick=()=>detail(q);
    saveButton(card.querySelector('.save'),q);shelf.append(card);
  });
  window.annualRings?.library(shelf,animate);
}
function reset() {
  $('#query').value='';$('#format').value='';topic='all';page=1;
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
$('#query').oninput=()=>{page=1;showLibrary(false)};
$('#format').onchange=()=>{page=1;showLibrary()};
$$('[data-topic]').forEach(b=>b.onclick=()=>{
  topic=b.dataset.topic;page=1;
  $$('[data-topic]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  showLibrary();
});
function turnPage(n){
  page=Math.min(Number($('#page').max),Math.max(1,Math.floor(n)||1));
  showLibrary();
  $('#library').scrollIntoView();
}
$('#prev').onclick=()=>turnPage(page-1);
$('#next').onclick=()=>turnPage(page+1);
$('#page').onchange=e=>turnPage(Number(e.target.value));
$('#page').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
function readAtTop(q){
  showQuote(q);bag=[];
  if(location.protocol!=='file:')history.pushState(null,'','?q='+q.id+'#today');
  $('#today').scrollIntoView();
}
$('#sample').onclick=()=>{
  const choices=matches.length>1?matches.filter(q=>q!==current):matches;
  if(choices.length)readAtTop(choices[Math.floor(Math.random()*choices.length)]);
};
function openModal(content){
  $('#dialogFeedback').textContent='';
  $('#inside').innerHTML=content;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function detail(q){
  const t=escapeText;
  const names=t(q.name)+(roman(q)?' <small lang="en">'+t(q.author)+'</small>':'');
  openModal(tag(q)+'<h2 id="modalTitle">'+t(q.cn)+'</h2><p class="original" lang="en">'+t(q.en)+'</p>'+
    '<p class="sign">— '+names+'</p>'+
    (q.coauthors?'<details class="collaborators"><summary>其他论文作者</summary><p lang="en">'+t(q.coauthors)+'</p></details>':'')+
    (q.context?'<p class="story">'+t(q.context)+'</p>':'')+
    '<p class="citation">'+(q.form==='观点转述'?'观点转述 · 非逐字引文':'中文为译文 · 英文为原文')+' · '+t(q.date)+'</p>'+
    '<a class="source" target="_blank" rel="noopener noreferrer" href="'+t(q.url)+'">'+t(q.title)+'</a>'+
    (q.note?'<div class="note"><strong>读签札记</strong><p>'+t(q.note)+'</p></div>':'')+
    '<div class="modal-actions"><button id="pin" class="solid">在首页读</button><button class="save">'+icon('bookmark')+'<span></span></button>'+
    '<button id="send">'+icon('share')+'分享</button></div>');
  $('#pin').onclick=()=>{modal.close();readAtTop(q)};
  const btn=$('#inside .save');
  const refresh=()=>{btn.setAttribute('aria-pressed',String(saved.has(q.id)));btn.querySelector('span').textContent=saved.has(q.id)?'已收藏':'收藏'};
  refresh();btn.onclick=()=>{toggle(q,btn);refresh()};
  $('#send').onclick=()=>share(q);
}
$('#who').onclick=()=>detail(current);
$('#shareBtn').onclick=()=>share(current);
modal.onclick=e=>{
  const b=modal.getBoundingClientRect();
  if(e.target===modal&&(e.clientY<b.top||e.clientY>b.bottom||e.clientX<b.left||e.clientX>b.right))modal.close();
};
// Balance short verses, keeping punctuation with the previous glyph and English words intact.
function wrapText(ctx,text,width){
  let units=text.match(/(?:[\w’'-]+|\S)[。，、；？！,.!?]*\s*/gu)||[];
  if(/[\u4e00-\u9fff]/.test(text) && typeof Intl.Segmenter==='function'){
    units=[];
    for(const {segment,isWordLike} of new Intl.Segmenter('zh',{granularity:'word'}).segment(text)){
      if(!isWordLike && units.length)units[units.length-1]+=segment;
      else units.push(segment);
    }
  }
  const best=Array(units.length+1);
  best[units.length]={cost:0,lines:[]};
  for(let i=units.length-1;i>=0;i--){
    let line='';
    for(let j=i;j<units.length;j++){
      line+=units[j];
      const s=line.trim(), used=ctx.measureText(s).width/width;
      if(used>1 && j>i)break;
      const pause=/[。，、；？！,.!?]$/u.test(s);
      const cost=1+(1-used)**2+(pause?0:.12)+best[j+1].cost;
      if(!best[i] || cost<best[i].cost)best[i]={cost,lines:[s,...best[j+1].lines]};
    }
  }
  return best[0].lines;
}
async function poster(canvas,q){
  const art=$('#art');
  await Promise.all([art.decode(),document.fonts.ready]);
  const ctx=canvas.getContext('2d');
  const ivory='#f5f3d9', gold='#e4c781', sage='#c0dcca', left=68, width=536;
  const rule=(x,y,w,alpha=1)=>{
    ctx.globalAlpha=alpha;ctx.fillStyle=gold;ctx.fillRect(x,y,w,1);ctx.globalAlpha=1;
  };
  ctx.save();
  ctx.fillStyle='#072f28';ctx.fillRect(0,0,1200,800);
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(art,608,151,548,548);
  ctx.fillStyle=gold;ctx.font='18px Georgia,serif';
  ctx.fillText('A I   ×   F I N A N C E',left,66);
  ctx.textAlign='right';ctx.font='700 20px Shan,serif';
  ctx.fillText(q.form+'   ·   第 '+number(q)+' 签',1132,66);
  ctx.strokeStyle=gold;
  for(let i=0;i<12;i++){
    ctx.beginPath();
    ctx.ellipse(520,59,10,17,i*Math.PI/12,0,Math.PI*2);
    ctx.stroke();
  }
  ctx.beginPath();ctx.arc(520,59,4,0,Math.PI*2);ctx.fill();
  ctx.textAlign='left';ctx.fillStyle=ivory;ctx.font='700 31px Shan,serif';
  ctx.fillText('弃修为啦',551,69);
  rule(left,100,1064,.7);rule(left,104,1064,.34);

  const small=q.en.length>108||q.cn.length>40;
  const enFont='italic '+(small?21:24)+'px Georgia,serif';
  ctx.font=enFont;
  const english=wrapText(ctx,q.en,width);
  const lineLimit=q.cn.length>40?4:q.cn.length>22?3:2;
  let size=lineLimit===4?37:lineLimit===3?44:58, lines;
  do {
    ctx.font='700 '+size+'px Shan,serif';
    lines=wrapText(ctx,q.cn,width);
    if(lines.length<=lineLimit || size<=34)break;
    size-=2;
  } while(true);
  const step=Math.round(size*1.42);
  let y=420-(127+step*lines.length+35*english.length)/2;
  ctx.fillStyle=gold;ctx.font='700 21px Shan,serif';
  ctx.fillText(category[q.topic],left,y);
  rule(left+104,y-8,36);
  ctx.font='16px Georgia,serif';
  ctx.fillText(q.topic==='ai'?'ARTIFICIAL INTELLIGENCE':'ON INVESTING',left+160,y-2);
  y+=26;
  ctx.fillStyle=ivory;ctx.font='700 '+size+'px Shan,serif';
  for(const line of lines)ctx.fillText(line,left,y+=step,width);
  y+=13;
  ctx.fillStyle=sage;ctx.font=enFont;
  for(const line of english)ctx.fillText(line,left,y+=35,width);
  y+=62;
  rule(left,y-8,36);
  ctx.fillStyle=ivory;ctx.font='700 23px Shan,serif';
  const nameWidth=roman(q)?Math.min(246,ctx.measureText(q.name).width):width-52;
  ctx.fillText(q.name,left+52,y,nameWidth);
  if(roman(q)){
    const romanX=left+72+nameWidth;
    ctx.fillStyle=sage;ctx.font='21px Georgia,serif';
    ctx.fillText(q.author,romanX,y,left+width-romanX);
  }

  rule(left,730,1064,.42);
  ctx.fillStyle=gold;ctx.font='20px Georgia,serif';
  ctx.fillText('qixiuweila.github.io',left,770);
  ctx.restore();
}
function share(q){
  const url='https://qixiuweila.github.io/?q='+q.id;
  openModal('<h2 id="modalTitle">分享签文</h2><canvas id="poster" width="1200" height="800" aria-label="'+escapeText(q.cn)+'"></canvas>'+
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
