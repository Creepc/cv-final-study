/* Shared 1280 x 720 board renderer. All coordinates are fractions of a 1000 x 1400 scan. */
(function(){
'use strict';
const blue='#164a9d',red='#cf4035',green='#00786d',navy='#112c43',ink='#1d3956',ui='Study, "Malgun Gothic", sans-serif',pen='Pen, Study, "Malgun Gothic", sans-serif',mono='Consolas, "Courier New", Study, "Malgun Gothic", monospace';
const cap=t=>Math.max(0,Math.min(1,t)),ease=t=>t*t*(3-2*t);
const pad=a=>String(a).padStart(2,'0');
const mini=[["B     1    2    3    4    /     5    6    7    8","G   10  20  30  40    /   50  60  70  80","R   11  12  13  14    /   15  16  17  18","한 칸에 색 세 가지를 어떻게 담을까요?"],{"1번":["x = [1, 2, 3]","y = [4, 5, 6]","cv2.magnitude(x, y)"],"2번":["x = [10, 2, 3]","y = [4, 5, 6]","cv2.min(x, y)"],"3번":["x = [10, 2, 3]","y = [4, 5, 6]","cv2.absdiff(x, y)"],"4번":[" 1   6  11  16"," 2   7  12  17"," 3   8  13  18"," 4   9  14  19"," 5  10  15  20","flip(image, 0)  ·  mean(image)"],"5번":["20    6    1   16"," 2   70   12   17","cv2.SORT_EVERY_ROW"]},{"1번":["k = mat[i, j]","mat[i, j] = ___","밝기를 두 배로 바꾸세요."],"2번":["pixel = image[i, j]","image1[i, j] = ___","8비트 밝기를 뒤집어 보세요."],"3번":["(x, y) = (180, 37)","(w, h) = (15, 10)","roi_img = image[___]"]},{"4번":["alpha, beta = 0.6, 0.7","cv2.____(image1, ____,","          image2, ____, 0)"],"5번":["히스토그램 스트레칭과 평활화","같은 입력에서 어떤 차이가 생길까요?","연습 값    50    50    100    150"]},["0   0   0   0   0","0   0   0   0   0","0   0   1   0   0","0   0   0   0   0","0   0   0   0   0","3×3 평균 필터 · 마스크 계수는 1/9"],["0   0   0   0   0","0   1   1   1   0","0   1   1   1   0","0   1   1   1   0","0   0   0   0   0","3×3 평균 필터 · 제로 패딩"],["filter(image, mask)","filter2(image, mask)","창 안의 아홉 곱을 더하는 두 방법","실행할 때 테두리는 어떻게 될까요?"],["roi = image[___]","tmp = cv2.___(roi, mask)","dst[i,j] = cv2.___(tmp)[0]","y, x = ___, ___"],[" 50   60   90   50  100","100   90  200   50   30","100  100  100  250  100","100  100  150  150   50"," 30   90   80   70  160","3×3 창의 중앙값을 찾으세요."],[" 50   60   90   50  100","100   90  200   50   30","100  100  100  250  100","100  100  150  150   50"," 30   90   80   70  160","3×3 창의 중앙값을 찾으세요."],["잡음 500회, 창 크기 3","medianFilter(noise, 3)","cv2.medianBlur(noise, 3)","두 함수의 경계 처리를 비교하세요."],{"2번":["미디언 필터에 적합한 잡음 고르기","가우시안 · 소금과 후추","주기적 잡음 · 양자화 잡음"],"3번":["언샤프 마스킹","원본과 흐린 영상의 차이를","어디에 더해야 할까요?"],"4번":["원본 화소 150","흐린 화소 120","g = f + (f − blur)"]},["(a)   중심 0.4, 상하좌우 0.1","       대각선에는 0.05","(b)   중심 5, 상하좌우 −1","(c)   중심 4, 상하좌우 −1","흐림과 선명화 마스크를 찾으세요."],["−1    0    1","−1    0    1","−1    0    1","(a) 세로선     (b) 가로선"],["100  100  100  50  50","위의 행을 다섯 번 반복한 영상","마스크 각 행은 [−1, 0, 1]","회선 방향과 경계 조건을 적으세요."],["75   77   77","48   56   65","21   22   26","위 중앙에서 출발 · 반시계 방향"],["0   0   3   3","0   1   2   3","0   1   2   3","0   0   3   3","가중 분산이 가장 작은 임계값 구하기"],["(1,1)     (1,3)     (4,2)","(6,4)     (7,3)     (8,5)","초기 중심    A (1,1)     B (4,2)","K = 2"]];
function board(canvas,mk){
 const out=canvas.getContext('2d'),bg=mk(1280,720),x=bg.getContext('2d');
 let prev,oldImg,cache,actors,offX,offY,scale,hit;
 function fill(ctx,color,x,y,w,h,r=0){
  ctx.fillStyle=color;if(!r)return ctx.fillRect(x,y,w,h);
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
 }
 function label(ctx,txt,a,b,size,col,max,font=ui,weight=700,align='left'){
  ctx.textBaseline='middle';ctx.textAlign=align;
  ctx.font=weight+' '+size+'px '+font;ctx.fillStyle=col;
  let w=ctx.measureText(txt).width;
  if(w>max){size=Math.max(10,Math.floor(size*max/w));ctx.font=weight+' '+size+'px '+font;w=ctx.measureText(txt).width}
  ctx.fillText(txt,a,b,max);return Math.min(w,max)
 }
 function base(d,i,sc,img){
  prev=sc;oldImg=img;cache=null;actors=[];
  fill(x,'#e9efee',0,0,1280,720);fill(x,navy,0,0,1280,68);
  fill(x,'#48cbb2',26,15,76,38,9);label(x,d.k+'강',64,34,22,navy,68,ui,800,'center');
  label(x,d.title,118,34,24,'#ffffff',466);label(x,'원본 판서 강의',1247,34,21,'#a9dadb',170,ui,600,'right');
  fill(x,'white',18,84,678,534,13);fill(x,'#fffdf6',711,84,551,534,13);
  const h=669,hh=472,b=sc.box;
  scale=Math.min(h/b[2],hh/b[3]);const sw=b[2]*scale,sh=b[3]*scale;
  const left=357-sw/2,top=373-sh/2;
  offX=left-b[0]*scale;offY=top-b[1]*scale;
  if(img){
    x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
    x.save();x.beginPath();x.rect(left,top,sw,sh);x.clip();
    const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
    x.drawImage(img,b[0]/1000*iw,b[1]/1400*ih,b[2]/1000*iw,b[3]/1400*ih,left,top,sw,sh);
    if(sc.page==='17'&&b[1]<185)fill(x,'#fff',left,top,sw,(185-b[1])*scale);
    x.restore()
  }else{
    const r=mini[+d.k-1],lines=Array.isArray(r)?r:r[sc.q];
    if(lines)lines.forEach((str,j)=>label(x,str,357,352+(j-(lines.length-1)/2)*51,30,navy,588,/[가-힣]/.test(str)?ui:mono,650,'center'));
    label(x,'‘원본 연결’에서 문제지를 고르면 스캔 위에 필기해요.',357,577,20,green,610,ui,550,'center');

  }
  fill(x,'#e4f3ee',32,95,133,32,7);label(x,'문제지 '+sc.page,98,111,19,green,122,ui,750,'center');
  label(x,sc.q,182,111,20,ink,280);label(x,img?'원본 확대':'문제 요약',674,111,17,'#54767a',118,ui,550,'right');
  label(x,sc.title,738,123,29,navy,421,ui,800);
  label(x,pad(i+1)+' / '+d.scenes.length,1239,124,18,'#61747a',82,ui,600,'right');
  fill(x,'#b5cdd0',734,158,503,2);
  for(let y=185;y<609;y+=25)for(let j=737;j<1242;j+=25)fill(x,'#e0e8e3',j,y,1.6,1.6);
  fill(x,navy,0,633,1280,87);
  if(img){
   sc.marks.forEach(([a,b,w,h,kind],n)=>{
    const start=n===0?.22:Math.min(sc.dur*.48,(sc.starts[n]||n*3)*.83);
    actors.push({start,d:kind==='hi'?.75:1.0,kind,x:offX+a*scale,y:offY+b*scale,w:w*scale,h:h*scale,clr:kind==='hi'?'rgba(255,207,38,.44)':n===1?blue:red});
   });
   const wr=sc.writes||[];
   wr.forEach(([a,b,w,h,t],n)=>{
    const start=(wr.length>7?.16:.40)*sc.dur+n*((wr.length>7?.74:.46)*sc.dur/Math.max(1,wr.length));
    actors.push({start,kind:'write',d:Math.min(sc.dur*.64/Math.max(1,wr.length),Math.max(.5,String(t).length*.14)),x:offX+a*scale,y:offY+b*scale,w:w*scale,h:h*scale,t:String(t),clr:blue});
   });
  }
  if(d.k==='02'&&i===1){
    actors.push({kind:'side',start:3.2,d:.86,pts:[[280,566],[325,565]],clr:blue});
    actors.push({kind:'write',x:286,y:565,w:32,h:29,t:'1',clr:blue,start:4.2,d:.48});
    actors.push({kind:'side',start:4.9,d:.91,pts:[[325,565],[326,486],[324,415]],clr:blue});
    actors.push({kind:'write',x:331,y:462,w:30,h:31,t:'4',clr:blue,start:6,d:.5});
    actors.push({kind:'side',start:7.6,d:1.7,pts:[[278,566],[303,483],[324,415]],clr:red});
    actors.push({kind:'side',start:10.3,d:.6,pts:[[314,566],[314,553],[324,553]],clr:blue});
    actors.push({kind:'write',x:178,y:450,w:100,h:35,t:'√17',clr:red,start:16.6,d:1});
  }
  const rows=sc.lines.length, gap=Math.min(91,431/rows),topLine= rows<5?219:209;
  sc.lines.forEach((txt,n)=>{
   const isCode=txt.startsWith('='),accent=txt.startsWith('!'),v=txt.replace(/^[!=]/,'');
   let st=(n+.12)*sc.dur/rows;
   if(sc.starts.length===rows)st=.38+sc.starts[n];
   if(n===0)st=.75;
   const sz=isCode?32:45, font=isCode?mono:pen;
   const data={kind:'note',x:738,y:topLine+n*gap,t:v,clr:accent?red:isCode?ink:blue,font,sz,weight:isCode?650:400,accent};
   x.font=data.weight+' '+sz+'px '+font;
   const w=x.measureText(v).width;
   data.sz=Math.min(sz,Math.floor(sz*496/Math.max(1,w)));
   x.font=data.weight+' '+data.sz+'px '+font;
   data.w=Math.ceil(x.measureText(v).width)+5;
   data.d=Math.min(Math.max(.8,v.length*.134),sc.dur/rows*.84);
   data.start=Math.min(st,sc.dur-data.d-.17);actors.push(data);
  })
 }
 function stylus(a,b,clr){
  const c=out;c.save();c.translate(a,b);c.rotate(.72);c.lineJoin='round';c.beginPath();c.moveTo(0,0);c.lineTo(-5,-14);c.lineTo(-5,-49);c.quadraticCurveTo(0,-55,5,-49);c.lineTo(5,-14);c.closePath();c.strokeStyle='white';c.lineWidth=2;c.stroke();c.fillStyle=navy;c.fill();
  fill(c,clr,-5,-22,10,7);fill(c,clr,-2,-4,4,6,2);c.restore()
 }
 function trace(pts,f,col,wd){
  const c=out;c.beginPath();c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;c.lineWidth=wd;
  let a=pts[0][0],b=pts[0][1];c.moveTo(a,b);
  const last=(pts.length-1)*f;
  for(let i=1;i<=Math.ceil(last);i++){
    const u=Math.min(1,last-i+1);a=pts[i-1][0]*(1-u)+pts[i][0]*u;b=pts[i-1][1]*(1-u)+pts[i][1]*u;c.lineTo(a,b)
  }c.stroke();return [a,b]
 }
 function actor(a,f){
  const {x,y,w,h,kind,t,clr}=a;const c=out;
  let pos;
  if(kind==='side')pos=trace(a.pts,f,clr,3.6);else if(kind==='hi'){
   c.save();c.globalCompositeOperation='multiply';fill(c,clr,x,y+1,w*f,h,3);c.restore();pos=[x+w*f,y+h*.7]
  }else if(kind==='line'){
   const pts=Array.from({length:21},(_,i)=>[x+w*i/20,y+h+1+Math.sin(i*.55)*1.6]);
   pos=trace(pts,f,clr,3.2)
  }else if(kind==='circle'){
   pos=trace(Array.from({length:62},(_,i)=>{const u=.5+i*.109;return [x+w*.5+(w*.51+1)*Math.sin(u),y+h*.5-(h*.54+1)*Math.cos(u)+Math.cos(2.2*u)*1.4]}),f,clr,3.1)
  }else if(kind==='box'){
   pos=trace([[x-1,y+1],[x+w*.48,y-2],[x+w+1,y],[x+w,y+h*.5],[x+w+2,y+h],[x+w*.5,y+h+1],[x-2,y+h],[x,y+h*.35],[x-1,y-2]],f,clr,3)
  }else if(kind==='write'){
   c.save();c.beginPath();c.rect(x-1,y-5,w*f+1,h+12);c.clip();
   const sz=Math.max(10,Math.min(h*.92,48));label(c,t,x+w/2,y+h*.49,sz,clr,w,ui,700,'center');c.restore();pos=[x+w*f,y+h*.7]
  }else if(kind==='note'){
   const reveal=cap(f*(a.accent?1.22:1));c.save();c.beginPath();c.rect(x-4,y-34,w*reveal+4,68);c.clip();
   label(c,t,x,y,a.sz,clr,504,a.font,a.weight);c.restore();pos=[x+w*reveal,y+6+6*Math.sin(f*39)];
   if(a.accent&&f>.82)pos=trace([[x,y+24],[x+w*.31,y+22],[x+w*.72,y+22],[x+w,y+24]],cap((f-.82)/.18),'#e97853',2.4)
  }
  if(f<1&&pos)hit=[...pos,kind==='hi'?'#e5ba01':clr]
 }
 return function draw(d,i,t,img){
  const sc=d.scenes[i];if(sc!==prev||img!==oldImg)base(d,i,sc,img);
  const f=t-sc.at;
  let sub=sc.sub[0]?.[1]||'';
  for(const row of sc.sub)if(f>=row[0])sub=row[1];
  if(sc.span-sc.dur>2&&f>sc.dur)sub='잠깐, 직접 풀어 보세요.     '+Math.ceil(sc.span-f);
  const vals=actors.map(a=>cap((f-a.start)/a.d));
  const key=vals.join('|')+sub;
  if(cache===key)return false;cache=key;hit=null;
  out.drawImage(bg,0,0);
  actors.forEach((a,j)=>{if(vals[j]>0)actor(a,a.kind==='note'?vals[j]:ease(vals[j]))});
  if(hit)stylus(...hit);
  label(out,sub,640,676,28,'#ffffff',1208,ui,600,'center');
  fill(out,'#38c4aa',0,629,1280*(i+cap(f/sc.span))/d.scenes.length,5);
  return true
 }
}
globalThis.InkBoard=board;
})();
