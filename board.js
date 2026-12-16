(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],course=window.BOARDS;
const mm=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const media=$('#movie'),theatre=$('#theatre'),caption=$('#zoomcaption');
const catalog=$('dialog'),icons={
play:'<path d="M6 3l15 9-15 9z"/>',pause:'<path d="M5 3h5v18H5zM14 3h5v18h-5z"/>',
sound:'<path d="M2 9h4l6-5v16l-6-5H2z"/><path d="M15 8q4 4 0 8M18 5q7 7 0 14" fill="none" stroke="currentColor" stroke-width="2"/>',
muted:'<path d="M2 9h4l6-5v16l-6-5H2z"/><path d="M15 9l6 6m0-6l-6 6" fill="none" stroke="currentColor" stroke-width="2"/>'};
const svg=name=>'<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor">'+icons[name]+'</svg>';
let d,i=-1,sc=-1,frame,busy=false,rate=1,pendingSeek=null,zoom=0;
media.preload='metadata';
const clock=$('#timer'),seek=$('#seek'),play=$('#play'),picture=$('#picture');
function pos(el){if(!el)return;const parent=el.parentElement,r=el.getBoundingClientRect(),b=parent.getBoundingClientRect();
 if(r.top<b.top||r.bottom>b.bottom)parent.scrollTop+=r.top-b.top-7;
 if(r.left<b.left||r.right>b.right)parent.scrollLeft+=r.left-b.left-6}
