'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const variant = params.get('round')==='2', round = variant?2:1;
  const qs = variant?window.PAPER2:window.PAPER, N = qs.length, storageKey = 'cv-final-paper.'+round;
  const review = params.has('review');
  const paperURL = n => n===2?'exam.html?round=2':'exam.html?v=round2';
  const guideURL = (n,index) => (n===2?'exam.html?round=2&review=1':'exam.html?review=1')+'#'+pad(index+1);
  const readNumber=()=> {
    const num=Number(location.hash.slice(1));
    return Number.isInteger(num)&&num>=1&&num<=N?num-1:0;
  };
  const pad = v => String(v).padStart(2, '0');
  const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const safe = s => String(s ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const blank = () => ({index:0,seconds:0,done:false,records:qs.map(()=>({value:'',cells:[],choice:'',paper:false,flag:false,mark:''}))});
  const preferred=()=>!variant&&matchMedia('(max-width: 640px)').matches?'type':'scan';
  let s=blank(), writable=true, mode=preferred(), scale=1, pending=false, stale=false;
  try {
    const previous=JSON.parse(localStorage.getItem(storageKey));
    if(!review&&previous?.records?.length===N && qs[previous.index]) s=previous;
  } catch { writable=false }
  $(variant?'second':'first').setAttribute('aria-current','page');
  $('quickTitle').textContent=round+'회 모의고사 정답표';
  if(variant){
    document.body.classList.add('variant');
    $('scan').textContent='기본 크기';
    $('zoom').hidden=true;
    const pdf=document.querySelector('.pdf');
    pdf.href=review?'exam/solutions2.pdf':'exam/paper2.pdf';
    pdf.innerHTML=icon('download')+(review?'해설 PDF':'시험지 PDF');
  }
  document.title=round+'회 '+(review?'모의고사 정답과 해설':'기말 모의고사')+' · 컴퓨터비전';
  if(review){
    s.index=readNumber();
    document.body.classList.add('study');
    document.querySelector('h1').textContent='모의고사 정답과 해설';
    $('switchView').innerHTML=icon('back')+'모의고사로 돌아가기';
    $('switchView').href=paperURL(round);
    $('paneltitle').textContent='해설 목차';
    $('paper').textContent='문제와 해설을 불러오고 있어요.';
    $('finish').hidden=true;
    $('keyList').hidden=true;
  }
  const current=()=>s.records[s.index], question=()=>qs[s.index];
  const memoKey=()=>storageKey+'.note.'+question().id;
  const unsaved=new Map();
  function readNote(){
    const key=memoKey();
    $('note').value=unsaved.get(key)||'';
    $('noteState').textContent='저장 불가';
    if(unsaved.has(key))return;
    try{
      $('note').value=localStorage.getItem(key)||'';
      $('noteState').textContent=$('note').value?'저장됨':'';
    }catch{}
  }
  $('note').oninput=()=>{
    const key=memoKey(),text=$('note').value;
    try{
      if(text)localStorage.setItem(key,text);
      else localStorage.removeItem(key);
      unsaved.delete(key);
      $('noteState').textContent=text?'저장됨':'';
    }catch{
      unsaved.set(key,text);
      $('noteState').textContent='저장 불가';
    }
  };
  window.addEventListener('storage',e=>{
    if(e.key===memoKey()&&document.activeElement!==$('note'))readNote();
  });
  // An old tab must never overwrite a newer attempt when it goes into the background.
  window.addEventListener('storage',e=>{
    if(review||e.key!==storageKey||!e.newValue||stale)return;
    const newer=JSON.parse(e.newValue);
    if(JSON.stringify(newer.records)===JSON.stringify(s.records)&&newer.done===s.done){
      s.seconds=Math.max(s.seconds,newer.seconds);
      return;
    }
    stale=true;
    $('warning').hidden=false;
    $('warning').innerHTML='다른 탭에서 답안이 변경됐어요. 이 화면은 저장되지 않아요. <button>최신 답안 열기</button>';
    $('warning').querySelector('button').onclick=()=>location.reload();
    $('save').textContent='저장 중지';
  });
  const isFilled=v=>Boolean(v?.trim());
  function answered(r,i){
    const q=qs[i];
    if(r.paper)return true;
    if(q.options)return !!r.choice && (q.id!=='12-1'||isFilled(r.value));
    if(q.blanks||q.matrix){
      const n=q.blanks||q.matrix**2;
      return Array.from({length:n},(_,j)=>r.cells[j]).every(isFilled) &&
        (!['03-1','17-1'].includes(q.id)||isFilled(r.value));
    }
    return isFilled(r.value);
  }
  const partial=r=>r.choice||isFilled(r.value)||r.cells.some(isFilled);
  function save(){
    if(review)return;
    if(stale){$('save').textContent='저장 중지';return}
    try { localStorage.setItem(storageKey,JSON.stringify(s)); writable=true } catch { writable=false }
    $('warning').hidden=writable;
    if(!writable)$('warning').textContent='이 브라우저에 답안을 저장할 수 없어요. 창을 닫기 전에 따로 기록해 주세요.';
    $('save').innerHTML=s.done?'제출 완료':writable?icon('check')+'이 브라우저에 자동 저장':'저장 안 됨';
  }
  function timer(){
    const sec=s.seconds;
    $('time').textContent=(sec>=3600?pad(Math.floor(sec/3600))+':':'')+pad(Math.floor(sec/60)%60)+':'+pad(sec%60);
  }
  if(!review)setInterval(()=>{
    if(!document.hidden&&!s.done){
      s.seconds++; timer();
      if(s.seconds%15===0)save();
    }
  },1000);
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
  const photo=([file,w,h],label='원본 문항')=>`<img src="exam/${file}.webp" width="${w}" height="${h}" alt="${safe(label)}" data-file="${file}">`;
  function scans(q,full=false){
    const [first,...rest]=q.pics;
    let main=photo(first,'문제지 원문 · '+q.text.split('\n')[0]);
    if(q.lesson==='01')return main+'<div class="channels">'+rest.map(([name,w,h])=>photo([name,w,h],name+' 채널 표')).join('')+'</div>';
    for(const pic of rest){
      const k=pic[0];
      if(k==='03-mask')main+=photo(pic,'원문 1번과 공통인 마스크');
      else if(k==='17-data')main+=photo(pic,'4×4 입력 영상');
      else if(k.endsWith('ref')){
        main+=`<details ${full?'open':''}><summary>${k==='17-ref'?'문제지에 주어진 공식':'문제지에 주어진 회선 그림'}</summary>${photo(pic,'원문 참고 자료')}</details>`;
      } else if(k.endsWith('output')||k==='04-grid'){
        main+=`<details ${full?'open':''}><summary>원본 결과 표</summary>${photo(pic,'비어 있는 결과 영상 표')}</details>`;
      } else main+=photo(pic,k==='06-src'?'다음 장에 이어지는 코드와 실행 결과':'원본 예시 영상');
    }
    return main;
  }
  function largeText(q){
    const groups=q.text.split('\n\n');
    const p=t=>`<p class="prompt">${safe(t)}</p>`;
    const plain=t=>`<pre class="transcript">${safe(t)}</pre>`;
    const first=p(groups[0]);
    if(q.lesson==='01')return first+'<div class="channels">'+q.pics.slice(1).map((item,i)=>photo(item,groups[i+1])).join('')+'</div>';
    if(q.blanks||q.id==='05-3'||q.id==='11-5'){
      let code=groups.slice(1).join('\n\n'),fig='';
      if(q.id==='08-4'){
        code=code.split('\n\nimage1  ')[0];
        fig=photo(q.pics[1],'합성 전후의 원본 영상');
      }
      if(q.id==='05-3'){
        code=code.split('\n\n[실행')[0];
        fig='<div class="execution">'+photo(q.pics[1],'실행 화면')+'</div>';
      }
      return first+'<small class="hint">코드 안에서 좌우로 밀면 긴 줄을 볼 수 있어요.</small><pre class="code" tabindex="0">'+safe(code).replaceAll('____','<u>____</u>')+'</pre>'+fig;
    }
    if(q.id==='17-1')return p(groups.at(-2))+photo(q.pics[1],'입력 영상')+'<details open><summary>문제지에 주어진 공식</summary>'+photo(q.pics[2],groups.slice(0,-2).join('\n\n'))+'</details>';
    if(q.id==='19-1')return first+'<div class="lbp">'+photo(q.pics[0],groups[1])+'</div>';
    if(q.id==='18-1')return first+plain(groups.slice(1).join('\n\n'))+'<div class="points">'+photo(q.pics[0],'좌표와 초기 중심')+'</div>';
    if(q.lesson==='13')return first+scans(q)+p(groups[1])+plain(groups.slice(2).join('\n\n'));
    if(q.lesson==='14')return first+scans(q)+plain(groups.slice(1).join('\n\n'));
    if(q.options)return first+groups.slice(1).map(p).join('');
    const table=groups.slice(1).filter(g=>!g.includes('□')).map(t=>{
      const rows=t.split('\n'),title=/^-?\d/.test(rows[0])?'':rows.shift();
      const body=rows.filter(row=>row!=='<image>').map(row=>'<tr>'+row.trim().split(/\s+/).map(v=>'<td>'+safe(v)+'</td>').join('')+'</tr>').join('');
      return `<table>${title?'<caption>'+safe(title)+'</caption>':''}<tbody>${body}</tbody></table>`;
    }).join('');
    return first+table+(q.id==='03-1'?'<details><summary>문제지에 주어진 회선 그림</summary>'+photo(q.pics[1],'회선 그림')+'</details>':'');
  }
  function plot(points){
    const px=x=>24+24*x,py=y=>198-20*y;
    const grid=Array.from({length:11},(_,i)=>
      `<path d="M${px(i)} 18V198"/><text x="${px(i)}" y="215">${i}</text>`+
      (i<10?`<path d="M24 ${py(i)}H288"/><text x="10" y="${py(i)+4}">${i}</text>`:'')).join('');
    const dots=points.map(([x,y],i)=>`<circle cx="${px(x)}" cy="${py(y)}" r="4"/><text x="${px(x)+12}" y="${py(y)-4}">x${i+1}</text>`).join('');
    const data=points.map(([x,y],i)=>`<tr><th>x<sub>${i+1}</sub></th><td>${x}</td><td>${y}</td></tr>`).join('');
    return `<div class="figures scatter">
      <div class="figure"><table aria-label="여섯 점의 좌표"><thead><tr><th>점</th><th>x</th><th>y</th></tr></thead><tbody>${data}</tbody></table></div>
      <svg viewBox="0 0 310 224" aria-hidden="true">${grid}<text x="300" y="202">x</text><text x="24" y="12">y</text><g>${dots}</g></svg>
    </div>`;
  }
  function variantPaper(q){
    let html='',tables='',blankNo=0;
    const flush=()=>{
      if(!tables)return;
      html+='<div class="figures">'+tables+'</div>';
      tables='';
    };
    for(const part of q.blocks){
      if(part.rows){
        const rows=part.rows.map(row=>'<tr>'+row.map(v=>'<td>'+safe(v)+'</td>').join('')+'</tr>').join('');
        tables+=`<div class="figure"><table><caption>${safe(part.label)}</caption><tbody>${rows}</tbody></table></div>`;
      }else{
        flush();
        if(part.points)html+=plot(part.points);
        else if(part.code){
          const code=safe(part.code).replaceAll('____',()=>`<u aria-label="빈칸 ${++blankNo}">__${blankNo}__</u>`);
          html+=' <small class="hint">긴 코드는 좌우로 밀어서 볼 수 있어요.</small><pre class="code" tabindex="0">'+code+'</pre>';
        }else html+='<p class="prompt">'+safe(part.text)+'</p>';
      }
    }
    flush();
    return html;
  }
  function renderPaper(){
    const q=question(), showText=mode==='type';
    $('scan').setAttribute('aria-pressed',!showText);
    $('type').setAttribute('aria-pressed',showText);
    $('paper').classList.toggle('bigger',variant&&showText);
    $('paper').innerHTML=variant?variantPaper(q):showText?largeText(q):scans(q);
  }
  function renderInputs(){
    const r=current(),q=question(),lock=s.done?'readonly':'';
    let body='';
    if(q.options){
      body=`<div class="choices" role="group" aria-label="보기 선택">${q.options.map(v=>`<button data-choice="${v}" aria-pressed="${r.choice===v}" ${s.done?'disabled':''}>${v}</button>`).join('')}</div>`;
    }
    if(q.blanks){
      body+=`<div class="blanks">${Array.from({length:q.blanks},(_,i)=>`<label><span>빈칸 ${i+1}</span><input autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="none" data-cell="${i}" ${lock} value="${safe(r.cells[i])}"></label>`).join('')}</div>`;
    }
    if(q.matrix){
      const m=q.matrix;
      body+=`<div class="gridhead"><span>${m} × ${m} ${m===4?'이진 영상':'결과 영상'}</span>${s.done?'':'<button id="zero">빈칸에 0 채우기</button>'}</div><div class="matrix" style="--m:${m}">${Array.from({length:m*m},(_,i)=>`<input autocomplete="off" spellcheck="false" aria-label="${Math.floor(i/m)+1}행 ${i%m+1}열" data-cell="${i}" ${lock} value="${safe(r.cells[i])}">`).join('')}</div>`;
    }
    if(!q.blanks&&(!q.options||q.id==='12-1')){
      const hint=q.hint||({'03-1':'결과 영상이 어떻게 보이는지 적어 주세요.','17-1':'임계값과 풀이 과정을 적어 주세요.','12-1':'검출되는 에지 방향을 적어 주세요.'})[q.id] ||
        (q.matrix?'풀이 과정이나 경계 조건 (선택)':'이곳에 답을 작성하세요.');
      body+=`<textarea id="answer" rows="${q.matrix||q.options?2:4}" autocomplete="off" spellcheck="false" autocapitalize="none" autocorrect="off" aria-label="${hint}" placeholder="${s.done?'작성한 답안 없음':hint}" ${lock}>${safe(r.value)}</textarea>`;
    }
    $('fields').innerHTML=body+(!s.done?`<label class="check"><input type="checkbox" id="paperdone" ${r.paper?'checked':''}>종이에 풀었어요</label>`:r.paper?'<p>종이에 작성한 답안</p>':'');
    if($('answer'))$('answer').value=r.value;
  }
  function updatePanel(){
    if(review){
      $('paneltitle').textContent='해설 목차';
      $('count').textContent='총 '+N+'문항';
      $('smallcount').textContent=(s.index+1)+'/'+N;
      $('numbers').innerHTML=qs.map((q,i)=>`<button data-number="${i}" ${i===s.index?'aria-current="step"':''} aria-label="${i+1}번 문제와 해설">${i+1}</button>`).join('');
      $('finish').innerHTML=icon('book')+'전체 정답표 보기';
      $('help').textContent='해설을 보는 동안 풀이 시간과 답안은 그대로 유지돼요.';
      $('prev').disabled=s.index===0;
      $('next').innerHTML=s.index<N-1?'다음<span> 문제</span>'+icon('right'):'정답표';
      return;
    }
    const written=s.records.filter(answered).length;
    const marked=s.records.filter(r=>r.mark).length;
    const score=s.records.filter(r=>r.mark==='ok').length;
    const progress=s.done?marked:written;
    $('paneltitle').textContent=s.done?'채점 현황':'답안 현황';
    $('count').innerHTML=`<b>${progress}</b> / ${N}`;
    $('smallcount').textContent=progress+'/'+N;
    $('panel').querySelector('.progress i').style.width=(progress/N*100)+'%';
    $('results').hidden=!s.done;
    $('results').textContent=`정답 ${score}개　오답 ${marked-score}개　미채점 ${N-marked}개`;
    $('numbers').innerHTML=s.records.map((r,i)=>{
      const status=s.done?r.mark||'empty':answered(r,i)?'filled':partial(r)?'part':'empty';
      const label=({empty:s.done?'미채점':'미작성',ok:'정답',bad:'오답',part:'작성 중',filled:'작성 완료'})[status];
      return `<button data-number="${i}" class="${status}${r.flag?' flagged':''}" ${i===s.index?'aria-current="step"':''} aria-label="${i+1}번 ${label}${r.flag?', 검토 표시':''}">${i+1}</button>`;
    }).join('');
    $('legend').innerHTML=(s.done?'<span class="ok">정답</span><span class="bad">오답</span>':'<span class="filled">작성 완료</span><span class="part">작성 중</span>')+'<span class="flagged">검토 표시</span>';
    $('finish').textContent=s.done?(marked<N?'미채점 문항 보기':score<N?'오답 확인':'채점 결과 보기'):'답안 제출';
    $('extra').innerHTML=s.done?'<button id="reset">처음부터 다시 풀기</button>':'';
    $('help').textContent=s.done?'객관식 5문항은 선택한 보기를 자동 채점해요. 나머지는 예시 답안과 비교해 직접 채점하세요.':'제출 전에도 위의 정답·해설 버튼으로 문제와 풀이를 확인할 수 있어요.';
    $('next').innerHTML=s.index<N-1?'다음<span> 문제</span>'+icon('right'):s.done?'결과 보기':'답안 제출';
    $('prev').disabled=s.index===0;
    $('flag').setAttribute('aria-pressed',current().flag);
    $('flag').querySelector('span').textContent=current().flag?'검토 중':'검토 표시';
  }
  function keyContent(k){
    if(!k.grid)return '<pre>'+safe(k.answer)+'</pre>';
    const buttons=k.grid.flatMap((row,y)=>row.map((v,x)=>
      `<button type="button" data-result="${y*5+x}" aria-label="${y+1}행 ${x+1}열, ${v} 계산 보기">${v}</button>`)).join('');
    const after=k.answer.split('\n').slice(5).join('\n').trim();
    return `<p class="cellhint">결과 칸을 누르면 그 값이 나온 과정을 볼 수 있어요.</p>
      <div class="results-grid">${buttons}</div>${after?'<p>'+safe(after)+'</p>':''}
      <div id="cellMath" aria-live="polite"></div>`;
  }
  function inspectCell(index){
    const q=question(),k=window.SOLUTIONS[q.id];
    const y=Math.floor(index/5),x=index%5;
    const [image,mask]=q.blocks.filter(b=>b.rows).map(b=>b.rows);
    const sample=(a,b)=>{
      if(k.boundary==='replicate'){
        const clamp=v=>Math.min(4,Math.max(0,v));
        return image[clamp(a)][clamp(b)];
      }
      return image[a]?.[b]??0;
    };
    const area=Array.from({length:9},(_,i)=>sample(y+Math.floor(i/3)-1,x+i%3-1));
    const title=`<b>${y+1}행 ${x+1}열 · 결과 ${k.grid[y][x]}</b>`;
    const region='<div class="region">'+area.map(v=>'<span>'+v+'</span>').join('')+'</div>';
    let work='';
    if(k.boundary==='skip'&&[x,y].some(v=>v===0||v===4)){
      work='<p>이 위치에서는 마스크가 영상 밖으로 나가요. 문제의 조건에 따라 계산을 건너뛰고 0을 남겨요.</p>';
    }else if(!mask){
      const sorted=area.slice().sort((a,b)=>a-b);
      work=region+`<p>아홉 값을 정렬하면<br>${sorted.map((v,i)=>i===4?'<b>'+v+'</b>':v).join(', ')}<br>다섯 번째 값은 <b>${sorted[4]}</b>예요.</p>`;
    }else{
      const weights=mask.flat(),products=area.map((v,i)=>v*weights[i]);
      const terms=area.map((v,i)=>products[i]?v+'×'+(weights[i]<0?'('+weights[i]+')':weights[i]):'').filter(Boolean);
      const sum=products.reduce((total,v)=>total+v,0);
      work=region+`<p>같은 위치끼리 곱해서 더해요. 0인 항은 생략해요.<br>${terms.length?terms.join(' + ')+' = '+sum:'모든 곱이 0이에요.'}${k.divisor>1?'<br>'+sum+' ÷ '+k.divisor+' = '+sum/k.divisor:''}</p>`;
    }
    $('cellMath').innerHTML=title+work;
    for(const b of document.querySelectorAll('[data-result]'))b.setAttribute('aria-pressed',+b.dataset.result===index);
  }
  function weightTable(k){
    if(!k.weights)return '';
    const body=k.weights.map(row=>`<tr>${row.map(v=>'<td>'+safe(v)+'</td>').join('')}</tr>`).join('');
    return `<div class="weights"><table><caption>그룹 비율 × 그룹 분산</caption><thead><tr><th>t</th><th>어두운 쪽</th><th>밝은 쪽</th><th>합</th></tr></thead><tbody>${body}</tbody></table></div>`;
  }
  function feedback(){
    $('feedback').hidden=!s.done&&!review;
    if(!s.done&&!review){$('feedback').replaceChildren();return}
    const q=question(),r=current(),k=window.SOLUTIONS[q.id];
    const auto=k.correct&&r.choice&&!r.paper;
    const steps=k.steps.map(step=>`<li>${safe(step)}</li>`).join('');
    const more=k.alternatives?`<details><summary>다른 조건으로 계산한 결과</summary><pre>${safe(k.alternatives)}</pre></details>`:'';
    const version=q.lesson==='17'?'print17':'2';
    const guide=`<section class="key"><h3>${!variant&&['08-5','05-3','11-5'].includes(q.id)?'예시 답안':'정답'}</h3>${keyContent(k)}</section>
      <section class="explanation"><h3>풀이와 해설</h3>${weightTable(k)}<ol>${steps}</ol>${more}</section>
      <div class="reviewlinks"><a target="_blank" rel="noopener" href="board.html?v=${version}#${q.lesson}/${k.scene}">${variant?'1회 같은 유형 판서':'판서 풀이 보기'} ↗</a>
      <a target="_blank" rel="noopener" href="index.html#${q.lesson}/solve">강의 노트 보기 ↗</a></div>`;
    $('feedback').innerHTML=guide+(review?'':`<div class="grade"><b>${auto?'자동 채점':'직접 채점'}</b>${auto?`<strong class="${r.mark}">${r.mark==='ok'?'정답':'오답'}</strong>`:`<button data-mark="ok" aria-pressed="${r.mark==='ok'}">맞았어요</button><button data-mark="bad" aria-pressed="${r.mark==='bad'}">틀렸어요</button>`}</div>`);
    if(k.grid)inspectCell(12);
  }
  function paint(){
    const q=question(),[id,n]=q.id.split('-');
    $('subtitle').textContent=review?'전체 30문항 · 풀이 시간 정지':s.done?'제출 완료 · 정답과 해설':variant?'숫자와 조건을 바꾼 연습문제 · 총 30문항':'학습활동 문제지 19장 · 총 30문항';
    $('qno').innerHTML=`<b>${pad(s.index+1)}</b> <small>/ ${N}</small>`;
    $('qno').setAttribute('aria-label',(s.index+1)+'번 문항');
    $('origin').textContent=variant?Number(q.lesson)+'강 · 변형 문제':'문제지 '+(id==='05'?'05·06':id)+(id==='18'?'':' · 원문 '+n+'번');
    if(review){
      $('first').href=guideURL(1,s.index);
      $('second').href=guideURL(2,s.index);
    }
    if(!review){
      $('switchView').href=guideURL(round,s.index);
      renderInputs();timer();save();
    }
    $('notes').open=false;
    readNote();renderPaper();updatePanel();feedback();
  }
  function jump(i){
    if(i<0||i>=N)return;
    s.index=i;
    if(review)history.replaceState(null,'','#'+pad(i+1));
    if($('list').open)$('list').close();
    paint(); window.scrollTo(0,0); $('qno').focus({preventScroll:true});
  }
  function changed(){updatePanel();save()}
  $('fields').oninput=e=>{
    const el=e.target,r=current();
    if(s.done)return;
    if(el.id==='answer')r.value=el.value;
    if(el.hasAttribute('data-cell'))r.cells[+el.dataset.cell]=el.value;
    if(el.id==='paperdone')r.paper=el.checked;
    changed();
  };
  $('fields').onclick=e=>{
    if(s.done)return;
    const btn=e.target.closest('button');if(!btn)return;
    const r=current();
    if(btn.dataset.choice){
      r.choice=r.choice===btn.dataset.choice?'':btn.dataset.choice;
      document.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',r.choice===b.dataset.choice));
    }
    if(btn.id==='zero'){
      document.querySelectorAll('.matrix input').forEach((el,i)=>{if(!el.value.trim())el.value=r.cells[i]='0'});
    }
    changed();
  };
  $('fields').onkeydown=e=>{
    const el=e.target;
    if(e.key==='Enter'&&!e.isComposing&&el.hasAttribute('data-cell')){
      e.preventDefault();
      (document.querySelector('[data-cell="'+(+el.dataset.cell+1)+'"]')||$('answer'))?.focus();
    }
  };
  $('feedback').onclick=e=>{
    if(e.target.hasAttribute('data-result'))return inspectCell(+e.target.dataset.result);
    const v=e.target.dataset.mark;
    if(!s.done||!v)return;
    const r=current();
    r.mark=r.mark===v?'':v;
    changed();feedback();
  };
  $('flag').onclick=()=>{current().flag=!current().flag;changed()};
  $('scan').onclick=()=>{mode='scan';renderPaper()};
  $('type').onclick=()=>{mode='type';renderPaper()};
  $('numbers').onclick=e=>{const b=e.target.closest('[data-number]');if(b)jump(+b.dataset.number)};
  $('prev').onclick=()=>jump(s.index-1);
  $('next').onclick=()=>s.index!==N-1?jump(s.index+1):review?showAnswers():s.done?summary():submit();
  $('toAnswer').onclick=()=>{
    $('feedback').focus({preventScroll:true});
    $('feedback').scrollIntoView({block:'start'});
  };
  if(review)window.addEventListener('hashchange',()=>{if(window.SOLUTIONS)jump(readNumber())});
  function showAnswers(){
    if(!window.SOLUTIONS)return;
    if($('list').open)$('list').close();
    $('quickRows').innerHTML=qs.map((q,i)=>`<section><div class="row"><strong>${pad(i+1)}번</strong><button data-open="${i}" aria-label="${i+1}번 문제와 해설">문제와 해설 ${icon('right')}</button></div><pre>${safe(window.SOLUTIONS[q.id].answer)}</pre></section>`).join('');
    $('quick').showModal();
    $('quick').scrollTop=0;
  }
  $('keyList').onclick=showAnswers;
  $('quickRows').onclick=e=>{
    const button=e.target.closest('[data-open]');
    if(button){$('quick').close();jump(+button.dataset.open)}
  };

  // Bring the same navigator into the phone's dialog so its state never diverges.
  $('openmap').onclick=()=>{$('list').append($('panel'));$('list').showModal()};
  $('list').onclose=()=>$('dock').append($('panel'));
  const wide=matchMedia('(min-width: 921px)');
  wide.onchange=()=>{if(wide.matches&&$('list').open)$('list').close()};
  for(const dialog of document.querySelectorAll('dialog')){
    dialog.querySelector('.close')?.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
    });
  }
  function zoomBy(next){
    const view=$('scroll'),large=$('large');
    const ratio=(view.scrollLeft+view.clientWidth/2)/Math.max(1,view.scrollWidth);
    const y=(view.scrollTop+view.clientHeight/2)/Math.max(1,view.scrollHeight);
    scale=Math.max(100,Math.min(400,next));
    large.style.width=scale+'%';$('scale').textContent=scale+'%';
    $('minus').disabled=scale===100;$('plus').disabled=scale===400;
    view.scrollLeft=ratio*view.scrollWidth-view.clientWidth/2;
    view.scrollTop=y*view.scrollHeight-view.clientHeight/2;
  }
  function zoom(target){
    $('zoomlabel').textContent=pad(s.index+1)+'번 원본';
    $('large').innerHTML=scans(question(),true);
    $('viewer').showModal(); zoomBy(innerWidth<600?200:100);
    const img=target?$('large').querySelector('[data-file="'+target+'"]'):null;
    $('scroll').scrollTo(0,img?img.offsetTop:0);
  }
  $('minus').onclick=()=>zoomBy(scale-25);
  $('plus').onclick=()=>zoomBy(scale+25);
  $('zoom').onclick=()=>zoom();
  $('paper').onclick=e=>{if(e.target.matches('img'))zoom(e.target.dataset.file)};
  function ask(title,body,label,run){
    if($('list').open)$('list').close();
    $('confirm').innerHTML=`<h2 id="asktitle">${title}</h2>${body}
      <div class="actions"><button class="line" id="cancel">${run?'돌아가기':'닫기'}</button>${run?`<button class="primary" id="yes">${label}</button>`:''}</div>`;
    $('cancel').onclick=()=>$('ask').close();
    if(run)$('yes').onclick=()=>{$('ask').close();run()};
    $('ask').showModal();
  }
  function links(test,label){
    const btns=s.records.map((r,i)=>test(r,i)?`<button data-jump="${i}">${i+1}</button>`:'').join('');
    return btns?`<div class="group">${label}<div>${btns}</div></div>`:'';
  }
  $('confirm').addEventListener('click',e=>{
    if(e.target.hasAttribute('data-jump')){$('ask').close();jump(+e.target.dataset.jump)}
  });
  function submit(){
    if(pending)return;
    const count=s.records.filter(answered).length;
    ask('답안을 제출할까요?',`<p>총 ${N}문항 중 ${count}문항을 작성했어요. 제출 후에는 답안을 수정할 수 없어요.</p>`+
      links((r,i)=>!answered(r,i),'미작성 또는 작성 중')+links(r=>r.flag,'검토 표시')+
      '<p>객관식 5문항은 선택한 답을 자동 채점해요. 나머지는 예시 답안과 직접 비교할 수 있어요.</p>','제출하기',async()=>{
        pending=true;
        try{
          await loadKey();
          for(const [i,r] of s.records.entries()){
            const correct=window.SOLUTIONS[qs[i].id].correct;
            if(correct&&r.choice&&!r.paper)r.mark=r.choice===correct?'ok':'bad';
          }
          s.done=true; jump(0);summary();
        }catch{failKey()}
        finally{pending=false}
      });
  }
  function summary(){
    const ok=s.records.filter(r=>r.mark==='ok').length;
    const bad=s.records.filter(r=>r.mark==='bad').length;
    const waiting=s.records.findIndex(r=>!r.mark), wrong=s.records.findIndex(r=>r.mark==='bad');
    const target=waiting>=0?waiting:wrong;
    ask(waiting>=0?'제출한 답안을 확인해 보세요':'채점 결과',
      `<p>정답 ${ok}개 · 오답 ${bad}개 · 미채점 ${N-ok-bad}개</p>`+
      (waiting>=0?'<p>문항별 해설과 내 답을 비교하고 맞았는지 표시하세요. 관련 개념은 원본 판서 강의로 복습할 수 있어요.</p>':'')+
      links(r=>r.mark==='bad','오답')+links(r=>!r.mark,'직접 채점할 문항'),
      waiting>=0?'직접 채점하기':'오답 보기',target<0?null:()=>jump(target));
  }
  $('finish').onclick=()=>{
    if(review)return showAnswers();
    if(!s.done)return submit();
    const next=s.records.findIndex(r=>!r.mark);
    if(next>=0)return jump(next);
    summary();
  };
  $('extra').onclick=e=>{
    if(e.target.id==='reset')ask('처음부터 다시 풀까요?',`<p>${round}회 답안과 표시, 채점 기록, 풀이 시간이 이 브라우저에서 삭제돼요. 다른 회차 기록과 풀이 메모는 유지돼요.</p>`,'다시 풀기',()=>{
      s=blank();mode=preferred();jump(0);
    });
  };
  async function loadKey(){
    if(window.SOLUTIONS)return;
    await new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=variant?'exam/key2.js?v=round2':'exam/key.js?v=guide';
      script.onload=()=>window.SOLUTIONS?resolve():reject();script.onerror=reject;
      document.head.append(script);
    });
  }
  function failKey(){
    ask('해설을 불러오지 못했어요','<p>답안은 그대로예요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.</p>','다시 시도',()=>s.done||review?start():submit());
  }
  async function start(){
    if(s.done||review){
      try{await loadKey()}catch{failKey();return}
    }
    if(review){
      $('toAnswer').hidden=false;
      $('keyList').hidden=false;
      $('finish').hidden=false;
    }
    paint();
  }
  start();
})();
