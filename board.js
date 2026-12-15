(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],course=window.BOARDS;
const local=location.protocol==='file:',mm=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const video=$('#movie'),canvas=$('#ink'),media=local?video:new Audio(),theatre=$('#theatre');
const draw=local?null:InkBoard(canvas,(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c});
const catalog=$('dialog'),images={},files={},icons={
play:'<path d="M6 3l15 9-15 9z"/>',pause:'<path d="M5 3h5v18H5zM14 3h5v18h-5z"/>',
sound:'<path d="M2 9h4l6-5v16l-6-5H2z"/><path d="M15 8q4 4 0 8M18 5q7 7 0 14" fill="none" stroke="currentColor" stroke-width="2"/>',
muted:'<path d="M2 9h4l6-5v16l-6-5H2z"/><path d="M15 9l6 6m0-6l-6 6" fill="none" stroke="currentColor" stroke-width="2"/>'};
const svg=name=>'<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor">'+icons[name]+'</svg>';
let d,i=-1,sc=-1,frame,busy=false,rate=1,token=0;
media.preload='auto';
const clock=$('#timer'),seek=$('#seek'),play=$('#play'),picture=$('#picture');
function pos(el){const parent=el.parentElement,r=el.getBoundingClientRect(),b=parent.getBoundingClientRect();
 if(r.top<b.top||r.bottom>b.bottom)parent.scrollTop+=r.top-b.top-7;
 if(r.left<b.left||r.right>b.right)parent.scrollLeft+=r.left-b.left-6}
