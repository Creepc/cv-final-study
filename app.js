(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),list=window.COURSE;
const pad=n=>String(n).padStart(2,'0'),time=t=>Math.floor(t/60)+':'+pad(Math.floor(t)%60);
const ic={
menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
paper:'<path d="M5 3h10l4 4v14H5zM14 3v6h5M8 13h8m-8 4h6"/>',
book:'<path d="M5 4q0-1 1-1h12q1 0 1 1v17l-7-4-7 4z"/>',
left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
play:'<path d="m7 4 12 8L7 20z" fill="currentColor"/>',
close:'<path d="m5 5 14 14m0-14L5 19"/>',
check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
text:'<path d="M4 5h16M4 10h16M4 15h16M4 20h10"/>'
};
const icon=(k,size=19,fill='none')=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[k]}</svg>`;
let idx=0,tab=0,c,navMode='all',selectedCue=-1,rate=1;
const vid=$('#vid'),modal=$('#modal'),db=$('#dialogbody'),scans=window.LOCAL_SCANS||{};
const storeKey='cv-study-v1';
let state={done:[],saved:[],answers:{},seen:{}};
try{state=Object.assign(state,JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch{}
function persist(){try{localStorage.setItem(storeKey,JSON.stringify(state))}catch{}}
const toggle=(arr,item)=>arr.includes(item)?arr.filter(i=>i!==item):arr.concat(item);
const groups=[[0,4,'01　사진과 숫자'],[4,8,'02　평균과 회선 코드'],[8,13,'03　잡음과 선명도'],[13,15,'04　에지 검출'],[15,18,'05　특징과 영상분할']];
const chapters1=[[0,'픽셀과 행·열'],[3,'색을 나누는 이유'],[5,'1번 · 채널 병합'],[10,'배열의 크기와 shape'],[13,'2번 · split 읽기'],[17,'3번 · merge 읽기'],[20,'마지막 도전, 70 찾기']];
const posterGrids=['','1 2 3 4 √ 6 7 8 9','20 40 60 80 ×2 120 140 160 180','0 5 10 15 + 25 30 35 40','0 0 0 0 1 0 0 0 0','1 2 3 2 4 6 3 6 9','1 2 3 4 × 6 7 8 9','0 1 2 3 ? 5 6 7 8','50 60 90 100 90 200 100 100 100','0 0 0 0 50 60 0 100 90','0 98 99 97 255 89 92 98 97','0 −1 0 −1 5 −1 0 −1 0','0 −1 0 −1 4 −1 0 −1 0','−1 0 1 −1 0 1 −1 0 1','100 100 50 100 100 50 100 100 50','75 77 77 48 56 65 21 22 26','0 0 3 0 1 2 0 1 2','A · · · A · · · B'];
function renderNav(){
 let out='';
 for(const [a,b,g] of groups){
  let links=list.slice(a,b).filter(x=>navMode==='all'||state.saved.includes(x.id)).map(x=>`<a href="#${pad(x.num)}" class="${x.id===c.id?'active':''}" ${x.id===c.id?'aria-current="page"':''}><em>${pad(x.num)}</em><span>${x.subject}</span>${state.done.includes(x.id)?icon('check',16):state.saved.includes(x.id)?icon('book',15):''}</a>`).join('');
 if(links)out+='<h3>'+g+'</h3>'+links
 }
 $('nav').innerHTML=out||'<p>다시 보고 싶은 강의에서 위쪽 책갈피를 눌러 주세요.</p>';
 $('#pcnt').textContent=state.done.length+' / 18강';$('.track i').style.width=state.done.length/18*100+'%';
 all('#navmode button').forEach(b=>b.classList.toggle('on',b.dataset.mode===navMode));
 let saved=state.saved.includes(c.id);$('#bookmark').dataset.saved=saved;$('#bookmark').setAttribute('aria-pressed',saved);$('#bookmark').innerHTML=icon('book',20,saved?'currentColor':'none');
}
function jump(i){
 if(i<0||i>=list.length)return;
 if(i===idx&&tab===0){window.scrollTo(0,0);return}
 location.hash=pad(i+1)
}
function foot(){
 let done=state.done.includes(c.id);
 $('#foot').innerHTML=`<button class="done" aria-pressed="${done}">${icon('check')} ${done?'학습 완료됨':'학습 완료 표시'}</button><button class="next">${idx<17?'다음 수업　'+pad(idx+2)+'강':'첫 강의로 돌아가기'} ${icon('arrow')}</button>`;
 $('.done').onclick=()=>{state.done=toggle(state.done,c.id);persist();renderNav();foot()};
 $('.next').onclick=()=>jump((idx+1)%list.length)
}
function posterArt(){
 if(idx===0){
 const arr=[['B','#4387e3','#1856a2'],['G','#19aa87','#007359'],['R','#ef725a','#ab4937']];
 return '<span class="stack">'+arr.map(([x,b,s],i)=>`<span class="layer" style="--num:${i};--hue:${b};--shade:${s};z-index:${4-i}"><em>${x}</em>${Array.from({length:8},(_,j)=>'<b>'+[j+1,(j+1)*10,j+11][i]+'</b>').join('')}</span>`).join('')+'</span>'
 }
 return '<span class="postergrid">'+posterGrids[idx].split(' ').map((v,i)=>`<b class="${i===4?'mid':''}">${v}</b>`).join('')+'</span>'
}
function renderLesson(){
 const [number,section]=location.hash.slice(1).split("/"),val=Number(number);idx=Number.isInteger(val)&&val>0&&val<=18?val-1:0;
 c=list[idx];tab=0;selectedCue=-1;
 document.title=pad(c.num)+'강 · '+c.subject+' | 컴퓨터비전';
 document.body.classList.remove('open');
 if(modal.open)modal.close();
 renderNav();
 $('#heading').innerHTML=`<div class="tagrow"><div class="taggroup"><span class="tag">${pad(c.num)}강</span><span>문제지 ${c.id==='05'?'05·06':c.id}</span><i></i><span class="unit">${c.tag}</span></div><div class="arrows"><a id="newboard" href="board.html#${pad(c.num)}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2"><path d="m5 15 12-12 4 4-12 12-6 2zM14 6l4 4M12 21h10"/></svg>원본 판서 강의</a><button id="prev" aria-label="이전 수업" ${idx?'':'disabled'}>${icon('left',16)}</button><button id="next" aria-label="다음 수업" ${idx===17?'disabled':''}>${icon('right',16)}</button></div></div><h1>${c.subject}</h1><p class="intro">${c.hook}</p>`;
 $('#prev').onclick=()=>jump(idx-1);$('#next').onclick=()=>jump(idx+1);
 vid.pause();vid.src='media/'+c.id+'.mp4';vid.load();vid.playbackRate=rate;
 const p=$('#poster');p.hidden=false;
 p.innerHTML=`<span class="covertext"><small>LESSON ${pad(c.num)}　 /　${idx?'핵심 복습':'기초 강의'}</small><strong>${idx===0?'한 칸에 색을<br>어떻게 담을까?':c.title}</strong><span class="play"><b>${icon('play')}</b>강의 재생　${time(Math.round(c.duration))}</span></span>${posterArt()}`;
 $('#clock').textContent=time(Math.round(c.duration));
 const jumps=idx?c.chapters.map((ch,i)=>[i,ch.title]):chapters1;
 $('#cue').innerHTML='<div>'+jumps.map(([i,t])=>`<button data-at="${c.chapters[i].time}"><em>${time(c.chapters[i].time)}</em>${t}</button>`).join('')+'</div>';$('#cue').scrollTo(0,0);
 $('#poster').onclick=()=>playAt(0);
 all('#cue button').forEach(b=>b.onclick=()=>playAt(Number(b.dataset.at)));
 const initial=section==='sheet'&&idx===0?2:Math.max(0,routeTabs.indexOf(section));
 updateCue(0);showTab(initial,false);foot();window.scrollTo(0,0);
 if(initial)requestAnimationFrame(()=>{if(tab===initial)(section==='sheet'&&idx===0?$('.written'):$('#content')).scrollIntoView({block:'start'})});
 const active=$('nav .active');
 if(active){let box=active.getBoundingClientRect();if(box.bottom>innerHeight||box.top<80)active.scrollIntoView({block:'nearest'})}
}
async function playAt(t){
 if(modal.open)modal.close();$('#poster').hidden=true;
 try{vid.playbackRate=rate;vid.currentTime=t;await vid.play()}
 catch(error){if(error.name==='AbortError')return;notice('영상 재생','영상이 바로 열리지 않으면 아래에서 파일을 열어 주세요.<p><a class="btn" href="media/'+c.id+'.mp4" target="_blank" rel="noopener">영상 직접 열기</a></p>')}
}
function updateCue(t){
 const rows=all('#cue button');let n=rows.findLastIndex(b=>Number(b.dataset.at)<=t+.05);
 if(n<0||n===selectedCue)return;selectedCue=n;
 rows.forEach((b,i)=>b.classList.toggle('active',i===n));
 const parent=$('#cue'),b=rows[n],r=b.getBoundingClientRect(),bound=parent.getBoundingClientRect();
 if(r.bottom>bound.bottom||r.top<bound.top)parent.scrollTop=b.offsetTop-3;
 if(r.right>bound.right||r.left<bound.left)parent.scrollLeft=b.offsetLeft-3
}
vid.ontimeupdate=()=>updateCue(vid.currentTime);
$('#speed').onclick=()=>{let speeds=[1,1.15,1.25,1.5,1.75,2,.8];rate=speeds[(speeds.indexOf(rate)+1)%speeds.length];$('#speed').textContent=(rate===1?'1.0':rate)+'×';vid.playbackRate=rate};
function notice(title,body){
 if(!vid.paused)vid.pause();
 $('.dialoghead strong').textContent=title;db.innerHTML=body;
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
$('#close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
$('#scriptbtn').innerHTML=icon('text',16)+'강의 대본';
$('#scriptbtn').onclick=()=>{notice('강의 대본 · '+c.subject,'<p class="muted">듣고 싶은 문단을 누르면 해당 장면이 재생돼요.</p>'+c.chapters.map(ch=>`<button class="sentence" data-at="${ch.time}"><span>${time(ch.time)}　${ch.title}</span>${ch.text}</button>`).join(''));all('.sentence').forEach(b=>b.onclick=()=>playAt(+b.dataset.at))};
const colors=[['B','파랑','#255bab','#eaf1ff'],['G','초록','#007761','#e0f4ea'],['R','빨강','#bc4937','#fff0e9']];
const rgb=i=>[i,i*10,i+10];
function rgbtables(enabled=false){
 let h=enabled?'button':'b';
 return '<div class="rgbgroup">'+colors.map(([ch,col,ink,bg],k)=>`<div class="grp" style="--ch:${ink};--cell:${bg}"><label>${ch} · ${col}</label><div class="cells">${Array.from({length:8},(_,x)=>`<${h} data-i="${x+1}" data-k="${k}" aria-label="${col} ${x<4?1:2}행 ${x%4+1}열 ${rgb(x+1)[k]}">${rgb(x+1)[k]}</${h}>`).join('')}</div></div>`).join('')+'</div>'
}
function lessonOneLab(el){
 el.innerHTML='<p>숫자를 하나 눌러 보세요. 세 표에서 같은 위치가 함께 표시돼요. 아래에서 색을 바꿔 보면서 코드 속 번호가 어디에서 달라지는지 살펴보세요.</p>'+rgbtables(true)+'<div class="result" aria-live="polite"></div><div class="hintbox">도전해 보세요. 초록 표의 70을 찾고, 자리는 그대로 둔 채 빨강을 골라 보세요. 원하는 값 17을 꺼내려면 어떤 번호가 달라지나요?</div>';
 function pick(i,k){
 let r=i>4?1:0,col=(i-1)%4,vals=rgb(i);
 all('.cells button').forEach(b=>{b.classList.toggle('pick',+b.dataset.i===i);b.setAttribute('aria-pressed',+b.dataset.i===i&&+b.dataset.k===k)});
 $('.result').innerHTML=`<strong>${r+1}행 ${col+1}열에 있는 화소　[${vals.join(', ')}]</strong><div class="dots">${colors.map(([ch,name,ink,bg],j)=>`<button style="--cell:${bg};--ch:${ink}" class="${j===k?'on':''}" data-color="${j}">${ch} · ${name} ${vals[j]}</button>`).join('')}</div><p>행 번호는 ${r}, 열 번호는 ${col}, ${colors[k][1]} 채널 번호는 ${k}예요.</p>
 <span class="codeline">split_bgr[${k}][${r}][${col}] = ${vals[k]}</span>분리한 경우에는 색부터 골라요.
 <span class="codeline">merge_bgr[${r}][${col}][${k}] = ${vals[k]}</span>합친 경우에는 행과 열을 고른 다음 색을 골라요.`;
 all('.dots button').forEach(b=>b.onclick=()=>pick(i,+b.dataset.color))
 }
 all('.cells button').forEach(b=>b.onclick=()=>pick(+b.dataset.i,+b.dataset.k));pick(1,0)
}
function practiceSheet(){
 const b=[1,2,3,4,5,6,7,8],g=b.map(x=>10*x),merged=b.map(rgb);
 const items=[
  ['1번 · 첫 행의 네 화소',merged.slice(0,4).flat(),'B, G, R 순으로 세 숫자씩 묶어 보세요. 첫 칸은 1, 10, 11이에요.'],
  ['1번 · 둘째 행의 네 화소',merged.slice(4).flat(),'파랑이 5인 칸부터 시작해요. 초록 표와 빨강 표도 둘째 줄에서 읽으세요.'],
  ['1번 · 채널 한 장의 shape',[2,4],'가로줄 수를 먼저, 한 줄의 칸 수를 다음에 적어요.'],
  ['1번 · np.array([B,G,R]).shape',[3,2,4],'표의 개수를 먼저, 그다음에는 한 장의 모양을 적어요.'],
  ['1번 · merge_bgr.shape',[2,4,3],'두 줄, 한 줄에 네 칸, 한 칸에 세 가지 색이에요.'],
  ['2번 · split_bgr[0]',b,'첫 번째 표예요. 파랑 표의 두 줄을 모두 옮겨 보세요.'],
  ['2번 · split_bgr[0][0]',b.slice(0,4),'파랑 표를 고른 뒤 맨 위 한 줄만 읽어요.'],
  ['2번 · split_bgr[0][0][0]',[1],'파랑 표의 맨 윗줄에서 왼쪽 끝 숫자 하나만 남겨요.'],
  ['2번 · split_bgr[1]',g,'번호 1은 두 번째 표예요. 초록 표 두 줄을 모두 옮겨 보세요.'],
  ['3번 · merge_bgr[0]',merged.slice(0,4).flat(),'1번에서 합친 첫 행을 통째로 꺼내요. 네 칸에 숫자가 세 개씩 있어요.'],
  ['3번 · merge_bgr[0][0]',merged[0],'맨 윗줄의 한 칸을 꺼냈으니 세 색이 함께 나와요.'],
  ['3번 · merge_bgr[0][0][0]',[1],'맨 윗줄의 첫 칸에서 파랑만 선택해요.']
 ];
 const root=document.createElement('section');root.className='written';
 $('#solve .answerblock').before(root);
 root.innerHTML='<h3>답안지에 직접 써 보기</h3><p class="muted">표를 보고 숫자를 왼쪽부터 순서대로 써 보세요. 쉼표나 공백으로 구분하면 돼요. 여기서는 숫자 순서만 채점해요. 시험에서는 해설처럼 괄호로 행과 화소를 구분하세요.</p><div class="answerfields"></div><div class="ctas"><button class="btn prime" id="mark">답안 채점</button><button class="btn" id="clear">지우기</button><strong id="markscore" role="status"></strong></div>';
 const old=state.written||[],fields=root.querySelector('.answerfields');
 const inputs=items.map(([label,expected,why],i)=>{
 const row=document.createElement('label');
 row.innerHTML='<span>'+label+'</span><input autocomplete="off" spellcheck="false" placeholder="'+(i===0?'예) 1, 10, 11, 2, …':'숫자 '+expected.length+'개')+'" maxlength="128"><small aria-live="polite"></small>';
 fields.append(row);
 const input=row.querySelector('input'),out=row.querySelector('small');
 input.value=old[i]||'';
 input.oninput=()=>{old[i]=input.value;state.written=old;persist();out.textContent='';row.removeAttribute('data-mark');$('#markscore').textContent=''};
 function grade(){
 const raw=input.value.trim(),val=raw.replace(/[\[\]\(\)]+/g,' ').trim().split(/[\s,，]+/).filter(Boolean);
 const ok=val.length===expected.length&&val.every((v,j)=>/^\d+$/.test(v)&&Number(v)===expected[j]);
 row.dataset.mark=ok?'ok':raw?'try':'blank';
 out.textContent=ok?'맞았어요.':raw?why:'아직 비어 있어요.';
 return ok
 }
 input.onkeydown=e=>{if(e.key==='Enter'&&grade()&&inputs[i+1])inputs[i+1].input.focus()};
 return {input,grade}
 });
 $('#mark').onclick=()=>{const s=inputs.filter(f=>f.grade()).length;$('#markscore').textContent='정답 '+s+' / '+items.length+(s===items.length?'　세 문제 모두 풀었어요!':'');const first=root.querySelector('label:not([data-mark="ok"])');if(first)first.scrollIntoView({block:'center'})};
 $('#clear').onclick=()=>{inputs.forEach(f=>{f.input.value='';f.input.oninput()});inputs[0].input.focus()}
}

const routeTabs=['','lab','solve','quiz'];
const tabTitles=['개념 노트','직접 해 보기','문제 풀이','확인 문제'];
function showTab(n,scroll=true){
 tab=n;
 $('#tabs').innerHTML=tabTitles.map((t,i)=>`<button class="${n===i?'active':''}" aria-pressed="${n===i}">${t}${i===3?'<span class="badge">'+c.quiz.length+'</span>':''}</button>`).join('');
 all('#tabs button').forEach((b,i)=>b.onclick=()=>showTab(i));
 const box=$('#content');
 if(n===0){
 box.innerHTML=`<h2>${idx===0?'먼저, 문제지의 세 표를 볼게요':c.title}</h2><p class="goal">${c.goal}</p>${idx===0?rgbtables():''}<div class="read">${c.steps.map((s,i)=>`<section class="step"><h3><span>${pad(i+1)}</span>${s.title}</h3>${s.body}</section>`).join('')}</div>`
 }else if(n===1){box.innerHTML='<h2>직접 해 보기</h2><div id="lab"></div>';if(!idx)lessonOneLab($('#lab'));else window.renderLab($('#lab'),c.id)
 }else if(n===2){
 box.innerHTML=`<div class="read" id="solve"><h2>문제지 ${c.id==='05'?'05·06':c.id}　${c.tag}</h2><div class="muted">원래 문항의 조건을 바탕으로 다시 쓴 연습이에요.</div>${idx===0?rgbtables():''}${c.prompt}<div class="ctas"><button class="btn" id="openScan">${icon('paper')}내 스캔 보기</button><button class="btn" id="showAnswers">해설 모두 열기</button></div><div class="answerblock"><h3>한 단계씩 풀이 확인하기</h3>${c.sections.map((s,i)=>`<details><summary>${c.id==='05'?'['+s.id+'] ':''}${s.title}</summary>${s.body}</details>`).join('')}</div></div>`;
 if(idx===0)practiceSheet();
 $('#openScan').onclick=paper;
 $('#showAnswers').onclick=()=>{let ds=all('#solve details'),open=ds.some(d=>!d.open);ds.forEach(d=>d.open=open);$('#showAnswers').textContent=open?'해설 모두 닫기':'해설 모두 열기'}
 }else{renderQuiz(box)}
 box.insertAdjacentHTML('beforeend',`<p class="source"><b>관련 슬라이드</b>　${c.ref}번${idx===0?'　·　교재 166쪽 예제 5.2.1':''}</p>${n<3?'<div class="ctas"><button id="advance" class="btn prime">'+tabTitles[n+1]+icon('arrow',17)+'</button></div>':''}`);
 if(n<3)$('#advance').onclick=()=>showTab(n+1);
 if(scroll){
  try{history.replaceState(null,'','#'+pad(idx+1)+(n?'/'+routeTabs[n]:''))}catch{}
  box.scrollIntoView({block:'start'})
 }
}
function renderQuiz(box){
 const ans=state.answers[c.id]||(state.answers[c.id]={});
 box.innerHTML='<h2>이제 혼자 풀어 볼까요?</h2><p class="goal">직접 만든 확인 문제예요. 답을 고르면 이유를 바로 확인할 수 있어요.</p><div class="ctas"><strong id="score"></strong><button class="btn" id="again">다시 풀기</button></div>'+c.quiz.map((z,i)=>`<div class="quizrow"><strong>${pad(i+1)}　${z.q}</strong><div class="options">${z.choices.map((a,j)=>`<button data-n="${j}">${a}</button>`).join('')}</div><div class="reason" aria-live="polite"></div></div>`).join('');
 function update(){
 const correct=c.quiz.filter((q,i)=>q.correct===ans[i]).length;
 $('#score').textContent='정답 '+correct+' / '+c.quiz.length+(correct===c.quiz.length?'　모두 맞았어요!':'');
 all('.quizrow').forEach((r,i)=>{
 const z=c.quiz[i],choice=ans[i],yes=choice===z.correct;
 r.querySelectorAll('button').forEach((b,j)=>{b.onclick=()=>{ans[i]=j;persist();update()};b.className=choice!==j?'':yes?'right':'wrong';b.setAttribute('aria-pressed',choice===j)});
 r.querySelector('.reason').innerHTML=choice==null?'':(yes?'<b>맞았어요. </b>':'<b>다시 생각해 보세요. </b>')+z.why
 })}
 $('#again').onclick=()=>{Object.keys(ans).forEach(k=>delete ans[k]);persist();update()};update()
}
function paper(){
 const active=scans[c.id]||[],need=c.id==='05'?2:1;
 notice('문제지 '+(need===2?'05·06':c.id)+' · '+c.subject,
 `<p class="muted">원본은 이 기기에서만 열려요. 선택한 사진은 서버로 보내지 않아요. 새로고침하면 직접 선택한 사진은 사라져요.</p>
 <p class="ctas"><label class="btn" style="cursor:pointer" for="upload">${icon('paper')} ${active.length?'다른 사진 선택':'문제지 사진 선택'}</label><input hidden id="upload" type="file" accept="image/jpeg,image/png,image/webp" multiple></p><p id="filemsg" class="muted">${need===2?'이 수업은 앞뒤 두 장이에요. ':''}수업 순서로 바꾼 JPG 19장을 한 번에 선택해도 돼요.</p><div id="myimgs"></div>`);
 function show(){const el=$('#myimgs');el.replaceChildren();(scans[c.id]||[]).filter(Boolean).forEach(src=>{let im=new Image();im.src=src;im.alt='문제지 '+c.id;im.onclick=()=>im.style.width=im.style.width?'':'160%';el.append(im)})}
 $('#upload').onchange=e=>{
 let arr=[...e.target.files].filter(f=>['image/jpeg','image/png','image/webp'].includes(f.type)),bound=0;
 arr.forEach((f,i)=>{let m=f.name.match(/문제지_(\d\d)_/);if(!m&&arr.length>need)return;
 let raw=m?m[1]:c.id,key=raw==='06'?'05':raw,slot=m?(raw==='06'?1:0):i;
 if(!list.some(a=>a.id===key))return;
 let imgs=scans[key]||(scans[key]=[]);if(imgs[slot]?.startsWith('blob:'))URL.revokeObjectURL(imgs[slot]);imgs[slot]=URL.createObjectURL(f);bound++});
 $('#filemsg').textContent=bound?bound+'장을 각 수업에 연결했어요.':'현재 문제지에 해당하는 사진을 다시 선택해 주세요.';show()
 };show()
}
$('#paper').innerHTML=icon('paper',17)+'<span>내 문제지</span>';$('#paper').onclick=paper;
$('#menu').innerHTML=icon('menu',22);$('#menu').onclick=()=>document.body.classList.toggle('open');
$('#dim').onclick=()=>$('body').classList.remove('open');$('nav').onclick=()=>document.body.classList.remove('open');
$('#bookmark').onclick=()=>{state.saved=toggle(state.saved,c.id);persist();renderNav()};
all('#navmode button').forEach(b=>b.onclick=()=>{navMode=b.dataset.mode;renderNav()});
$('#search').innerHTML=icon('search')+'<span>강의 검색</span>';$('#close').innerHTML=icon('close');
$('#search').onclick=()=>{
 notice('강의 검색','<input id="query" autocomplete="off" aria-label="검색어" placeholder="예) ROI, 미디언, 오츄, 13강"><div id="hits"></div>');
 const q=$('#query');q.oninput=()=>{const s=q.value.trim().toLowerCase();
 $('#hits').innerHTML=list.filter(a=>!s||s.split(/\s+/).every(t=>(pad(a.num)+'강 문제지 '+a.id+' '+JSON.stringify(a)).toLowerCase().includes(t))).map(a=>`<button data-jump="${a.num-1}" class="found"><span>${pad(a.num)}강　문제지 ${a.id==='05'?'05·06':a.id}</span>${a.subject}　${a.title}</button>`).join('')||'<p>찾은 수업이 없어요. 짧은 단어로 다시 검색해 보세요.</p>';
 all('.found').forEach(b=>b.onclick=()=>{modal.close();jump(+b.dataset.jump)})};
 q.oninput();q.focus()
};
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('open')});
window.addEventListener('hashchange',renderLesson);renderLesson()
})();
