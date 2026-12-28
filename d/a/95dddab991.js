
(()=>{const box=document.getElementById('cscan');if(!box)return;
const {g,d,v,b:BD,w:WB,r:RC}=JSON.parse(document.getElementById('csdata').textContent),ZP=JSON.parse(document.getElementById('cszip').textContent);
const sel=box.querySelector('select'),out=document.querySelector('.csb'),top=box.querySelector('.cb-top'),stk=box.querySelector('.cb-st'),bt=[...box.querySelectorAll('.csn button')];
const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
const pc=(v,n=1)=>el('span',(v>0?'+':'')+v.toFixed(n)+'%',v>0?'up':v<0?'dn':'');
const won=v=>v.toLocaleString('ko-KR'),eok=v=>(v>0?'+':'')+won(Math.round(v))+'억';
const lab=s=>{const t=new Date(s+'T00:00');return (t.getMonth()+1)+'월 '+t.getDate()+'일 ('+'일월화수목금토'[t.getDay()]+')'};
const link=(u,t)=>{const a=el('a',t);if(/^https:\/\//.test(u)){a.href=u;a.target='_blank';a.rel='noopener'}return a};
const FR=[3,5,15,30,60,120],KP={3:170,5:130,15:100,30:90,60:60,120:40},CK=['강한 테마','+3~25% 상승','고가 근처(-3% 안)','시가보다 위','거래대금 충분','외국인·기관 둘 다 매수','테마 1~2일차','재료 확인'];
const GR={A:'회사 공시',B:'기사',C:'테마만, 확인된 새 소식 없음'};
d.forEach((x,i)=>sel.prepend(new Option(lab(x[0]),i)));
let k=d.length-1,cur=null,fr=matchMedia('(max-width:820px)').matches?60:0,ros=[],pb=null;
/* 분봉 */
const zc={};const zip=x=>zc[x]=zc[x]||(async()=>JSON.parse(await new Response(new Blob([Uint8Array.from(atob(ZP[x]),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text()))();
function dec(s,d,n){if(!s)return[];const L=s.split(';'),h=L[0].split(',');const u=+h[0];let p=+h[1],q=-1;return L.slice(1).map(t=>{const[g,o,hh,l,c,v]=t.split(',').map(Number);q+=g+1;const a=p+o,z=a+c;p=z;return[+d,540+q*n,a*u,(Math.max(a,z)+hh)*u,(Math.min(a,z)-l)*u,z*u,v]})}
function up(b,n){const o=[];let k=-1;for(const x of b){const t=540+Math.floor((x[1]-540)/n)*n;if(t!==k){o.push([x[0],t,...x.slice(2)]);k=t}else{const y=o[o.length-1];y[3]=Math.max(y[3],x[3]);y[4]=Math.min(y[4],x[4]);y[5]=x[5];y[6]+=x[6]}}return o}
async function bars(c,day){const D=+day.replaceAll('-',''),f={};for(const n of FR)f[n]={b:[]};for(const x of Object.keys(ZP).sort())if(+x<=D){const o=(await zip(x))[c];if(!o)continue;const a=dec(o[1],x,5);f[3].b.push(...dec(o[0],x,3));f[5].b.push(...a);for(const n of [15,30,60,120])f[n].b.push(...up(a,n))}for(const n of FR)f[n].b=f[n].b.slice(-KP[n]);return f}
/* 결론 */
function verdict(day,B){const z=v[day]||['','',[]],rest=z[0]==='쉬기',e=el('div',null,'cb-v '+(rest?'rest':z[2].length?'go':''));
 e.append(el('strong',lab(day)+' '+(rest?'종가베팅은 쉬기':z[2].length?'종가베팅 '+z[0]:'종가베팅 판정 기록 없음')));if(z[1])e.append(el('p',z[1]));
 if(z[2].length&&(!rest||z[2].some(x=>x[4]))){const p=el('p',rest?'점수만 넘었던 종목: ':'후보: ');z[2].forEach((x,i)=>p.append((i?', ':'')+x[0]+(x[4]?' (다음날 시가 '+x[2]+'%, 종가 '+x[3]+'%)':'')));e.append(p)}
 if(B){if(B.th.length){e.append(el('b','돈이 몰린 곳과 재료','cb-q'));const o=el('ol',null,'cb-o');for(const t of B.th.slice(0,3)){const l=el('li'),h=el('div');h.append(el('b',t.n+' '),el('b',t.ext==null?won(t.val)+'억':eok(t.ext),t.ext==null||t.ext>0?'up':'dn'),t.x!=null?' 평소의 '+t.x+'배':'',t.one>=50&&t.lead[0]?el('span',' · '+t.lead[0][1]+'에 '+t.one+'%','cb-w'):'');l.append(h,el('small',t.why&&t.why.why?t.why.why+(t.why.g==='C'?' (새 소식 확인 안 됨)':t.why.man?'':' (자동으로 고른 제목, 직접 확인)'):'재료 못 찾음'));o.append(l)}e.append(o)}
  const ix=el('div',null,'cb-ix');for(const [q,n] of [['KOSPI','코스피'],['KOSDAQ','코스닥']]){const m=B.mk[q];if(!m)continue;const b=el('div'),h=el('b',n+' ');if(m.chg!=null)h.append(pc(m.chg,2));b.append(h,el('br'));if(m.flow)['외국인','기관','개인'].forEach((x,i)=>{const s=el('span',x+' ');s.append(el('span',eok(m.flow[i]),m.flow[i]>0?'up':'dn'));b.append(s)});else b.append(el('span',k===d.length-1?'외국인·기관 수급 아직 없음':'이날 시장 수급은 기록해 두지 않음'));ix.append(b)}e.append(ix)}
 return e}
/* 쏠림 */
function theme(t,i,B){const e=el('div',null,'cb-t'+(i?'':' one'));e.append(el('h4',(i+1)+'위 '+t.n),el('span',t.ext==null?'거래대금 '+won(t.val)+'억':t.ext>0?'평소보다 '+eok(t.ext):'평소보다 돈이 늘지 않음','m'));
 const b=el('div',null,'cb-bar'),f=el('i');f.style.width=Math.max(4,t.p)+'%';b.append(f);e.append(b);
 e.append(el('p',[t.x!=null?'평소의 '+t.x+'배':'',t.all+'종목 중 '+t.hot+'종목이 3% 넘게 상승',t.lim?'상한가 '+t.lim:'',t.d+'일째'].filter(Boolean).join(' · ')));
 if(t.one>=50&&t.lead[0])e.append(el('p','⚠ '+t.lead[0][1]+' 한 종목에 돈의 '+t.one+'%가 몰림','cb-w'));
 const w=el('p');w.append(el('b','재료: '));if(t.why&&t.why.why){w.append(t.why.who?t.why.who+' ':'',link(t.why.url||'',t.why.why),' ('+(GR[t.why.g]||'확인 안 됨')+(t.why.man?'':', 제목 자동 선택')+')')}else w.append('확인된 소식을 못 찾았어요. 재료 없이 오른 것으로 보고 조심하세요.');e.append(w);
 const l=el('p');l.append(el('b','이끈 종목: '));t.lead.forEach((x,j)=>l.append(j?', ':'',x[1]+' ',pc(x[2])));e.append(l);
 const S=B.s.filter(x=>x.th.includes(t.n)&&x.fl),q=el('p');q.append(el('b','누가 샀나: '));if(S.length){const a=[0,1].map(j=>S.reduce((p,x)=>p+(x.fl[j]||0),0));q.append('외국인 ',el('span',eok(a[0]),Math.round(a[0])>0?'up':Math.round(a[0])<0?'dn':''),', 기관 ',el('span',eok(a[1]),Math.round(a[1])>0?'up':Math.round(a[1])<0?'dn':''),' (아래 목록 '+S.length+'종목 합계'+(S.some(x=>x.fl[3]==='증권사 집계')?', 증권사 집계라 바뀔 수 있음':'')+')')}else q.append('수급이 확인된 종목이 아직 없어요');e.append(q);return e}
/* 종목 */
async function detail(D,B,L){ros.forEach(x=>x.disconnect());ros=[];D.textContent='';const r=B.s.find(x=>x.c===cur);if(!r)return;
 const h=el('div',null,'pb-h');h.append(el('strong',r.n),el('small',r.c+' · '+(r.mk==='KOSPI'?'코스피':'코스닥')),el('span',won(r.cl)+'원 '+(r.chg>0?'+':'')+r.chg.toFixed(1)+'%',r.chg>=0?'pb-r':'pb-b'));D.append(h);
 if(r.m.warn)D.append(el('div','⚠ 거래소 경고: '+r.m.warn,'cb-bad'));if(r.m.bad)D.append(el('div','⚠ 나쁜 소식: '+r.m.bad,'cb-bad'));
 if(r.g)D.append(el('p',g[r.g][0]+': '+g[r.g][1],'pb-v'));
 const m=el('div',null,'pb-m');m.append(el('b','재료: '));if(r.m.why)m.append(link(r.m.url||'',r.m.why),' ('+(GR[r.m.g]||'확인 안 됨')+(r.m.man?'':', 제목 자동 선택')+')');else m.append('회사 공시나 구체적인 기사를 못 찾았어요.');D.append(m);
 const q=el('div',null,'pb-p');q.append(el('span','거래대금 '+won(Math.round(r.val))+'억'),el('span','고가에서 '+r.hi.toFixed(1)+'%'),el('span','20일선보다 '+(r.ext>0?'+':'')+r.ext.toFixed(0)+'%'));
 if(r.fl)['외국인','기관','개인'].forEach((x,i)=>{if(r.fl[i]!=null){const s=el('span',x+' ');s.append(el('b',eok(r.fl[i]),r.fl[i]>0?'pb-r':'pb-b'));q.append(s)}});q.append(el('small',r.fl?r.fl[3]+(r.fl[3]==='증권사 집계'?', 확정 전':''):'외국인·기관 수급 아직 없음'));
 if(r.nx){const s=el('b','다음날 시가 ');s.append(pc(r.nx[0]),', 종가 ',pc(r.nx[1]));q.append(s)}D.append(q);
 const u=el('ul',null,'pb-c');CK.forEach((t,i)=>u.append(el('li',(r.ck[i]==null?'? ':r.ck[i]?'✓ ':'✗ ')+t+(r.ck[i]==null?' 확인 전':''),r.ck[i]?'':'no')));D.append(u);
 const has=WB.includes(B.day),F=el('div',null,'cb-f');F.setAttribute('role','group');F.setAttribute('aria-label','분봉 고르기');
 for(const n of FR){const x=r.f&&r.f[n],b=el('button');b.type='button';b.disabled=!has;b.setAttribute('aria-pressed',fr===n);b.append(el('b',n+'분봉'));if(x&&x[0]!=null)b.append(el('span','지수보다 '+(x[0]>0?'강함':'약함'),x[0]>0?'pb-r':'pb-b'),el('span',(x[0]>0?'+':'')+x[0].toFixed(1)+'%p'+(x[2]==null?'':', '+Math.round(x[2])+'도')));else b.append(el('span','자료 부족'));b.onclick=()=>{fr=n;detail(D,B,L)};F.append(b)}D.append(F);
 if(!has){D.append(el('p','이날은 분봉 차트를 보관하지 않아요. 최근 '+WB.length+'거래일만 볼 수 있어요.'));return}
 const a=el('button','여섯 개 같이','cb-all');a.type='button';a.setAttribute('aria-pressed',!fr);a.onclick=()=>{fr=0;detail(D,B,L)};D.append(a);
 const K=el('div',null,'pb-k');for(const [c,t] of [['--pv','그날 평균단가'],['--pm','20봉 평균']]){const i=el('i');i.style.background='var('+c+')';K.append(i,t)}D.append(K);
 const G=el('div',null,'pb-ch'+(fr?' one':''));D.append(G);let f;try{f=await bars(r.c,B.day)}catch(e){G.append(el('p','이 브라우저에서는 분봉을 열 수 없어요. 브라우저를 최신으로 바꿔 주세요.'));return}
 if(!G.isConnected||cur!==r.c)return;pb=pb||PB(box.querySelector('.cb-pb'));const R={n:r.n,cur:r.cl,ev:[],full:true,f};
 for(const n of fr?[fr]:FR){const b=el('div',null,'pb-x'),x=r.f&&r.f[n];b.append(el('h4',n+'분봉'),el('p',x?[x[1]==null?'':'RSI '+Math.round(x[1]),'시장 '+(x[4]?'강함':'약함')].filter(Boolean).join(' · '):''));const w=el('div',null,'pb-w');b.append(w);G.append(b);if(f[n].b.length)ros.push(pb.chart(w,R,n));else w.append('분봉이 없어요.')}}
function stocks(B){stk.textContent='';if(!B||!B.s.length)return;stk.append(el('h3','볼 순서와 분봉','cb-h'),el('p','조건 8개 중 맞은 개수 순서예요. 살 종목이 아니라 차트를 먼저 볼 순서예요. 지금까지 종가베팅은 '+RC[0]+'건 가운데 성공 '+RC[1]+', 실패 '+RC[2]+', 본전 '+RC[3]+'이라 후보가 나와도 소액만 봐요. '+B.src+' 기준.'));
 const W=el('div',null,'pb-g'),L=el('div',null,'pb-l'),D=el('div',null,'pb-d cb-d');L.setAttribute('role','group');L.setAttribute('aria-label','종목 고르기');W.append(L,D);stk.append(W);if(!B.s.some(x=>x.c===cur))cur=B.s[0].c;
 for(const r of B.s){const b=el('button');b.type='button';b.setAttribute('aria-pressed',r.c===cur);b.append(el('b',r.n),el('b',(r.chg>0?'+':'')+r.chg.toFixed(1)+'%',r.chg>=0?'pb-r':'pb-b'),el('small',(r.th.join(', ')||'테마 없음')+' · 재료 '+(r.m.g==='A'?'공시':r.m.g==='B'?'기사':r.m.g==='C'?'테마':'못 찾음')),el('span',r.m.warn||r.m.bad?'⚠ '+(r.m.warn?'경고':'나쁜 소식'):r.g?g[r.g][0]:r.sc+'/8','pb-s'));
  b.onclick=()=>{cur=r.c;for(const x of L.children)x.setAttribute('aria-pressed',x===b);detail(D,B,L)};L.append(b)}detail(D,B,L)}
/* 표 */
function table(){if(!out)return;out.textContent='';
 const [day,basis,th,rows,n]=d[k];
 out.append(el('p',lab(day)+' '+(basis==='종가'?'종가':basis+' 가격')+' 기준, '+n.reduce((a,b)=>a+b)+'종목. '+(th.length?'강한 테마(+10% 종목 수): '+th.map(x=>x[0]+' '+x[1]).join(', '):'강한 테마 없음')));
 g.forEach(([name,why],i)=>{const r=rows.filter(x=>x[0]===i);
  const h=el('h3',name);h.append(el('small',n[i]+'종목'+(n[i]>r.length?' 중 거래대금 상위 '+r.length:'')));out.append(h,el('p',why));if(!r.length)return;
  const w=el('div',null,'tw'),t=el('table',null,'cst'),hr=t.createTHead().insertRow(),b=t.createTBody();
  for(const c of ['종목','가격','위치','거래대금','다음날'])hr.append(el('th',c));
  for(const x of r){const tr=b.insertRow();let c=tr.insertCell();c.append(x[1],el('small',x[2]));
   c=tr.insertCell();c.append(won(x[3]));let s=el('small');s.append(pc(x[4]));c.append(s);
   c=tr.insertCell();c.append(el('small','고가 '+x[5].toFixed(1)+'%'),el('small','20일선 '+(x[6]>0?'+':'')+x[6].toFixed(0)+'%'));
   tr.insertCell().textContent=won(x[7])+'억';
   c=tr.insertCell();if(x.length>8){for(const [n,v] of [['시',x[8]],['종',x[9]]]){s=el('small',n+' ');s.append(pc(v));c.append(s)}}else c.textContent='-'}
  w.append(t);out.append(w)})}
function draw(){sel.value=k;bt[0].disabled=!k;bt[1].disabled=k===d.length-1;const day=d[k][0],B=BD[day];top.textContent='';top.append(verdict(day,B));
 if(B&&B.th.length){top.append(el('h3','돈이 몰린 곳','cb-h'),el('p',B.base>=3?'막대가 길수록 쏠림이 강해요. 평소(직전 '+B.base+'거래일 평균)보다 더 들어온 돈에, 같은 테마가 얼마나 같이 올랐는지를 곱해서 순서를 정했어요.':'이날은 비교할 앞 날짜가 모자라 거래대금으로만 순서를 정했어요.'));const w=el('div',null,'cb-th');B.th.slice(0,3).forEach((t,i)=>w.append(theme(t,i,B)));top.append(w);
  if(B.th.length>3){const m=el('details',null,'cb-more');m.append(el('summary','4위부터 더 보기: '+B.th.slice(3).map(t=>t.n).join(', ')));const q=el('div',null,'cb-th');B.th.slice(3).forEach((t,i)=>q.append(theme(t,i+3,B)));m.append(q);top.append(m)}}
 else top.append(el('p','이 날짜는 쏠림과 분봉 자료가 없어요. 아래 표만 볼 수 있어요.'));stocks(B);table()}
sel.addEventListener('change',()=>{k=+sel.value;draw()});
for(const x of bt)x.addEventListener('click',()=>{k+=+x.dataset.s;draw()});
const re=()=>{if(ros.length)stocks(BD[d[k][0]])};matchMedia('(prefers-color-scheme:dark)').addEventListener('change',re);new MutationObserver(re).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
draw()})();