function show(now=media.currentTime){
 if(!d||!Number.isFinite(now))return;
 const j=Math.max(0,d.scenes.findLastIndex(x=>x.at<=now+.001)),s=d.scenes[j];
 if(!local)draw(d,j,now,images[s.page]);
 if(sc!==j){
  sc=j;
  all('#chapters button,#spoken button').forEach(b=>b.classList.toggle('on',+b.dataset.n===j));
  all('#jump button').forEach(b=>b.classList.toggle('on',b.dataset.q===s.q));
  pos($('#chapters .on'));if($('#follow').checked)pos($('#spoken .on'))
 }
 if(!busy){seek.value=now;seek.style.setProperty('--p',now/d.duration*100+'%')}
 clock.textContent=mm(now)+' / '+mm(Math.ceil(d.duration))
}
function tick(){show();if(!media.paused)frame=requestAnimationFrame(tick)}
function active(){
 play.innerHTML=svg(media.paused?'play':'pause');play.setAttribute('aria-label',media.paused?'재생':'멈추기');
 cancelAnimationFrame(frame);
 if(!media.paused){$('#begin').hidden=true;frame=requestAnimationFrame(tick)}
}
media.onplay=active;media.onpause=active;
media.onloadeddata=()=>show();media.onseeked=()=>show();media.ontimeupdate=()=>show();
media.onended=()=>{active();show(d.duration-.01)};
function muteIcon(){$('#mute').innerHTML=svg(media.muted?'muted':'sound');$('#mute').setAttribute('aria-label',media.muted?'소리 켜기':'소리 끄기')}
$('#mute').onclick=()=>{media.muted=!media.muted;muteIcon()};muteIcon();
function move(t){const dest=Math.max(0,Math.min(t,d.duration-.05));media.currentTime=dest;show(dest);$('#begin').hidden=true}
function start(t){
 if(t!==undefined)move(t);
 if(media.ended)move(0);media.playbackRate=rate;
 media.play().catch(err=>{if(err.name!=='AbortError')errorMsg()})
}
function errorMsg(){
 $('#how').hidden=false;
 $('#how').textContent=local?'동영상을 찾지 못했어요. 기말고사_판서강의 폴더와 cv-study 폴더가 같은 위치에 있는지 확인하세요.':'강의를 불러오지 못했어요. 인터넷에 연결한 다음 재생을 다시 눌러 주세요.'
}
media.onerror=errorMsg;
play.onclick=picture.onclick=()=>media.paused?start():media.pause();
picture.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();picture.click()}};
$('#rew').onclick=()=>move(media.currentTime-10);$('#ff').onclick=()=>move(media.currentTime+10);
seek.oninput=()=>{busy=true;move(+seek.value);seek.style.setProperty('--p',seek.value/d.duration*100+'%')};seek.onchange=()=>{busy=false;show()};
$('#speed').onclick=()=>{const rates=[1,1.15,1.25,1.5,1.75,2,.75,.9];rate=rates[(rates.indexOf(rate)+1)%rates.length];media.playbackRate=rate;$('#speed').textContent=(rate===1?'1.0':rate)+'×'};
let zoom=0;
function setZoom(n){
 zoom=n;picture.dataset.zoom=zoom;
 const b=$('#zoom');b.textContent=['확대','필기','축소'][zoom];b.setAttribute('aria-label',['원본 확대','필기 확대','전체 보기'][zoom]);b.title=b.getAttribute('aria-label')
}
$('#zoom').onclick=()=>setZoom((zoom+1)%3);
$('#expand').onclick=async()=>{
 if(theatre.classList.contains('big'))return theatre.classList.remove('big');
 if(document.fullscreenElement)return document.exitFullscreen();
 if(theatre.requestFullscreen)try{await theatre.requestFullscreen();return}catch{}
 if(local&&video.webkitEnterFullscreen)video.webkitEnterFullscreen();else theatre.classList.add('big')
};
document.addEventListener('keydown',e=>{
 if(catalog.open||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='INPUT')return;
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();play.click()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(media.currentTime+(e.key==='ArrowRight'?5:-5))}
 if(e.key==='Escape')theatre.classList.remove('big')
});
function hints(){
 const msg=$('#how');
 if(local){msg.hidden=true;return}
 const missing=[...new Set(d.scenes.map(s=>s.page))].filter(id=>!files[id]);
 msg.hidden=false;
 msg.textContent=missing.length?'문제지 '+missing.join('·')+' JPG를 연결하면 영상에 원본이 나와요. 정리한 19장을 한 번에 골라도 돼요. 사진은 이 기기에서만 열립니다.':'원본 연결 완료　·　'+Object.keys(files).length+'장이 이 기기에 연결됐어요. 새로고침 전까지 다른 강의에서도 바로 볼 수 있어요.';
 $('#attach').textContent=missing.length?'원본 연결':'원본 변경'
}
function readScans(){
 if(local)return;
 const run=++token;
 for(const k in images)delete images[k];
 for(const page of new Set(d.scenes.map(s=>s.page))){
  if(!files[page])continue;
  const im=new Image(),src=URL.createObjectURL(files[page]);
  im.onload=()=>{URL.revokeObjectURL(src);if(run===token){images[page]=im;show()}};
  im.onerror=()=>{URL.revokeObjectURL(src);if(run===token){delete files[page];hints()}};
  im.src=src
 }
 hints();show()
}
$('#attach').onclick=()=>$('#photos').click();
$('#photos').onchange=e=>{
 const group=[...e.target.files],pages=[...new Set(d.scenes.map(s=>s.page))];let n=0;
 for(const f of group){
  const id=f.name.normalize('NFC').match(/문제지_(\d\d)_/)?.[1]||(group.length<=pages.length?pages[n]:null);
  if(id&&+id>=1&&+id<=19&&f.type.startsWith('image/')){files[id]=f;n++}
 }
 e.target.value='';readScans();
 if(!n)$('#how').textContent='정리된 이름에 문제지 번호가 있어야 여러 사진을 한꺼번에 연결할 수 있어요.'
};
function openLesson(){
 let parts=location.hash.substring(1).split('/'),key=String(+parts[0]).padStart(2,'0');
 i=Math.max(0,course.findIndex(c=>c.k===key));d=course[i];
 const k=d.k;setZoom(0);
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
 video.hidden=!local;canvas.hidden=local;$('#savevid').hidden=!local;$('#attach').hidden=local;
 $('#savevid').href=local?'../기말고사_판서강의/'+d.file:'#';
 $('#begin').hidden=false;seek.max=d.duration;media.src=local?$('#savevid').href:'blackboard/'+k+'.m4a';media.load();media.playbackRate=rate;
 for(let k of ['#chapters','#spoken'])$(k).scrollTo(0,0);
 hints();active();show(0);readScans();
 if(d.scenes[parseInt(parts[1])-1])move(d.scenes[parseInt(parts[1])-1].at);
 window.scrollTo(0,0)
}
$('#catalog').onclick=()=>{media.pause();catalog.showModal();$('nav .on').scrollIntoView({block:'center'})};
$('#close').onclick=()=>catalog.close();$('nav').onclick=()=>catalog.close();
catalog.onclick=e=>{if(e.target===catalog){const r=catalog.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)catalog.close()}};
window.onhashchange=openLesson;
if(!local)Promise.allSettled([document.fonts.load('42px Pen'),document.fonts.load('700 28px Study')]).then(()=>{if(d){readScans()}});
openLesson()
})();
