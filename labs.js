/* Standalone interactive examples. No network calls or stored answers. */
(function () {
  'use strict';
  const series = (n, fn) => Array.from({ length:n }, (_, i) => fn(i));
  const idx = (i,n) => [Math.floor(i/n), i%n];
  const sum = values => values.reduce((a,b) => a+b, 0);
  const cap = (v, max=255) => Math.min(max,Math.max(0,v));
  const fmt = v => String(+v.toFixed(4)).replace('-', '−');
  const asc = (a,b) => a-b;
  const t = str => '<span class="cvl-term">'+str+'</span>';
  const formula = str => '<div class="cvl-formula">'+str+'</div>';
  const note = str => '<div class="cvl-note">'+str+'</div>';
  const intro = (label, how) => '<div class="cvl-sub">'+label+'</div>'+note(how);
  const row = (...parts) => '<div class="cvl-row">'+parts.join('')+'</div>';
  const block = (label, html) => '<div class="cvl-part"><div class="cvl-label">'+label+'</div>'+html+'</div>';
  const btn = (label, key, val, current, cls='', disabled=false, desc='') =>
    '<button type="button" class="cvl-btn '+cls+'" data-cvl="'+key+'" data-cvalue="'+val+'"'+
    (current===undefined ? '' : ' aria-pressed="'+(current===val)+'"')+
    (desc ? ' aria-label="'+desc+'"' : '')+(disabled ? ' disabled' : '')+'>'+label+'</button>';
  const tabs = (key, labels, value) => '<div class="cvl-tabs">'+labels.map((name,i)=>btn(name,key,i,value)).join('')+'</div>';
  const slider = (key,label,value,min=0,max=255,step=1) =>
    '<label class="cvl-slider"><span>'+label+'</span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" data-cvl="'+key+'" value="'+value+'"><b>'+value+'</b></label>';
  const tone = value => {
    const c = Math.round(cap(value));
    return 'style="background:rgb('+c+','+c+','+c+');color:'+(c>126?'#101d23':'#fff')+'"';
  };
  function matrix(vals,n,options={}) {
    const {key, pick=-1, shade=()=>'', gray=false, caption='', deny=()=>false, label='', format=(v=>v)}=options;
    const cells=vals.map((v,i)=>{
      const [r,c]=idx(i,n);
      const data = format(v,i);
      const slot = 'cvl-slot '+shade(v,i)+(i===pick?' cvl-picked':'');
      const desc = label+' '+(r+1)+'행 '+(c+1)+'열 '+v;
      if (key && !deny(i)) return btn(data,key,i,pick,slot,false,desc);
      return '<span class="'+slot+'" '+(gray?tone(v):'')+'>'+data+'</span>';
    }).join('');
    const table='<div class="cvl-grid" style="--n:'+n+'" role="group" aria-label="'+(caption || label)+'">'+cells+'</div>';
    return caption?block(caption,table):table;
  }
  const chiprow = (values,focus,asCode=false) =>
    '<div class="cvl-chips">'+values.map((v,i)=>'<span class="'+(i===focus?'cvl-picked':'')+'">'+
    (asCode?'<small>['+i+']</small>':'')+v+'</span>').join('')+'</div>';
  const graychips = items => '<div class="cvl-colors">'+items.map(([label,v])=>
    '<div><span '+tone(v)+'>'+fmt(v)+'</span><small>'+label+'</small></div>').join('')+'</div>';
  const summary = (columns,rows) => '<div class="cvl-scroll"><table class="cvl-table"><thead><tr>'+
    columns.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(data=>'<tr>'+data.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  const sumText = xs => xs.join(' + ');
  const fractions = n => n===0?'0':n===9?'1':n+'/9';

  function operations(s) {
    const op=s.op??0;
    let html=intro('짝을 이루는 숫자를 찾아봐요','함수를 고르고 입력 칸을 눌러 보세요. 강조된 숫자의 위치나 값이 어떻게 바뀌는지 볼 수 있어요.')+
      tabs('op',['magnitude','min','absdiff','flip','sort'],op);
    if (op<3) {
      const x=[op===0?1:10,2,3], y=[4,5,6], i=(s.at??0)%3;
      const results=x.map((a,k)=>[Math.hypot(a,y[k]),Math.min(a,y[k]),Math.abs(a-y[k])][op]);
      const a=x[i], b=y[i];
      const explain=[
        '√('+a+'² + '+b+'²) = √'+(a*a+b*b)+' ≈ ',
        'min('+a+', '+b+') = ',
        '|'+a+' − '+b+'| = '
      ];
      return html+row(matrix(x,3,{key:'at',pick:i,caption:'x',label:'입력 x'}),matrix(y,3,{key:'at',pick:i,caption:'y',label:'입력 y'}))+
       formula(['첫','두','세'][i]+' 번째 값　'+explain[op]+t(fmt(results[i])))+
       note(['두 수를 직각삼각형의 두 변으로 놓고 빗변의 길이를 구해요.','같은 위치에서 둘 중 더 작은 수를 골라요. 2번부터 x의 첫 값은 10이에요.','두 값이 얼마나 떨어져 있는지 봐요. 순서를 바꿔도 거리는 같아요.'][op])+
       chiprow(results.map(fmt),i);
    }
    if(op===3) {
      const a=series(20,i=>(i%4)*5+Math.floor(i/4)+1),axis=s.axis??0,i=s.flipAt??0;
      const map=a.map((_,k)=>{const [r,c]=idx(k,4);return (axis===1?r:4-r)*4+(axis===0?c:3-c)});
      return html+tabs('axis',['상하 · 0','좌우 · 1','양쪽 · −1'],axis)+
        row(matrix(a,4,{key:'flipAt',pick:i,caption:'입력',label:'입력'}),matrix(map.map(k=>a[k]),4,{pick:map[i],caption:'반전 결과'}))+
        formula('숫자 '+t(a[i])+'의 위치　'+(Math.floor(i/4)+1)+'행 '+(i%4+1)+'열 → '+(Math.floor(map[i]/4)+1)+'행 '+(map[i]%4+1)+'열')+
        note('위치를 바꿔도 합과 개수는 같아서 평균은 210 ÷ 20 = 10.5예요.');
    }
    const a=[20,6,1,16,2,70,12,17], i=s.sortAt??0,mode=s.sortMode??0;
    const groups=mode===0?[a.slice(0,4),a.slice(4)]:series(4,k=>[a[k],a[k+4]]);
    groups.forEach(g=>g.sort(asc));
    const out=a.map((_,k)=>mode===0?groups[Math.floor(k/4)][k%4]:groups[k%4][Math.floor(k/4)]);
    return html+tabs('sortMode',['행별 정렬 · 문제 조건','열별 정렬'],mode)+
      row(matrix(a,4,{key:'sortAt',pick:i,caption:'입력',label:'입력'}),matrix(out,4,{pick:out.indexOf(a[i]),caption:'정렬 결과'}))+
      formula('숫자 '+t(a[i])+'의 새 위치　'+(Math.floor(out.indexOf(a[i])/4)+1)+'행 '+(out.indexOf(a[i])%4+1)+'열')+
      note(mode===0?'SORT_EVERY_ROW는 행을 바꾸지 않고 그 행 안에서만 작은 수부터 정리해요.':'열별 정렬을 고른 경우 같은 열에 속한 두 숫자끼리만 자리를 바꿔요.');
  }

  function pixels(s) {
    const mode=s.mode??0;
    let html=intro('값 바꾸기와 위치 고르기','밝기 탭에서는 색을 비교하고, ROI 탭에서는 선택한 사각형이 배열의 어느 범위인지 확인해요.')+
      tabs('mode',['1·2번 밝기','3번 ROI'],mode);
    if(mode===0) {
      const v=s.pixel??80,d=v*2;
      return html+slider('pixel','입력값',v)+graychips([['원본',v],['두 배 · 포화',cap(d)],['두 배 · 순환',d%256],['반전',255-v]])+
       formula('두 배　'+v+' × 2 = '+t(d)+'<br>반전　255 − '+v+' = '+t(255-v))+
       note(d>255?'계산 결과가 255를 넘었어요. 포화는 255에 멈추고, 8비트 순환은 256을 뺀 '+(d-256)+'이 돼요.':'값을 128 이상으로 바꿔 보세요. 8비트 저장 방식에 따라 두 배로 만든 값이 달라져요.');
    }
    const x=s.x??180,y=s.y??37,w=s.w??15,h=s.h??10;
    return html+slider('x','시작 열 x',x,170,190)+slider('y','시작 행 y',y,30,45)+
      slider('w','너비 w',w,1,20)+slider('h','높이 h',h,1,15)+
      '<div class="cvl-roi" aria-hidden="true"><div style="left:'+((x-170)*2.5)+'%;top:'+((y-30)*100/30)+'%;width:'+(w*2.5)+'%;height:'+(h*100/30)+'%"></div></div>'+
      note('위 그림은 원본의 x=170~209, y=30~59 부분을 확대해 본 예예요.')+
      formula(t('image['+y+':'+(y+h)+', '+x+':'+(x+w)+']')+'<br>크기 ('+h+', '+w+')　·　'+h+' × '+w+' = '+h*w+'화소')+
      note('행을 먼저 쓰고 끝은 빼요. 마지막 행은 '+(y+h-1)+', 마지막 열은 '+(x+w-1)+'이에요.');
  }

  function blend(s) {
    const mode=s.mode??0;
    const top=intro('두 영상의 밝기를 섞어 봐요','가중합은 두 영상의 같은 위치를 봐요. 히스토그램에서는 밝기가 각각 몇 번 나왔는지 세어 봐요.')+
      tabs('mode',['4번 가중합','5번 히스토그램'],mode);
    if(mode===0) {
      const a=s.a??100,b=s.b??50, raw=+(0.6*a+0.7*b).toFixed(1);
      return top+slider('a','첫 화소',a,0,250,10)+slider('b','둘째 화소',b,0,250,10)+
        graychips([['첫 영상',a],['둘째 영상',b],['합성 영상',cap(raw)]])+
        formula('0.6 × '+a+' + 0.7 × '+b+' + 0 = '+t(fmt(raw))+(raw>255?' → 8비트 '+t(255):''))+
        note(raw>255?'밝기 최댓값이 255이므로 더 큰 값은 흰색으로 표시해요.':'두 값을 모두 200에 맞춰 보세요. 가중치의 합이 1.3이라 원본보다 밝아질 수도 있어요.');
    }
    const count=s.count??2,counts=[count,1,1],n=count+2,xs=[50,100,150];
    return top+note('밝기 100과 150은 한 번씩 쓰고 50이 몇 번 나오는지만 바꿔 보는 연습이에요.')+
       slider('count','50의 개수',count,1,8)+
       summary(['밝기','빈도','누적','스트레칭','평활화'],xs.map((v,i)=>[v,counts[i],count+i,(v-50)*255/100,fmt((count+i)*255/n)]))+
       formula('100의 평활화 값　255 × '+(count+1)+' / '+n+' ≈ '+t(fmt((count+1)*255/n)))+
       note('표의 숫자는 정수로 바꾸기 전 교재식 계산값이에요. 여기선 최솟값과 최댓값이 고정되어 스트레칭은 그대로예요. 평활화는 누적 비율을 따라 달라져요.');
  }


  const medianImage=[
    50,60,90,50,100, 100,90,200,50,30, 100,100,100,250,100,
    100,100,150,150,50, 30,90,80,70,160
  ];
  const blockImage=series(25,i=>+(i%5>0 && i%5<4 && i>=5 && i<20));
  const edgeImage=series(25,i=>i%5<3?100:50);
  const around=(i,u)=>{const [r,c]=idx(i,5);return [r+Math.floor(u/3)-1,c+u%3-1]};
  function getWindow(img,i,pad) {
    return series(9,u=>{
      let [r,c]=around(i,u);
      if (r<0||r>=5||c<0||c>=5) {
        if(pad===2) return img[cap(r,4)*5+cap(c,4)];
        return 0;
      }
      return img[r*5+c];
    });
  }
  function neighborhood(s,id) {
    const median=id==='09'||id==='16', prewitt=id==='15', code=id==='05', one=id==='03';
    const [title,def,padDefault]=({
      '03':['점 하나가 번지는 범위',12,1],
      '04':['외곽에서도 아홉 칸으로 나눠요',0,1],
      '05':['같은 영역을 두 방식으로 읽어요',13,0],
      '09':['아홉 개 중 다섯 번째 값',7,0],
      '16':['첫 행 둘째 칸의 값이 달라져요',1,1],
      '15':['경계를 지나는 열을 찾아봐요',12,0]
    })[id];
    const i=s.at??def,[r,c]=idx(i,5),pad=s.pad??padDefault,rot=s.rot??0;
    const img=median?medianImage:prewitt?edgeImage:one?series(25,j=>+(j===12)):blockImage;
    const edge=k=>k%5===0 || k%5===4 || k<5 || k>=20;
    const kernel=series(9,k=>(k%3-1)*(rot===1?-1:1));
    const result=j=>{
      if(edge(j)&&pad===0)return 0;
      const a=getWindow(img,j,pad);
      if(median)return a.sort(asc)[4];
      if(prewitt)return sum(a.map((v,k)=>v*kernel[k]));
      return fractions(sum(a));
    };
    const win=getWindow(img,i,pad), values=img.map((_,j)=>result(j));
    const skip=pad===0 && edge(i);
    const shade=(v,j)=>{
      const [a,b]=idx(j,5);
      return Math.abs(a-r)<=1 && Math.abs(b-c)<=1&&!skip ? 'cvl-win':'';
    };
    let html=intro(title,'입력이나 출력에서 한 칸을 눌러 보세요. 초록색 칸이 중심이고 연두색이 함께 읽는 이웃이에요.'+
       (code?' 바깥 한 줄은 반복문에서 건너뛰어요.':''));
    if(prewitt)html+=tabs('rot',['인쇄 방향','180° 회전'],rot);
    if(!code && !one)html+=tabs('pad',median?['외곽 미계산','제로 패딩','경계 복제']:['외곽 미계산','제로 패딩'],pad);
    html+=row(matrix(img,5,{key:'at',pick:i,shade,caption:'입력 · 중심 선택',label:'입력',deny:j=>code&&edge(j)}),
      matrix(values,5,{key:'at',pick:i,caption:'출력 · 결과 확인',label:'출력',deny:j=>code&&edge(j),
        shade:(v,j)=>edge(j)&&!pad?'cvl-faint':String(v)!=='0'?'cvl-res':''}));
    const position=(r+1)+'행 '+(c+1)+'열';
    if(skip) return html+formula(position+'은 '+t('초기값 0')+'으로 남아요.')+
      note('내부만 순회하므로 선택한 위치에 결과를 쓰지 않아요. 위에서 제로 패딩을 누르면 외곽까지 계산해 볼 수 있어요.');
    if(median) {
      const arr=[...win].sort(asc);
      return html+note(position+'의 3×3 영역을 위에서부터 한 행씩 펼쳤어요.')+
        chiprow(win,-1)+note('작은 수부터 정렬한 뒤 다섯 번째 수를 찾아요.')+
        chiprow(arr,4)+formula('중앙값 '+t(arr[4])+'　·　평균은 '+sum(arr)+' ÷ 9 ≈ '+fmt(sum(arr)/9))+
        note(edge(i)?(pad===1?'영상 밖에 있는 칸은 전부 0으로 채웠어요.':'영상 밖에 있는 칸은 가장 가까운 가장자리 값으로 채웠어요.'):'다음 위치로 넘어갈 때도 처음의 입력값을 그대로 읽어요.');
    }
    if(prewitt) {
      const left=win[0]+win[3]+win[6],right=win[2]+win[5]+win[8];
      return html+row(matrix(win,3,{caption:'선택한 3×3 영역'}),matrix(kernel,3,{caption:'곱할 마스크',shade:v=>v>0?'cvl-win':v<0?'cvl-lilac':''}))+
        formula(position+'　'+(rot?'왼쪽 − 오른쪽':'오른쪽 − 왼쪽')+'<br>'+(rot?left:right)+' − '+(rot?right:left)+' = '+t(values[i]))+
        note('위 값은 부호를 유지한 계산값이에요. 절댓값으로 표시하면 '+Math.abs(values[i])+'이 돼요.');
    }
    if(code) {
      const u=(s.u??1)-1,[y,x]=around(i,u), partial=sum(win.slice(0,u+1));
      return html+formula('표의 '+position+' → 코드에서는 i = '+r+', j = '+c+'<br>'+t('image['+(r-1)+':'+(r+2)+', '+(c-1)+':'+(c+2)+']'))+
        slider('u','누적 단계',u+1,1,9)+
        chiprow(win,u,true)+
        note('왼쪽 위에서 행을 따라 읽어요. 현재 마스크 좌표는 u = '+Math.floor(u/3)+', v = '+(u%3)+'예요.')+
        formula('이번 항　image['+y+', '+x+'] × 1/9 = '+t(fractions(win[u]))+
          '<br>'+(u+1)+'개까지 누적　'+t(fractions(partial))+'<br>9개 전체 합　'+t(values[i]))+
        note('filter는 아홉 칸의 곱을 한꺼번에 더해요. filter2는 이렇게 한 항씩 더해요. 마지막 단계의 값이 같은지 확인해 보세요.');
    }
    return html+formula(position+'의 3×3 영역<br>('+sumText(win)+') ÷ 9 = '+t(values[i]))+
      note((edge(i)?'영상 밖에는 0을 채웠어요. ':'')+'1인 칸이 '+sum(win)+'개예요. '+(one?'중심에서 한 칸 떨어진 곳까지 1이 창 안에 들어와요.':'가운데 칸과 모서리를 번갈아 누르면서 분모가 9로 같은지도 확인해요.'));
  }

  const blanks=[
    ['y1:y2, x1:x2','x1:x2, y1:y2','y2:y1, x2:x1'],
    ['add','multiply','gemm'],
    ['mean','sumElems','sum'],
    ['j + u - ycenter','i + u + ycenter','i + u - ycenter'],
    ['j + v - xcenter','i + v - xcenter','j + v + xcenter']
  ];
  const correct=[0,1,1,2,0], hints=[
    '배열은 행 y가 먼저예요. 작은 위치에서 시작해 큰 위치 직전까지 읽어요.',
    '같은 자리의 원소끼리 곱해요. 행렬곱을 하거나 더하면 안 돼요.',
    '원소를 모두 더한 뒤 첫 번째 채널의 합을 [0]으로 꺼내요.',
    '중심 행 i에서 위쪽으로 ycenter만큼 이동하고 u만큼 내려가요.',
    '중심 열 j에서 왼쪽으로 xcenter만큼 이동하고 v만큼 오른쪽으로 가요.'
  ];
  function codeBlanks(s) {
    const parts=[['image[',']'],['cv2.','(roi, mask)'],['cv2.','(tmp)[0]'],['y = ',''],['x = ','']];
    let score=0, html=intro('필터 코드 다섯 칸 채우기','각 빈칸을 눌러 보기를 고르세요. 틀리면 아래에 표시되는 힌트를 보고 다시 도전해 보세요.');
    parts.forEach(([pre,post],i)=>{
      const a=s['q'+i], marked=a!==undefined && a!==-1, ok=correct[i]===a;
      if(ok)score++;
      const opts=blanks[i].map((txt,k)=>'<option value="'+k+'" '+(a===k?'selected':'')+'>'+txt+'</option>').join('');
      html+='<div class="cvl-fill"><span>'+(i+1)+'</span><div><div class="cvl-line">'+pre+
        '<select aria-label="'+(i+1)+'번 빈칸" data-cvl="q'+i+'"><option value="-1">선택</option>'+opts+'</select>'+post+'</div>'+
        (marked?note((ok?t('정답이에요. '):'<strong class="cvl-wrong">다시 생각해 볼까요? </strong>')+hints[i]):'')+'</div></div>';
    });
    return html+formula(t(score+' / 5')+(score===5?'　모두 맞았어요. 이제 빈 종이에 순서대로 적어 볼까요?':'　맞힌 빈칸 수'));
  }
  function noise(s) {
    const n=s.size?5:3, len=n*n, mid=(len-1)/2;
    const orig=series(len,i=>i===0?0:i===len-1?255:100);
    const noisy=orig.map((v,i)=>[0,100,255][s['v'+n+'_'+i]??[0,100,255].indexOf(v)]);
    const sorted=[...noisy].sort(asc), total=sum(noisy);
    let cells=noisy.map((v,i)=>btn(v,'v'+n+'_'+i,([0,100,255].indexOf(v)+1)%3,undefined,
      'cvl-slot '+(v===0?'cvl-black':v===255?'cvl-white':'cvl-gray'),false,(i+1)+'번째 값 '+v+', 변경')).join('');
    return intro('잡음이 바꾼 숫자를 정렬해요','연습용 창에서 칸을 누르면 0 → 100 → 255 → 0 순으로 바뀌어요. 흰 점과 검은 점을 몇 개 더 만들어 보세요.')+
      tabs('size',['3×3 창','5×5 창'],s.size??0)+
      row(block('잡음이 있는 입력','<div class="cvl-grid" style="--n:'+n+'">'+cells+'</div>'),
        block('정렬한 순서',matrix(sorted,n,{pick:mid,label:'정렬한 값'})))+
      formula('정렬 인덱스　'+len+' // 2 = '+mid+'<br>중앙값 '+t(sorted[mid])+'　·　평균 '+fmt(total/len))+
      note('0부터 세는 인덱스 '+mid+'은 순서로는 '+(mid+1)+'번째예요. 같은 위치에 다시 잡음을 넣으면 변경 시도 횟수와 실제 바뀐 칸 수가 달라져요.');
  }
  function unsharp(s) {
    const f=s.f??150,b=s.b??120,k=s.k??1;
    const residual=f-b,raw=f+k*residual;
    return intro('흐려지면서 사라진 차이를 돌려줘요','먼저 문제지 수치로 계산해 보고, 흐린 값을 원본보다 올려 보세요. 차이가 음수면 결과는 어떻게 될까요?')+
      slider('f','원본',f)+slider('b','흐린 값',b)+slider('k','배율 k',k,0,3,0.5)+
      graychips([['원본',f],['흐린 값',b],['8비트 표시',cap(Math.round(raw))]])+
      formula('차이　'+f+' − '+b+' = '+t(fmt(residual))+'<br>결과　'+f+' + '+k+' × ('+fmt(residual)+') = '+t(fmt(raw)))+
      note((k===1?'문제지의 배율은 1이에요. ':'문제지 조건으로 돌아가려면 k를 1로 맞춰요. ')+
      (raw===f?'원본 밝기가 유지돼요.':raw>f?'원본보다 밝아져요.':'원본보다 어두워져요.')+' 위 색은 0~255로 제한하고 반올림한 값이에요.');
  }


  function chooseMask(s) {
    const mode=s.op??1, f=s.f??120, b=s.b??100;
    const masks=[[.05,.1,.05,.1,.4,.1,.05,.1,.05],[0,-1,0,-1,5,-1,0,-1,0],[0,-1,0,-1,4,-1,0,-1,0]];
    const kernel=masks[mode], values=series(9,k=>k===4?f:b);
    const result=+(kernel.reduce((a,w,k)=>a+w*values[k],0)).toFixed(2);
    return intro('같은 사진에 다른 마스크를 씌워요','먼저 마스크를 바꿔 보고, 중심과 이웃 값을 같게 맞춰 보세요. 평탄한 영역에서 0이 되는 마스크를 찾을 수 있어요.')+
      tabs('op',['(a) 블러링','(b) 샤프닝','(c) 라플라시안'],mode)+slider('f','중심',f,0,255,5)+slider('b','이웃 8개',b,0,255,5)+
      row(matrix(values,3,{caption:'연습용 입력',gray:true}),matrix(kernel,3,{caption:'마스크 · 합 '+fmt(sum(kernel)),shade:v=>v<0?'cvl-lilac':v>0?'cvl-win':''}))+
      formula(['0.4 × '+f+' + 0.6 × '+b, '5 × '+f+' − 4 × '+b,'4 × '+f+' − 4 × '+b][mode]+' = '+t(fmt(result)))+
      note(['8개 이웃의 가중치를 더하면 0.6이에요. 값이 이웃과 가까워지면서 경계가 흐려져요.','가운데에 원래 밝기 한 몫을 두고, 네 이웃과의 밝기 차를 더해요.','네 이웃과의 차이만 남아요. 이웃과 중심이 같으면 출력은 0이에요.'][mode]+' 계산 결과는 8비트로 제한하기 전 값이에요.');
  }
  function direction(s) {
    const dir=s.dir??0,mask=s.mask??0,rev=s.rev??0;
    const input=series(9,i=>((dir===1?i>=6:i%3===2)!==!!rev)?90:10);
    const kernel=series(9,i=>(mask===1?Math.floor(i/3):i%3)-1);
    const totals=[1,-1].map(sign=>sum(input.filter((_,k)=>kernel[k]===sign)));
    const hit=totals[0]-totals[1];
    return intro('선이 뻗은 방향과 차이를 재는 방향','경계와 마스크를 각각 바꿔 보세요. 밝은 쪽을 바꾸면 응답의 부호가 바뀌는지도 확인해요.')+
      tabs('dir',['세로 경계','가로 경계'],dir)+tabs('mask',['Gx · 좌우 비교','Gy · 상하 비교'],mask)+
      row(matrix(input,3,{caption:'연습용 입력',gray:true}),matrix(kernel,3,{caption:'Prewitt 마스크',shade:v=>v>0?'cvl-win':v<0?'cvl-lilac':''}))+
      tabs('rev',['밝기 그대로','밝기 맞바꾸기'],rev)+
      formula((mask?'아래 행 − 위 행':'오른쪽 열 − 왼쪽 열')+'<br>'+totals[0]+' − '+totals[1]+' = '+t(fmt(hit)))+
      note(hit===0?'양쪽 합이 같아서 이 마스크로는 경계가 드러나지 않아요. 다른 마스크로 바꿔 보세요.':
      mask?'위아래 밝기 변화에 반응해 가로선이 나타나요. 문제지의 (b)예요.':'좌우 밝기 변화에 반응해 세로선이 나타나요. 문제지에 주어진 마스크의 결과는 (a)예요.');
  }

  function lbp(s) {
    const step=s.step??0,center=s.center??56,dir=s.dir??0;
    const vals=[75,77,77,48,center,65,21,22,26];
    const order=dir?[1,2,5,8,7,6,3,0]:[1,0,3,6,7,8,5,2];
    const bits=order.map(k=>+(vals[k]>=center));
    const idxPick=order[step],weights=bits.map((b,k)=>b*2**(7-k));
    const ranked=matrix(vals,3,{key:'order',pick:idxPick,caption:'입력값 · 이웃 선택',label:'밝기',deny:k=>k===4,
       shade:(_,k)=>k===4?'cvl-lilac':k===idxPick?'':'cvl-win',
       format:(v,k)=>'<small>'+(k===4?'기준':(order.indexOf(k)+1)+'번')+'</small>'+v});
    const out=matrix(vals.map((v,k)=>k===4?'·':+(v>=center)),3,{caption:'비교한 비트',pick:idxPick,shade:(v,k)=>k===4?'cvl-lilac':v===1?'cvl-win':'',format:v=>'<small aria-hidden="true">&nbsp;</small>'+v});
    return intro('위 중앙부터 한 비트씩 읽어 봐요','이웃 칸을 눌러 몇 번째 비트인지 확인해요. 첫 칸이 MSB라서 값은 128부터 시작해요.')+
       tabs('dir',['반시계 · 문제 조건','시계 · 비교'],dir)+slider('center','중심값',center,0,100)+row(ranked,out)+
       '<div class="cvl-move">'+btn('‹ 이전','step',(step+7)%8)+'<span>'+(step+1)+' / 8</span>'+btn('다음 ›','step',(step+1)%8)+'</div>'+
       formula(vals[idxPick]+(bits[step]?' ≥ ':' &lt; ')+center+'이므로 '+t(bits[step])+'을 써요.<br>이 자리의 값　'+bits[step]+' × '+2**(7-step)+' = '+t(weights[step]))+
       chiprow(bits,step)+note('비트열 '+t(bits.join(''))+'　·　십진수 '+t(sum(weights))+'<br>값이 1인 자리의 가중치만 더해요. '+(weights.filter(Boolean).join(' + ')||'0')+' = '+sum(weights));
  }

  function otsu(s) {
    const threshold=s.t??1;
    const pixels=[0,0,3,3,0,1,2,3,0,1,2,3,0,0,3,3];
    const counts=series(4,k=>pixels.filter(v=>v===k).length);
    function stats(a){
      const n=a.length;
      if(!n) return {n:0,w:0,m:null,v:null};
      const m=sum(a)/n,v=sum(a.map(x=>(x-m)**2))/n;
      return {n,w:n/pixels.length,m,v};
    }
    const trials=series(4,t=>{
      const dark=stats(pixels.filter(v=>v<=t)), light=stats(pixels.filter(v=>v>t));
      const score=dark.n && light.n? dark.w*dark.v+light.w*light.v:null;
      return {dark,light,score};
    });
    const {dark,light,score}=trials[threshold];
    const statsRow=(name,g)=>[name,g.n,fmt(g.w),g.n?fmt(g.m):'—',g.n?fmt(g.v):'—'];
    const bars=counts.map((n,i)=>'<div class="'+(i<=threshold?'':'cvl-hilight')+'"><b>'+n+'개</b><span style="height:'+(n*9)+'px"></span><small>밝기 '+i+'</small></div>').join('');
    return intro('임계값을 옮기면서 분산을 비교해요','밝기가 t와 같으면 검은색에 넣어요. t를 바꾸며 각 그룹의 밝기가 가장 비슷해지는 경우를 찾아보세요.')+
      tabs('t',['t = 0','t = 1','t = 2','t = 3'],threshold)+
      row(matrix(pixels,4,{caption:'입력 밝기',shade:v=>v<=threshold?'cvl-win':'cvl-lilac'}),
          block('밝기별 개수','<div class="cvl-hist">'+bars+'</div>'),
          matrix(pixels.map(v=>v>threshold?255:0),4,{gray:true,caption:'이진화 결과'}))+
      summary(['그룹','개수','비중 w','평균 μ','분산 v'],[statsRow('검은색',dark),statsRow('흰색',light)])+
      (score===null?formula('흰색 그룹이 비어 있어요. 이 후보는 '+t('제외')+'해요.'):
        formula('V('+threshold+') = '+fmt(dark.w)+' × '+fmt(dark.v)+' + '+fmt(light.w)+' × '+fmt(light.v)+' = '+t(fmt(score))))+
      note('각 분산에 그 그룹이 차지하는 비율을 곱해서 더해요. 아래 네 후보 중 점수가 가장 작은 t가 답이에요.')+
      summary(['t = 0','t = 1','t = 2','t = 3'],[trials.map((x,i)=>{const str=x.score===null?'제외':fmt(x.score);return i===threshold?t(str):str})]);
  }

  const points=[[1,1],[1,3],[4,2],[6,4],[7,3],[8,5]];
  function squared(a,b){return (a[0]-b[0])**2+(a[1]-b[1])**2}
  function assigned(centers){return points.map(p=>+(squared(p,centers[0])>squared(p,centers[1])))}
  function regroup(labels){
    return [0,1].map(k=>{
      const group=points.filter((_,j)=>labels[j]===k);
      return [0,1].map(axis=>sum(group.map(p=>p[axis]))/group.length);
    });
  }
  function scatter(centers,labels,pick) {
    const colors=['#007469','#6556d8'];
    const px=x=>28+32*x,py=y=>205-32*y;
    const coords=(p,n)=>' x'+n+'="'+px(p[0])+'" y'+n+'="'+py(p[1])+'"';
    const grid=series(9,k=>'<line x1="'+px(k)+'" y1="13" x2="'+px(k)+'" y2="205" stroke="#d9e2e4"/><text x="'+px(k)+'" y="223">'+k+'</text>').join('')+
      series(7,k=>'<line x1="28" y1="'+py(k)+'" x2="284" y2="'+py(k)+'" stroke="#d9e2e4"/><text x="11" y="'+(py(k)+4)+'">'+k+'</text>').join('');
    const links=centers.map((p,j)=>'<line'+coords(points[pick],1)+coords(p,2)+' stroke="'+colors[j]+'" stroke-width="2.5" '+(labels[pick]===j?'':'stroke-dasharray="3 4"')+'/>').join('');
    const circles=points.map((p,j)=>'<g transform="translate('+px(p[0])+' '+py(p[1])+')"><circle r="'+(j===pick?7:5)+'" fill="'+colors[labels[j]]+'"/><text x="0" y="'+(j===0||j===4?23:-15)+'" fill="'+colors[labels[j]]+'" font-weight="bold">x'+(j+1)+'</text></g>').join('');
    const rings=centers.map((p,j)=>'<g transform="translate('+px(p[0])+' '+py(p[1])+')"><circle r="10.5" fill="none" stroke="'+colors[j]+'" stroke-width="2.2"/><text x="'+(j===0?-21:22)+'" y="4" fill="'+colors[j]+'">μ'+(j+1)+'</text></g>').join('');
    return '<svg class="cvl-plot" viewBox="0 0 320 236" role="img" aria-label="군집화 그래프. 선택한 점 x'+(pick+1)+'과 중심 두 개 사이의 거리 비교" text-anchor="middle" font-size="12" fill="#465c70">'+grid+links+circles+rings+'</svg>';
  }
  function kmeans(s) {
    const round=s.round??0,k=s.point??2;
    const first=[points[0],points[2]],initial=assigned(first),updated=regroup(initial);
    const centers=round===0?first:updated;
    const labels=assigned(centers),p=points[k],d=centers.map(c=>squared(p,c));
    const toString=arr=>'('+arr.join(', ')+')';
    const group=j=>points.map((x,i)=>labels[i]===j?'x'+(i+1):'').filter(Boolean).join(', ');
    const lines=centers.map((c,j)=>
      'μ'+(j+1)+'까지　('+p[0]+' − '+c[0]+')² + ('+p[1]+' − '+c[1]+')² = '+(j===labels[k]?t(d[j]):d[j])).join('<br>');
    return intro('중심에 더 가까운 쪽을 골라요','아래에서 점을 선택하고 1회차와 2회차를 비교해요. 빈 원이 중심이에요. 실선은 가까운 중심, 점선은 먼 중심과 이어져요.')+
      tabs('round',['1회차 · 초기 중심','2회차 · 갱신 후'],round)+
      tabs('point',points.map((_,j)=>'x'+(j+1)),k)+
      row(scatter(centers,labels,k),block('현재 중심과 소속',summary(['중심','군집에 속한 점'],centers.map((c,j)=>['μ'+(j+1)+' '+toString(c),group(j)]))))+
      formula('x'+(k+1)+' '+toString(p)+'의 제곱거리<br>'+lines+'<br>선택한 점은 '+t('군집 '+(labels[k]+1))+'에 들어가요.')+
      note(round===0?'같은 군집에 속한 점들끼리 x와 y를 각각 평균 내면 새 중심은 (1, 2)와 (6.25, 3.5)예요. 이제 2회차로 바꿔 보세요.':'소속이 바뀐 점이 하나도 없으므로 다시 평균을 내도 같은 중심이 나와요. 계산은 여기서 끝나요.');
  }

  const labs={
    '02':operations,'07':pixels,'08':blend,'03':neighborhood,'04':neighborhood,'05':neighborhood,
    '09':neighborhood,'16':neighborhood,'15':neighborhood,'13':codeBlanks,'11':noise,'10':unsharp,
    '14':chooseMask,'12':direction,'19':lbp,'17':otsu,'18':kmeans
  };
  window.renderLab=function(el,id) {
    id=String(id).padStart(2,'0');
    if(id==='06')id='05';
    if(!Object.prototype.hasOwnProperty.call(labs,id))return;
    const root=document.createElement('div');
    root.className='cvl-root';
    let state={};
    function paint(keepSlider) {
      const frag=document.createElement('template');
      frag.innerHTML=labs[id](state,id)+'<div class="cvl-end">'+btn('처음 값으로','reset',0)+'</div>';
      const old=[...root.children],next=[...frag.content.children];
      if(keepSlider&&old.length===next.length){
        next.forEach((node,k)=>{
          if(old[k].classList.contains('cvl-slider')&&node.classList.contains('cvl-slider')){
            old[k].querySelector('b').textContent=node.querySelector('b').textContent;
          } else old[k].replaceWith(node);
        });
      }else root.replaceChildren(frag.content);
    }
    function change(control,raw) {
      const key=control.dataset.cvl,value=Number(raw);
      if(key==='reset')state={};
      else if(key==='order') state.step=(state.dir?[1,2,5,8,7,6,3,0]:[1,0,3,6,7,8,5,2]).indexOf(value);
      else state[key]=value;
      const slider=control.type==='range';
      const focused=document.activeElement===control;
      const originalIndex=focused&&!slider ? [...root.querySelectorAll('[data-cvl="'+key+'"]')].indexOf(control):-1;
      paint(slider);
      if(focused&&!slider) {
        const items=root.querySelectorAll('[data-cvl="'+key+'"]');
        const focus=items[originalIndex]||items[0];
        if(focus)focus.focus({preventScroll:true});
      }
    }
    root.addEventListener('click',e=>{
      const button=e.target.closest('button[data-cvl]');
      if(button&&!button.disabled)change(button,button.dataset.cvalue);
    });
    root.addEventListener('input',e=>{
      if(e.target.type==='range')change(e.target,e.target.value);
    });
    root.addEventListener('change',e=>{
      if(e.target.tagName==='SELECT')change(e.target,e.target.value);
    });
    paint(false);
    el.replaceChildren(root);
  };
})();