function show(now=media.currentTime){
 if(!d||!Number.isFinite(now))return;
 let j=0;
 while(j+1<d.scenes.length && d.scenes[j+1].at<=now+.001)j++;
 const s=d.scenes[j];
 if(zoom){
  const t=now-s.at;
  let text=s.sub[0][1];
  for(const [at,line] of s.sub)if(at<=t)text=line;
  if(s.span-s.dur>2&&t>s.dur)text='잠깐, 직접 풀어 보세요.  '+Math.max(0,Math.ceil(s.span-t));
  if(caption.textContent!==text)caption.textContent=text;
 }
 if(sc!==j){
  sc=j;
  all('#chapters button,#spoken button').forEach(b=>b.classList.toggle('on',+b.dataset.n===j));
  all('#jump button').forEach(b=>b.classList.toggle('on',b.dataset.q===s.q));
  pos($('#chapters .on'));if($('#follow').checked)pos($('#spoken .on'))
 }
 if(!busy){seek.value=now;seek.style.setProperty('--p',now/d.duration*100+'%')}
 clock.textContent=mm(media.ended?Math.ceil(d.duration):now)+' / '+mm(Math.ceil(d.duration))
}
function tick(){show();if(!media.paused)frame=requestAnimationFrame(tick)}
function active(){
 play.innerHTML=svg(media.paused?'play':'pause');play.setAttribute('aria-label',media.paused?'재생':'멈추기');
 cancelAnimationFrame(frame);
 if(!media.paused){$('#how').hidden=true;$('#begin').hidden=true;frame=requestAnimationFrame(tick)}
}
media.onplay=active;media.onpause=active;
media.onloadedmetadata=()=>{
 if(pendingSeek!==null){const t=pendingSeek;pendingSeek=null;move(t)}
 media.playbackRate=rate
};
media.onloadeddata=()=>show();media.onseeked=()=>show();media.ontimeupdate=()=>show();
media.onended=()=>{active();show(d.duration-.01)};
function muteIcon(){$('#mute').innerHTML=svg(media.muted?'muted':'sound');$('#mute').setAttribute('aria-label',media.muted?'소리 켜기':'소리 끄기')}
$('#mute').onclick=()=>{media.muted=!media.muted;muteIcon()};muteIcon();
function move(t){const dest=Math.max(0,Math.min(t,d.duration-.05));if(media.readyState===0){pendingSeek=dest;try{media.currentTime=dest}catch{}}else{pendingSeek=null;media.currentTime=dest}show(dest);$('#begin').hidden=true}
function start(t){
 if(t!==undefined)move(t);
 if(media.ended)move(0);media.playbackRate=rate;
 media.play().catch(err=>{if(err.name!=='AbortError')errorMsg()})
}
function errorMsg(){
 $('#how').hidden=false;
 $('#how').textContent='재생이 지연되면 ';
 const link=document.createElement('a');link.href=media.src;link.textContent='영상 직접 열기';link.target='_blank';link.rel='noopener';
 $('#how').append(link,'를 눌러 주세요.')
}
media.onerror=errorMsg;
play.onclick=picture.onclick=()=>media.paused?start():media.pause();
picture.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();picture.click()}};
$('#rew').onclick=()=>move(media.currentTime-10);$('#ff').onclick=()=>move(media.currentTime+10);
seek.oninput=()=>{busy=true;move(+seek.value);seek.style.setProperty('--p',seek.value/d.duration*100+'%')};seek.onchange=()=>{busy=false;show()};
$('#speed').onclick=()=>{const rates=[1,1.15,1.25,1.5,1.75,2,.75,.9];rate=rates[(rates.indexOf(rate)+1)%rates.length];media.playbackRate=rate;$('#speed').textContent=(rate===1?'1.0':rate)+'×'};
function setZoom(n){
 zoom=n;picture.dataset.zoom=n;theatre.dataset.zoom=n;caption.hidden=!n;
 all('.viewrow button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.zoom===n));
 if(d)show(pendingSeek??media.currentTime)
}
all('.viewrow button').forEach(b=>b.onclick=()=>{
 setZoom(+b.dataset.zoom);
 if(theatre.getBoundingClientRect().top<0)theatre.scrollIntoView({block:'start'})
});
$('#expand').onclick=async()=>{
 if(theatre.classList.contains('big'))return theatre.classList.remove('big');
 if(document.fullscreenElement)return document.exitFullscreen();
 if(theatre.requestFullscreen)try{await theatre.requestFullscreen();return}catch{}
 if(!zoom&&media.webkitEnterFullscreen)try{media.webkitEnterFullscreen();return}catch{}
 theatre.classList.add('big')
};
document.addEventListener('keydown',e=>{
 if(catalog.open||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='INPUT')return;
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();play.click()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(media.currentTime+(e.key==='ArrowRight'?5:-5))}
 if(e.key==='Escape')theatre.classList.remove('big')
});
function openLesson(){
 let parts=location.hash.substring(1).split('/'),key=String(+parts[0]).padStart(2,'0');
 i=Math.max(0,course.findIndex(c=>c.k===key));d=course[i];
 const k=d.k;pendingSeek=null;
 document.title=k+'강 판서 · '+d.title;
 if(catalog.open)catalog.close();
 media.pause();cancelAnimationFrame(frame);sc=-1;busy=false;
 $('#number').textContent=k+'강';
 const pages=[...new Set(d.scenes.map(s=>s.page))];
 $('#which').textContent='문제지 '+pages.join('·');
 $('h1').textContent=d.title;
 $('#back').href='index.html#'+k;
 for(const tab of ['solve','quiz','lab'])$('#'+tab).href='index.html#'+k+'/'+tab;
 $('#ref').textContent=d.ref+'번';
 $('#total').textContent=d.scenes.length+'장면　'+mm(Math.ceil(d.duration));
 const rows=d.scenes.map((s,n)=>'<button data-n="'+n+'"><span>'+mm(s.at)+'　·　'+s.q+'</span>'+s.title+'</button>');
 $('#chapters').innerHTML=rows.join('');
 $('#spoken').innerHTML=d.scenes.map((s,n)=>'<button data-n="'+n+'"><strong>'+mm(s.at)+'　'+s.q+' · '+s.title+'</strong>'+s.sub.map(z=>z[1]).join(' ')+'</button>').join('');
 $('#jump').innerHTML='<b>바로 듣기</b>'+d.scenes.map((s,n)=>n&&d.scenes[n-1].q===s.q?'':'<button data-q="'+s.q+'" data-n="'+n+'">'+s.q+'　'+mm(s.at)+'</button>').join('');
 all('[data-n]').forEach(b=>b.onclick=()=>{start(d.scenes[+b.dataset.n].at);if(!document.fullscreenElement&&picture.getBoundingClientRect().top<0)theatre.scrollIntoView({block:'start'})});
 $('nav').innerHTML=course.map(c=>'<a class="'+(c===d?'on':'')+'" href="#'+c.k+'"><span>'+c.k+'</span>'+c.title+'<span>'+mm(Math.ceil(c.duration))+'</span></a>').join('');
 $('#prev').hidden=!i;if(i){$('#prev').href='#'+course[i-1].k;$('#prev').textContent='← '+course[i-1].k+'강'}
 $('#next').href='#'+course[(i+1)%course.length].k;$('#next').textContent=i===course.length-1?'처음으로 ↑':course[i+1].k+'강 이어서 보기 →';
 const revision=k==='17'?'?v=print17':'';
 const movieURL='lectures/'+k+'.mp4'+revision;
 $('#savevid').href=movieURL;$('#savevid').download=d.file;
 $('#how').hidden=true;$('#begin').hidden=false;seek.max=d.duration;
 media.poster='lectures/'+k+'.webp'+revision;
 media.src=movieURL;media.load();media.playbackRate=rate;
 for(let k of ['#chapters','#spoken'])$(k).scrollTo(0,0);
 setZoom(0);active();show(0);
 if(d.scenes[parseInt(parts[1])-1])move(d.scenes[parseInt(parts[1])-1].at);
 window.scrollTo(0,0)
}
$('#catalog').onclick=()=>{media.pause();catalog.showModal();$('nav .on').scrollIntoView({block:'center'})};
$('#close').onclick=()=>catalog.close();$('nav').onclick=()=>catalog.close();
catalog.onclick=e=>{if(e.target===catalog){const r=catalog.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)catalog.close()}};
window.onhashchange=openLesson;
openLesson()
})();
