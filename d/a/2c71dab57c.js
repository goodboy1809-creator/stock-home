
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=(c.closest('table').rows[0].cells[i]?.textContent||'').replace(/[▲▼]/g,'')}}).observe(document,{childList:true,subtree:true});

addEventListener('DOMContentLoaded',()=>{
 const all=(s,r=document)=>[...r.querySelectorAll(s)],pages=all('.page'),gs=all('.m1b[data-g]'),subs=all('.m2'),root=document.documentElement;
 const phone=matchMedia('(max-width:699px)');
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 /* ---- 비슷한 화면 합치기(12/31 "페이지마다 보는곳이 달라서 헷갈려"): 다른 화면의 내용을 한 화면의 '볼 종목과 차트' 안으로 옮기고 단추로 바꿔 본다.
    글은 그대로 만들어지므로 목록만 바꾸는 도구와 날짜별 저장이 전처럼 돈다. 원래 화면은 메뉴에서만 숨기고 '지난 날짜 보기'로 연다. 되돌리기: MERGE 를 [] 로 ---- */
 const MERGE=[['세력주 TOP10',/^볼 종목과 차트/,'물량 단계',[['매물대·손바뀜',/^오늘 종목과/,'위가 가벼운 종목'],['세력 추정',/^세력 추정 종목/,'큰손 평균가']]]];
 const h2=s=>s.querySelector('h2')?.textContent.trim()||'',byName=n=>pages.find(p=>p.querySelector('.pt')?.textContent===n);
 for(const[to,spot,first,from]of MERGE){try{const P=byName(to),S=P&&all('.band',P).find(s=>spot.test(h2(s)));if(!S)continue;
  const V=[],home=el('div');home.append(...[...S.children].slice(1));V.push([first,home]);
  for(const[n,main,label]of from){const p=byName(n),B=p&&all('.band',p),M=B&&B.find(s=>main.test(h2(s)));if(!M)continue;
   const box=el('div'),D=el('details','mgd');D.append(el('summary','','읽는 법과 과거 성적'));
   for(const s of B){const h=s.querySelector('h2'),t=h2(s),w=el('div');h.remove();w.id=s.id;w.append(...s.childNodes);if(s===M)box.prepend(w);else D.append(el('h3','',t),w);s.remove()}
   const old=el('button','mgo','지난 날짜 보기');old.type='button';old.addEventListener('click',()=>pick(p.id));box.append(D,old);
   p.querySelector('.jump')?.remove();p.dataset.fp='1';const k=el('p','mgn','지금 목록은 '+to+' 화면으로 옮겼어요. 여기서는 위에서 날짜를 골라 지난 화면을 봐요. '),bk=el('button','mgo','지금 목록 보기');bk.type='button';bk.addEventListener('click',()=>pick(P.id));p.append(k,bk);
   for(const b of all('.pg[data-p="'+p.id+'"]')){b.hidden=true;const mi=b.closest('.mi');if(mi&&all('.pg:not([hidden])',mi).length===1)mi.classList.add('one')}
   V.push([label,box])}
  if(V.length<2){S.append(...home.childNodes);continue}
  const T=el('div','mgt');T.setAttribute('role','group');T.setAttribute('aria-label','보는 방법 고르기');S.append(T);
  const sel=k=>V.forEach(([,d],i)=>{d.hidden=i!==k;T.children[i].setAttribute('aria-pressed',i===k);if(i===k)dispatchEvent(new Event('resize'))});
  V.forEach(([t,d],i)=>{const b=el('button','',t);b.type='button';b.addEventListener('click',()=>sel(i));T.append(b);S.append(d)});sel(0)}catch(e){console.error('화면 합치기',to,e)}}
 /* ---- 모든 화면에 같은 모양 입히기 ---- */
 const VERDICT=/^(결론|지금 제 결론|한눈에|지금 할 일|먼저 알아둘 것|세 가지만|규칙$|사는 조건|상한가 가는 공식|시가베팅 아침 점검)/,FOLD=/한계|믿을 수 있는 범위|방법은 믿을|추정 방법|찾은 방법|판정 방법|어떻게 셌나|왜 이렇게 정했나|아직 확인되지|나눈 기준/;
 const TONE={'🟢':'go','🔴':'sell','⏳':'wait'};
 function label(li){                      // '🟢 살 것: 없음' → 색 이름표 + 글
  const n=li.firstChild;if(!n||n.nodeType!==3)return false;
  const m=n.data.match(/^\s*(\p{Extended_Pictographic}\uFE0F?\s*)?([^:.—]{1,24}):\s+/u);if(!m)return false;
  n.data=n.data.slice(m[0].length);li.prepend(el('b','lb '+(TONE[(m[1]||'').trim()]||''),m[2].trim()),' ');return true}
 function labels(ul){let k=0;for(const li of ul.children)if(label(li))k++;if(k)ul.classList.add('lbs')}
 function buy(ul){const li=[...ul.children].find(x=>/^살 것/.test(x.querySelector('.lb')?.textContent||''));if(!li)return '';
  return /^.{0,14}없음/.test(li.textContent.replace(/^\s*살 것\s*/,''))?'살 것 없음':'살 것 있음'}
 const lead=li=>{const s=li.firstElementChild;return s&&s.tagName==='STRONG'&&!(li.firstChild.nodeType===3&&li.firstChild.data.trim())?s:null};
 function verdict(sec){
  const h=sec.querySelector('h2'),ul=[...sec.children].find(x=>x.tagName==='UL'),src=h.querySelector('.when');if(!ul)return;
  sec.classList.add('vd');ul.classList.add('vl');
  if(src){labels(ul);ul.classList.remove('lbs');const b=buy(ul);src.classList.add('hid2');h.prepend(el('span','',src.textContent.replace(' · ',' ')+(b?', '+b:' 결론')));for(const n of [...h.childNodes])if(n.nodeType===3)n.remove();return}
  const f=ul.firstElementChild,s=f&&lead(f);if(!s||!/^(결론|지금 제|먼저|상한가)/.test(h.textContent))return;   // 첫 줄을 큰 제목으로
  let t=s.textContent.trim();s.remove();const p=el('p','vs');p.append(...f.childNodes);
  const n=p.firstChild,m=/:$/.test(t)&&n?.nodeType===3&&n.data.match(/^\s*(.+?\S)\.(\s|$)/);if(m){t+=' '+m[1];n.data=n.data.slice(m[0].length)}   // '사기 좋은 폭:' 처럼 끝나면 뒤 문장까지
  h.textContent=t.replace(/[.:]$/,'');
  if(p.textContent.trim())h.after(p);f.remove();if(!ul.children.length)ul.remove()}
 function cards(r){
  for(const ul of all('ul:not([class])',r)){
   if(ul.closest('.card,.gt,details,.iab,.tw,.rsp,.lessons')||ul.children.length<2)continue;
   if([...ul.children].every(lead)){ul.classList.add('kv');for(const li of ul.children){const s=lead(li);if(!s.children.length)s.textContent=s.textContent.replace(/:\s*$/,'');const n=s.nextSibling;if(n?.nodeType===3)n.data=n.data.replace(/^\s*:\s*/,' ')}}}
  for(const c of all('.rsp',r)){const p=c.previousElementSibling;if(p&&p.classList.contains('rsg2'))p.append(c);
   else if(c.nextElementSibling?.classList.contains('rsp')&&!c.parentElement.classList.contains('rsg2')){const g=el('div','rsg2');c.before(g);g.append(c)}}}
 window.homeDress=r=>{for(const h of all('.dn-h,p',r))if(/^한눈에$/.test(h.textContent.trim())&&h.nextElementSibling?.tagName==='UL')labels(h.nextElementSibling)};
 function unfold(s,on){s.classList.toggle('op',on);s.querySelector('h2 button').setAttribute('aria-expanded',on)}
 for(const m of subs)for(const mi of all('.mi',m)){const bs0=all('.pg',mi),bs=bs0.filter(b=>!b.hidden);
  for(const b of bs0){const pg=document.getElementById(b.dataset.p);if(!pg)continue;
   pg.classList.add([...m.classList].find(c=>/^mc\d/.test(c)));
   if(bs.length>1&&!b.hidden){const t=el('nav','tabs');t.setAttribute('aria-label',mi.querySelector('.mh').textContent+' 안의 화면');
    for(const x of bs){const y=el('button','',x.textContent);y.type='button';if(x===b)y.setAttribute('aria-current','page');else y.addEventListener('click',()=>pick(x.dataset.p));t.append(y)}
    const h=pg.querySelector('.ph');(h.querySelector('.pw')||h.querySelector('.pt')).after(t)}}}
 for(const pg of pages.slice(1)){try{
  const S=all('.band',pg),name=s=>s.querySelector('h2')?.textContent.trim()||'';
  if(S[0]?.querySelector('.iarc'))S[0].classList.add('pck');
  for(const s of S)if(FOLD.test(name(s))&&!s.querySelector('canvas,script')){const h=s.querySelector('h2'),b=el('button');b.type='button';b.append(...h.childNodes);h.append(b);s.classList.add('fold');unfold(s,false);b.addEventListener('click',()=>unfold(s,!s.classList.contains('op')))}
  let v=S.filter(s=>VERDICT.test(name(s))&&!s.classList.contains('fold')&&!s.querySelector('.pb'));
  const rep=v.filter(s=>s.querySelector('h2 .when'));v=rep.length?rep:v.slice(0,1);
  for(const s of v){if(!rep.length&&s!==S[0])S[0].before(s);verdict(s)}
  const J=pg.querySelector('.jump');if(J){for(const a of all('a',J)){const s=document.getElementById(a.hash.slice(1));if(s&&(s.matches('.vd,.pck')))a.remove()}if(J.children.length<2)J.remove()}
  cards(pg);all('.dnb',pg).forEach(homeDress)}catch(e){console.error('모양 입히기',pg.id,e)}}
 for(const ul of all('.big3>ul')){labels(ul);ul.classList.remove('lbs')}
 /* ---- 메뉴 ---- */
 let cur='';
 const own=()=>subs.find(m=>m.querySelector('[data-p="'+cur+'"]'));
 function open(id){                       // 휴대폰에서 펼친 묶음. id 가 없으면 닫기
  for(const m of subs)m.classList.toggle('open',m.id===id);
  for(const b of gs)b.setAttribute('aria-expanded',b.dataset.g===id);
  root.classList.toggle('menu',!!id&&phone.matches)}
 function row(m){                         // 넓은 화면에서 보이는 세부 메뉴 줄
  m=m||own()||subs[0];
  for(const x of subs){x.classList.toggle('cur',x===m);x.classList.remove('pick')}}
 function mark(id){for(const b of all('.m1b'))b.classList.toggle('on',b.dataset.g?b.dataset.g===id:b.dataset.p===cur)}
 function show(id,keep){
  cur=id;root.classList.toggle('athome',id===pages[0].id);
  for(const p of pages)p.classList.toggle('on',p.id===id);
  for(const b of all('.pg'))b.classList.toggle('on',b.dataset.p===id);
  for(const m of all('.mi'))m.classList.toggle('on',!!m.querySelector('.pg.on'));
  open('');row();mark(own()?.id);
  for(const t of all('#'+id+' .tabs')){const a=t.querySelector('[aria-current]');t.scrollLeft=a.offsetLeft-t.offsetLeft-16}
  if(!keep)scrollTo(0,0)}
 function pick(id){show(id);history.replaceState(null,'','#'+id)}
 function go(id,smooth){                  // #p번호(메뉴) 또는 #s번호(카드)로 가기
  const t=id&&document.getElementById(id),pg=t&&t.closest('.page');
  if(!pg)return false;
  if(pg.id!==cur)show(pg.id,t!==pg);
  if(t.classList.contains('fold'))unfold(t,true);
  if(t.hidden){const s=pg.querySelector('.iarc select');if(s){s.selectedIndex=0;s.dispatchEvent(new Event('change'))}}   // 지난 날짜를 보고 있었으면 최신으로
  if(t!==pg)t.scrollIntoView({behavior:smooth&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'auto',block:'start'});
  return true}
 for(const b of all('.pg:not(a),.mh:not(a)'))b.addEventListener('click',()=>pick(b.dataset.p));
 for(const b of gs)b.addEventListener('click',()=>{
  const m=document.getElementById(b.dataset.g);
  if(phone.matches)open(b.getAttribute('aria-expanded')==='true'?'':b.dataset.g);
  else pick(m.querySelector('.pg').dataset.p)});
 document.querySelector('.veil').addEventListener('click',()=>open(''));
 addEventListener('keydown',e=>{if(e.key==='Escape')open('')});
 phone.addEventListener('change',()=>{open('');row();mark(own()?.id)});
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&go(a.getAttribute('href').slice(1),true))e.preventDefault()});
 addEventListener('hashchange',()=>go(location.hash.slice(1)));
 if(!go(location.hash.slice(1)))show(pages[0].id);
});

/* ===== 1면(front_page.py) ===== */
addEventListener('DOMContentLoaded',()=>{
 const A=(s,r=document)=>[...r.querySelectorAll(s)],E=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...k.filter(x=>x!=null));return e};
 const X=e=>e?e.textContent.replace(/\s+/g,' ').trim():'',N=s=>parseFloat(String(s).replace(/[,+%\s]/g,'')),W=n=>n.toLocaleString('ko-KR'),S=v=>(v>0?'+':'')+v,ud=v=>v>0?'u':v<0?'d':'';
 const page=n=>A('.page').find(p=>X(p.querySelector('.pt'))===n);
 const band=(pg,re)=>A('.band',pg).find(b=>re.test(X(b.querySelector('h2'))));
 const txt=pg=>{let t='';if(!pg)return t;for(const b of pg.matches?.('.band')?[pg]:A('.band:not(.pck)',pg))for(const e of A('h2,h3,p,li,td,summary',b))t+=X(e)+'\n';return t};
 const rows=(b,i=0)=>b?A('table',b)[i]?A('tbody tr',A('table',b)[i]).map(r=>[...r.cells].map(X)):[]:[];
 const cut=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s,first=(s,re)=>(s.match(re)||[])[1];
 const day=s=>first(s,/(\d+월 \d+일)/);
 /* --- 그림 --- */
 const fx=(d,xs)=>{d.fpx=xs;return d};   // 틀(home_frame.py)이 종목 줄을 만들 때 쓰는 자료
 const P=(t,g,n)=>{const d=E('div','fp-p');if(t)d.append(E('p','',t));d.append(g);if(n)d.append(E('p','n',n));return d};
 const svg=(vb,h,al)=>{const d=E('div');d.innerHTML='<svg viewBox="0 0 '+vb+'" role="img" aria-label="'+al+'">'+h+'</svg>';return d.firstChild};
 const lv=v=>{const a=Math.abs(v),c=v>0?'u':'d';return v?c+(a>=10?3:a>=2?2:1):''};
 function tiles(t,xs,o={}){xs=xs.filter(x=>x);if(!xs.length)return null;const g=E('div','fp-t');if(o.m)g.style.setProperty('--m',o.m);
  for(const x of xs){const c=E(x.h?'a':'div',x.c!=null?x.c:lv(x.v||0),E('span','',x.n),x.b!=null?E('b','',x.b):x.v!=null?E('b','',S(x.v)+'%'):null,x.s?E('small','',x.s):null);if(x.h)c.href=x.h;if(x.w)c.style.setProperty('--w',x.w);g.append(c)}return fx(P(t,g,o.n),xs)}
 function bars(t,xs,o={}){xs=xs.filter(x=>x&&!isNaN(x.v));if(!xs.length)return null;const lo=Math.min(0,...xs.map(x=>x.v)),hi=Math.max(o.max||0,...xs.map(x=>x.v)),pad=o.pad||30;
  const L=lo<0?pad:0,R=hi>0?pad:0,sp=(hi-lo)||1,z=L+(-lo/sp)*(100-L-R),g=E('div','fp-r');
  for(const x of xs){const w=Math.max(1,Math.abs(x.v)/sp*(100-L-R)),d=E('div'),i=E('i',x.c||ud(x.v)),b=E('b',o.plain?'':ud(x.v),x.b||S(x.v)+'%');
   if(x.v<0){i.style.right=100-z+'%';b.style.right=100-z+w+'%'}else{i.style.left=z+'%';b.style.left=z+w+'%'}i.style.width=w+'%';d.append(i,b);if(lo<0&&hi>0){const u=E('u');u.style.left='calc('+z+'% - 1px)';d.append(u)}g.append(E('span','',x.n),d)}
  return fx(P(t,g,o.n),xs)}
 function dots(t,xs,o={}){const g=E('div','fp-o'+(xs.length===1?' fp-o1':''));for(const x of xs){const m=E('div','fp-og'),k=Math.round(x.v);for(let i=0;i<100;i++)m.append(E('i',i<k?x.c||'c':''));g.append(E('div','',E('p','',E('b','',W(x.v)+'%'),E('br'),x.n),m))}return P(t,g,o.n)}
 function funnel(t,xs){xs=xs.filter(x=>x&&x.v!=null&&!isNaN(x.v));if(xs.length<2)return null;const g=E('div','fp-f');xs.forEach((x,i)=>{const d=E('div','',E('span','',x.n),E('b','',W(x.v)+(x.k||'개'))),l=i===xs.length-1;d.style.setProperty('--w',100-i*(56/(xs.length-1))+'%');d.style.setProperty('--a',l?'100%':i*12+'%');d.style.setProperty('--c',l?'#fff':'var(--ink)');g.append(d)});return P(t,g)}
 function stack(t,xs,n){xs=xs.filter(x=>x&&x.v>0);if(!xs.length)return null;const mx=Math.max(...xs.map(x=>x.v)),g=E('div','fp-k');for(const x of xs){const d=E('div',x.c,E('b','',W(x.v)),x.n);d.style.setProperty('--w',Math.max(x.v,mx*.22));g.append(d)}return P(t,g,n)}
 function cols(t,xs){xs=xs.filter(x=>x&&x.i);if(!xs.length)return null;return P(t,E('div','fp-c',...xs.map(x=>E('div',x.c,E('b','',x.n),E('span','',x.i)))))}
 function strip(t,xs,n){return xs.length?P(t,E('div','fp-y',...xs.map(x=>E('div',x.c||'',E('b','',x.n),x.t))),n):null}
 function seg(t,xs){return P(t,E('div','fp-g',...xs.map(x=>E('div',x.on?'on':'',E('time','',x.n),E('i'),E('span','',x.t)))))}
 function list(t,xs,n){xs=xs.filter(x=>x);return xs.length?fx(P(t,E('div','fp-a',...xs.map((x,i)=>{const o=typeof x==='string'?{n:x}:x,e=E(o.h?'a':'span','',n?E('i','',i+1):null,o.n);if(o.h)e.href=o.h;return e}))),n||xs.some(x=>x.h)?null:xs.map(x=>typeof x==='string'?{n:x}:x)):null}
 function zone(t,xs,n){xs=xs.filter(x=>x&&(x.now||x.w)&&x.lo);if(!xs.length)return null;if(window.homeFrame){const d=fx(P(t,E('i')),xs);d.classList.add('fp-pz');return d}const g=E('div','fp-z');
  for(const x of xs.slice(0,4)){const p=[x.now,x.lo,x.hi,x.stop,x.tgt].filter(v=>v),a=Math.min(...p),b=Math.max(...p),q=(b-a)*.06||1,at=v=>(v-a+q)/(b-a+2*q)*100+'%';
   const T=E('div','fp-zt'),z=E('i'),u=E('u');z.style.left=at(x.lo);z.style.right='calc(100% - '+at(x.hi)+')';u.style.left=at(x.now);T.append(z);
   if(x.stop){const s=E('s');s.style.left=at(x.stop);T.append(s)}if(x.tgt){const s=E('s','t');s.style.left=at(x.tgt);T.append(s)}T.append(u);
   const w=x.w?'기다리는 값':'살 자리',st=()=>x.now>x.hi?[((1-x.hi/x.now)*100).toFixed(1)+'% 내리면 '+w,'u']:x.now<x.lo?[x.o?'살 가격보다 아래':w+(x.w?'보다 아래':' 아래'),'d']:[x.w?'기다리던 값이에요':'살 자리 안','k'];
   const hd=()=>{const s=st();return E('p','',E('strong','',x.n,E('small','',(x.c?' 마지막 종가 ':' 지금 ')+W(x.now))),E('b',s[1],s[0]))},no=!x.now,q0=no?E('p',''):hd(),bx=E('div','',q0,T,E('p','',...[x.stop&&'손절 '+W(x.stop),(x.w?'기다리는 값 ':'살 때 ')+W(x.lo)+(x.hi!==x.lo?'~'+W(x.hi):''),x.tgt&&'익절 '+W(x.tgt)].filter(s=>s).map(s=>E('small','',s))));if(no){bx.hidden=true;x.c=1}g.append(bx);
   if(window.zoneChart)zoneChart(T,x,()=>{if(no){q0.replaceWith(hd());bx.hidden=false}const f=g.parentElement;if(f&&!f.querySelector('.zc-k')){const e=f.querySelector('.n');g.after(zoneLegend());if(e)e.textContent=(n?n.replace(/파란 선은 손절, 빨간 선은 (익절|1차 목표)(이에요|예요)\.?/,''):'')+' 저항선·지지선은 최근 120일에 주가가 멈췄던 값, 매물대는 그동안 거래된 양으로 어림한 거예요. 꼭 그 값에서 멈춘다는 뜻은 아니에요.'}}).catch(()=>{})}
  if(xs.every(x=>x.w&&!x.now)&&!window.bcxSrc)return null;const d=P(t,g,n||'초록이 살 가격, 검은 점이 지금 가격이에요.');d.classList.add('fp-pz');return d}
 function flow(t,s){const m=s.match(/개인 ([+-][\d,]+)억? · 외국인 ([+-][\d,]+)억? · 기관 ([+-][\d,]+)/);if(!m)return null;
  return bars(t,['개인','외국인','기관'].map((n,i)=>({n:n+' '+(N(m[i+1])>0?'+':'')+W(N(m[i+1]))+'억',v:N(m[i+1]),b:' '})),{pad:2})}
 function mk(s){const g=t=>t.match(/코스피[가]? ?([\d,]+)[이가으로]*,? 120일 평균(?:인)? ([\d,]+)/);const m=g(s||'')||g(txt(page('급등 검색')||E('i')));return m?{k:N(m[1]),a:N(m[2])}:null}
 function line(m){if(!m)return null;const up=m.k>=m.a,p=Math.abs((m.k/m.a-1)*100).toFixed(0);
  const y=up?34:92;                      // 기준선은 가운데, 공은 위나 아래
  return P(null,svg('360 128','<rect x="0" y="0" width="360" height="62" rx="10" fill="'+(up?'#2f9a5b':'#2f9a5b22')+'"/><rect x="0" y="66" width="360" height="62" rx="10" fill="'+(up?'#d62c2c1c':'#d62c2c2e')+'"/>'
   +'<text x="14" y="27" font-size="15"'+(up?' style="fill:#fff"':'')+'>사는 때</text><text x="14" y="117" font-size="15">조심할 때</text><path d="M0 64H360" stroke="currentColor" stroke-width="3" stroke-dasharray="8 6"/>'
   +'<text x="346" y="52" text-anchor="end" font-size="15"'+(up?' style="fill:#fff"':'')+'>기준선 '+W(m.a)+'</text><circle cx="128" cy="'+y+'" r="15" fill="'+(up?'#fff':'#d62c2c')+'"/><text x="152" y="'+(y+8)+'" font-size="22" font-weight="800"'+(up?' style="fill:#fff"':'')+'>코스피 '+W(m.k)+'</text>','코스피 '+W(m.k)+', 기준선 '+W(m.a)),
   '기준선(최근 120일 평균)보다 '+p+'% '+(up?'위예요.':'아래예요.'))}
 const zones=s=>{const o=[],re=/([가-힣A-Za-z&]{2,14})(?: 어제)? ([\d,]{4,}) (?:=|→) (?:살 자리 안\()?([\d,]{4,})~([\d,]{4,})/g;let m;while(m=re.exec(s))if(!o.some(x=>x.n===m[1]))o.push({n:m[1],now:N(m[2]),lo:N(m[3]),hi:N(m[4])});
  const add=(n,p,w)=>{if(!o.some(x=>x.n===n))o.push({n,now:p,lo:w,hi:w,w:1})};for(const m of s.matchAll(/([가-힣A-Za-z&]{2,14}) ([\d,]{4,})\(([\d,]{4,}) 기다림\)/g))add(m[1],N(m[2]),N(m[3]));
  for(const l of s.split('\n')){const m=l.match(/가격 기다림(?:\([^)]*\)|\))?: ?(.+)/);if(m)for(const p of m[1].split(' · ')){const q=p.match(/^([가-힣A-Za-z&]{2,14}) ([\d,]{4,})\.?$/);if(q)add(q[1],0,N(q[2]))}}return o};
 const themes=s=>{const m=s.match(/강한 테마\(\+10% 종목 수\): ?(.+)/);if(!m)return [];const o=[],re=/([가-힣A-Za-z0-9 \/·]+?) (\d+)(?=\(|,|$)/g,flat=m[1].replace(/\([^)]*\)/g,'()').replace(/ · /g,', ');for(const p of flat.split(/, /)){const q=p.match(/^(.+?) (\d+)(?:\(|\.|$)/);if(q)o.push({n:q[1],v:+q[2]})}return o};
 const themeTiles=(t,xs)=>tiles(t,xs.slice(0,6).map(x=>({n:x.n,b:x.v+'종목',c:x.v>=8?'u3':x.v>=5?'u2':'u1',w:x.v})),{m:'30%'});
 function idx(t,pg,ns){const o=[],T=now(pg,txt(pg)),R=A('tr',pg).filter(r=>!r.closest('.pck')&&r.cells.length>1).map(r=>[...r.cells].map(X));
  for(const [re,n] of ns){let v,b;const r=R.find(r=>re.test(r[0])&&/[+-]?[\d.]+%/.test(r.slice(1).join(' ')));
   if(r){const m=r.slice(1).join(' ').match(/([\d,.]+)\s*\(?([+-]?[\d.]+)%/);if(m){b=m[1];v=N(m[2])}}
   else{const m=T.match(new RegExp(re.source.replace(/^\^/,'')+' ([\\d,.]{4,}) ?\\(([+-]?[\\d.]+)%'));if(m){b=m[1];v=N(m[2])}}
   if(v!=null)o.push({n,v,s:b})}
  return o.length?tiles(t,o,{m:o.length>3?'44%':'30%'}):null}
 const KR=[[/^코스피/,'코스피'],[/^코스닥/,'코스닥']];
 const now=(pg,T)=>{const d=X(pg.querySelector('.band.vd .when')).match(/(\d+)월 (\d+)일/);return d?T.split('\n').filter(l=>{const m=l.match(/^(\d+)\/(\d+):/);return !m||+m[1]===+d[1]&&+m[2]===+d[2]}).join('\n'):T};   // '12/29: …'처럼 다른 날 줄은 뺀다
 const today=pg=>now(pg,A('.band:not(.pck)',pg).map(txt1).join('\n')),txt1=b=>A('h2,li,p',b).map(X).join('\n');
 function buy(pg){const li=A('.lb',pg).find(b=>/^(오늘 |다음 거래일 |내일 )?살 (것|후보)/.test(X(b)));if(!li)return null;const t=X(li.parentElement).slice(X(li).length).trim();return /^.{0,14}없음/.test(t)?false:true}
 const low=m=>!!m&&m.k<m.a,rest=m=>low(m)?'코스피가 기준선 아래라 힘 있는 후보만 절반 금액으로 사요':'',only=m=>low(m)?'코스피가 기준선 아래라 여기 종목은 기록만 해요':'';
 // 약한 장 규칙(12/31 사용자가 고름): '힘 있는 후보' 줄에 살 가격이 있으면 그 종목만 평소 금액의 절반
 const cand=c=>{const li=A('li',c).find(x=>/힘 있는 후보/.test(X(x).slice(0,14)));return li?zones(X(li)):[]},HALF='힘 있는 후보만 절반 금액',
  half=(cs,P=plans())=>(cs=cs.map(x=>({...x,...(P.get(x.n)||{})}))).some(x=>x.now>=x.lo&&x.now<=x.hi)?{v:HALF,s:'코스피가 기준선 아래예요. 살 가격 안일 때만 사고, 다른 종목은 기록만 해요'}:{v:'가격을 기다려요',s:cs.map(x=>x.n).join(', ')+' 값이 살 가격까지 내려오면 절반 금액만 사요'};
 /* --- 화면별 1면 --- */
 const report=(pg,o={})=>{const vd=pg.querySelector('.band.vd'),T=today(pg);if(!vd)return null;const b=buy(pg),d=X(vd.querySelector('.when')).replace(' · ',' '),k=T.match(/코스피 [\d,.]+ ?\(([+-][\d.]+)%/),q=T.match(/코스닥 [\d,.]+ ?\(([+-][\d.]+)%/);
  let v,s,l;const mv=k&&q?(N(k[1])>0&&N(q[1])>0?'둘 다 올랐어요':N(k[1])<0&&N(q[1])<0?'둘 다 내렸어요':N(q[1])>0?'코스닥만 올랐어요':'코스피만 올랐어요'):'';
  if(b===null){if(!mv)return null;v=mv;s='코스피 '+k[1]+'%, 코스닥 '+q[1]+'%'}else{v=b?'살 것 있어요':'살 것 없어요';l=b?'go':'stop';s=b?'살 가격과 손절가는 바로 아래에 있어요':o.am?'정한 가격이 올 때까지 기다려요':mv?mv.replace('둘 다','코스피와 코스닥 둘 다'):'정한 가격이 올 때까지 기다려요'}
  const cs=cand(vd);if(b!==null&&cs.length&&low(mk(''))){({v,s}=half(cs));l='wait'}
  return {d,v,s,l,p:[o.idx?idx(o.t,pg,o.idx):null,idx('시장',pg,KR),o.fl?flow('코스피를 누가 샀나',T):null,themeTiles('강했던 테마',themes(T)),zone('살 가격을 정해 둔 종목',zones(T))].slice(0,5)}};
 const FP={
 '홈':pg=>{const c=pg.querySelector('.card.big3');if(!c)return null;const b=buy(c),m=mk(),K=A('.kp',pg).map(x=>[X(x.querySelector('span')?.firstChild&&E('i','',x.querySelector('span').firstChild.textContent)),X(x.querySelector('i')),X(x.querySelector('b'))]),g=n=>{const r=K.find(r=>r[0]===n&&/%$/.test(r[1]));return r&&{n:n.replace('반도체 ','미국 반도체 '),v:N(r[1]),s:r[2]}};
   const Y=A('.mny li',pg).map(li=>({n:X(li.querySelector('strong')),b:X(li.querySelector('.up'))})).filter(x=>x.b).sort((a,b)=>N(b.b.replace('억',''))-N(a.b.replace('억',''))).map((x,i)=>({...x,c:['u3','u2','u1'][i]||'u1',w:3-i*.5}));
   const no=b===false||b===null&&m&&m.k<m.a,cs=cand(c);if(low(m)&&cs.length)return {d:X(c.querySelector('.ct small')),...half(cs),l:'wait',p:[line(m),zone('힘 있는 후보의 살 가격',cs),tiles('시장',['코스피','코스닥','나스닥','반도체 SOX'].map(g),{m:'44%'}),tiles('돈이 몰린 곳',Y)]};return {d:X(c.querySelector('.ct small')),v:no?'살 것 없어요':b?'살 것 있어요':null,s:no?rest(m)||'정한 가격이 올 때까지 기다려요':'살 가격은 아래 ‘지금 할 일’에 있어요',l:no?'stop':'go',p:[line(m),tiles('시장',['코스피','코스닥','나스닥','반도체 SOX'].map(g),{m:'44%'}),tiles('돈이 몰린 곳',Y)]}},
 '순서대로 보기':pg=>{const L=A('.flw>li',pg);let i=L.findIndex(x=>x.classList.contains('now'));const q=i<0?0:i,li=L[q];if(!li)return null;const nm=x=>{const s=x.querySelector('strong').cloneNode(true);s.querySelector('.fl-now')?.remove();return X(s)};
   return {d:(i<0?'다음 차례 ':'지금은 ')+X(li.querySelector('time')),v:nm(li),s:X(li.querySelector('.fl-do span')),p:[list('이 순서로 눌러 보세요',A('.fl-s a',li).map(a=>({n:X(a.querySelector('b')),h:a.getAttribute('href')})),1),seg('하루 전체',L.map((x,k)=>({n:X(x.querySelector('time')),t:nm(x),on:k===q})))]}},
 '뉴스 분석':pg=>{const R=pg.querySelector('.nws-o:not([hidden])')||pg,B=A('.nwst button',R).map(b=>[X(b.firstChild&&E('i','',b.firstChild.textContent)),X(b.querySelector('small'))]);if(!B.length)return null;const c=s=>/커지는|이어지는/.test(s)?'g':/이미|늦음|나쁨|잠깐|지났/.test(s)?'r':'y',G=k=>B.filter(b=>c(b[1])===k).map(b=>b[0]).join(', ');
   const f=A('.nwsl button',R).filter(b=>/먼저 볼/.test(X(b))).map(b=>{const m=X(b.querySelector('.up,.dn')).match(/([+-][\d.]+)%/);return {n:X(b.querySelector('b')),v:m?N(m[1]):0}}),g=G('g'),U=A('.nws-us',pg).map(X).join(', ');
   return {d:first(txt(pg),/(\d+월 \d+일 (?:아침|저녁|밤)?)/),v:g||'새로 볼 섹터 없음',s:g?'뉴스가 더 커질 수 있는 섹터예요. 사라는 신호는 아니에요':'커지는 뉴스가 없어요',l:'wait',p:[cols('뉴스로 본 섹터',[...(U?[{n:'미국 강세',c:'fg3',i:U}]:[]),{n:'먼저 보기',c:'fg3',i:g},{n:'확인하고',c:'fy3',i:G('y')},{n:'늦음',c:'fr3',i:G('r')}]),tiles('먼저 볼 종목',f.slice(0,6))]}},
 '실시간 뉴스':pg=>({d:'장이 열린 날 바로바로',v:'돈이 붙은 뉴스만 봐요',s:'뉴스 뒤에 거래가 늘어난 종목이 맨 위에 나와요. 사라는 신호는 아니에요',l:'wait',p:[]}),
 '급뉴스 노트':pg=>{const h=X(pg.querySelector('.qn-d')),m=h.match(/^(\d+월 \d+일).*?(\d+)건/);return m&&{d:'가장 새 노트',v:m[1]+' '+m[2]+'건',s:'내용, 종목, 그 뒤 주가까지 하루 한 장으로 남겨요. 사라는 신호는 아니에요',p:[]}},
 '재료 속보판':pg=>{const T=txt(pg),n=first(T,/네 가지가 다 맞는 종목 (\d+)개/);if(n==null)return null;const b=band(pg,/^결론/),t=band(pg,/돈이 몰린 테마/),m=mk(T);
   return {d:first(T,/(\d+월 \d+일 \d+:\d+)/),v:+n?n+'종목 통과':'통과한 종목 없어요',s:only(m)?only(m):'살지는 오후 3시 15분 급등 검색으로 정해요',l:m&&m.k<m.a||!+n?'stop':'wait',p:[tiles('새 재료, 테마, 힘, 손절 자리가 다 맞음',A('.cb-c',b).map(c=>({n:X(c.querySelector('b')),v:N(X(c.querySelector('.up,.dn'))),s:first(X(c.querySelector('.cb-h span')),/([\d,]+원)/)})),{m:'44%'}),
    t&&bars('돈이 몰린 테마 (5% 넘게 오른 종목)',A('.cb-c',t).map(c=>{const m=X(c.querySelector('.cb-h')).match(/(\d+)종목 중 (\d+)종목/);return m&&{n:X(c.querySelector('b')),v:+m[2],b:m[2]+' / '+m[1],c:'u'}}).slice(0,5),{plain:1,pad:36})]}},
 '급등 검색':pg=>{const b=band(pg,/^오늘 결과/),T=txt(b),m=mk(T),no=/맞는 종목은 없/.test(T);if(!b||!no&&!/\d+(개|종목)|맞는 종목:/.test(T))return null;const c=band(pg,/급등한 우상향/);
   const xs=A('li',c).map(li=>{const v=X(li).match(/([+-][\d.]+)%/);return li.querySelector('strong')&&v&&{n:X(li.querySelector('strong')),v:N(v[1])}}).filter(x=>x&&x.n.length<14).slice(0,6);
   return {d:first(T,/(\d+월 \d+일 \d+:\d+)/),v:no?'맞는 종목 없어요':'맞는 종목 있어요',s:only(m)||'오후 3시 15분에 살지 정해요',l:no||m&&m.k<m.a?'stop':'go',p:[line(m),tiles('오늘 급등한 우상향 종목 (보기만)',xs)]}},
 '장전브리핑':pg=>report(pg,{am:1,t:'밤사이 미국과 환율',idx:[[/^미국 나스닥/,'나스닥'],[/반도체\(SOX\)/,'미국 반도체'],[/^미국 다우/,'다우'],[/^원\/달러/,'원/달러']]}),
 '장중 10시·3시':pg=>report(pg),'장마감':pg=>report(pg,{fl:1}),'밤 9시':pg=>report(pg,{fl:1}),
 '날짜별 노트':pg=>{const D=A('details.dn',pg);if(!D.length)return null;const q=D.map(d=>{const s=X(d.querySelector('summary')),m=s.match(/(\d+)-(\d+)-(\d+) \((.)\)/),n=s.match(/리포트 (\d)\/3/);return m&&{n:+m[2]+'/'+ +m[3],t:m[4]+(n?' '+n[1]+'장':'')}}).filter(x=>x);const T=txt(D[0]),k=T.match(/코스피 [\d,.]+ ?\(([+-][\d.]+)%/);
   const n=X(D[0].querySelector('summary')).match(/-(\d+)-(\d+) /);q[0].c='on';return {d:'가장 새 노트',v:n?+n[1]+'월 '+ +n[2]+'일':q[0].n,s:'아래 노트가 펼쳐져 있어요. 날짜를 누르면 그날 글이 나와요',p:[tiles('이날 많이 산 종목 (외국인+기관)',A('li',D[0]).map(li=>X(li).match(/^([가-힣A-Za-z&]+)\(\d{6}\) 외인 ([+-][\d,]+)억 · 기관 ([+-][\d,]+)억/)).filter(m=>m).slice(0,4).map(m=>({n:m[1],b:'+'+W(N(m[2])+N(m[3]))+'억',c:'u2'})).filter(x=>!/-/.test(x.b)),{m:'44%'}),strip('쌓인 노트 '+q.length+'일',q.slice(0,10))]}},
 '지난 브리핑':pg=>{const R=rows(pg).filter(r=>r[2]);if(!R.length)return null;const by={};for(const r of R){(by[r[0]]=by[r[0]]||[]).push(r[2])}const q=Object.entries(by).map(([d,t])=>{const j=t.join(' '),no=/살 것: [^.]{0,10}없음|쉬는 날|쉬기/.test(j),w=/관찰/.test(j);return {n:d.replace('-','/').replace(/^0|\/0/g,s=>s[0]==='/'?'/':''),t:no?'쉼':w?'관찰':'기록',c:no?'':w?'on':''}});const k=q.filter(x=>x.t==='쉼').length;
   return {d:'최근 '+q.length+'일',v:k+'일 쉬었어요',s:'‘살 것 없음’으로 끝난 날을 셌어요',p:[strip('날마다 내린 결론',q.slice(0,12))]}},
 '일정매매':pg=>{const vd=pg.querySelector('.band.vd'),T=txt(vd||pg),m=mk(T),L=A('.ett button',pg).map(b=>[X(E('i','',b.firstChild.textContent)),X(b.querySelector('small'))]);if(!L.length)return null;const buyL=L.filter(x=>/^살 때/.test(x[1])),sell=L.filter(x=>/까지 팔기/.test(x[1]));
   const dd=s=>{const q=s.match(/(\d+)\/(\d+)/);if(!q)return null;const n=new Date,t=new Date(n.getFullYear(),q[1]-1,+q[2]);if(t<new Date(n.getFullYear(),n.getMonth(),n.getDate()-7))t.setFullYear(t.getFullYear()+1);return Math.round((t-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5)};
   const o=buyL.map(x=>({n:x[0],d:dd(x[1]),t:x[1].replace('살 때 ','')})).filter(x=>x.d!=null).sort((a,b)=>a.d-b.d),h=o[0],on=h&&h.d<=0,off=m&&m.k<m.a;
   return {d:h?'다음에 살 때: '+h.n:'지금은',v:!h?'살 일정 없어요':on?'지금이 살 때예요':h.d+'일 남았어요',s:off?'코스피가 기준선을 넘을 때까지 기록만 해요':'행사 3~4주 전에 사서 전날까지 팔아요',l:on&&!off?'go':'wait',p:[bars('살 때까지 남은 날',o.map(x=>({n:x.n,v:Math.max(x.d,0),b:x.t,c:'k'})),{plain:1,pad:34}),tiles('이미 샀다면 파는 날 (새로 사지 않기)',sell.map(x=>({n:x[0],b:x[1].replace('까지 팔기','')+'까지',c:'d1'})))]}},
 '8시 넥스트레이드':pg=>{const T=txt(pg),m=T.match(/(\d+)건 중 (\d+)건이 9시 시가보다 낮게/);const u=A('li',band(pg,/8시에 오른 종목$/)).map(li=>{const q=X(li).match(/8시 첫 가격 ([+-][\d.]+)%/);return q&&{n:X(li.querySelector('strong')),v:N(q[1])}}).filter(x=>x);
   return {d:day(X(band(pg,/8시에 오른 종목$/)?.querySelector('p')))+' 8시',v:'보기만 해요',s:'8시에 오른 종목은 9시에 더 내리는 때가 많았어요',l:'stop',p:[m?dots('뉴스에 나온 급등 '+m[1]+'번 중 '+m[2]+'번이 내려갔어요',[{n:'9시 시가보다 낮게 끝남',v:Math.round(m[2]/m[1]*100),c:'d'},{n:'나머지',v:100-Math.round(m[2]/m[1]*100),c:'u'}]):null,tiles('8시에 오른 종목 (보기만)',u.slice(0,6))]}},
 '9시 정규장':pg=>{const vd=pg.querySelector('.band.vd'),h=new Date,t=h.getHours()*60+h.getMinutes(),L=A('.vl li',vd).map(li=>[X(li.querySelector('strong')).replace(/:$/,''),X(li).slice(X(li.querySelector('strong')).length).trim().split(/\. |\.$/)[0]]).filter(x=>/시/.test(x[0]));if(!L.length)return null;
   return {d:'9시~10시',v:'따라 사지 않아요',s:'미리 정한 가격까지 내려올 때만 사요',l:'stop',p:[seg('시간대별로 할 일',L.map(x=>({n:x[0],t:x[1]}))),tiles('9시에 돈이 몰린 테마',A('.em-c',pg).slice(0,3).map((c,i)=>({n:X(c.querySelector('.em-h b')),b:X(c.querySelector('.em-m strong')),c:['u3','u2','u1'][i]}))),zone(low(mk())?'시가베팅 종목 (기록만)':'미리 걸어 둘 주문',orders(page('시가베팅')))]}},
 '시가베팅':pg=>{const b=band(pg,/^시가베팅 \(/);if(!b)return null;const T=txt(b),off=/쉬는 날/.test(T),z=orders(pg),r=first(T,/쉬는 날: ([^(→]+)/);return {d:first(X(b.querySelector('h2')),/\((\d+\/\d+ 아침)/),v:off?'쉬는 날이에요':z.length&&low(mk())?'기록만 해요':z.length?z.length+'종목 걸어 둬요':'걸 종목 없어요',s:only(mk())||(off?(r||'').trim()+'. 하려면 평소 절반 이하만':'10시까지 안 사지면 취소해요'),l:off||!z.length||low(mk())?'stop':'go',p:[zone(low(mk())?'조건에 걸린 종목 (기록만)':'아침에 걸어 둘 가격',z,'어제 종가에서 4% 내린 가격에만 사요. 파란 선은 손절, 빨간 선은 익절이에요.'),seg('이렇게 해요',[{n:'9시 전',t:'살 가격으로 예약'},{n:'10시',t:'안 사졌으면 취소'},{n:'15시',t:'그대로면 정리'}])]}},
 '장중 눌림목':pg=>{const b=band(pg,/^장중 눌림목 \(/);if(!b)return null;const T=txt(b),g=k=>+first(T,new RegExp(k+' (\\d+)개')),n=g('모두 맞는 종목');if(isNaN(n))return null;const t=X(b.querySelector('.when'));
   return {d:t.replace(' 자료','')+' '+(first(X(b.querySelector('h2')),/(\d+:\d+)/)||''),v:n?n+'종목 맞아요':'맞는 종목 없어요',s:'오르다 잠깐 쉬고 다시 오를 때만 사요',l:n?'go':'wait',p:[dip(),stack('지금 상태',[{n:'모두 맞음',v:n,c:'fg3'},{n:'재료가 테마뿐',v:g('테마뿐'),c:'fy3'},{n:'모양만 맞음',v:g('모양만 맞음'),c:'fb3'},{n:'눌리는 중',v:g('눌리는 중'),c:'fx3'}])]}},
 '종가베팅':pg=>{const v=X(pg.querySelector('.cb-v')),T=txt(pg),h=themes(T.replace(/강한 테마\(\+10% 종목 수\): ([^\n]*)/,(a,b)=>'강한 테마(+10% 종목 수): '+b)),n=first(T,/조건 통과 ?(\d+)종목/),off=/쉬기|쉬는/.test(v);if(!h.length)return null;
   return {d:first(v+T,/(\d+월 \d+일 \(.\))/)+' 종가',v:h[0].n,s:'돈이 가장 많이 몰린 테마예요'+(off?'. 오늘은 쉬는 날이에요':/소액/.test(v)?'. 소액만 후보예요':''),l:/소액|후보/.test(v)&&!off?'go':'wait',p:[themeTiles('10% 넘게 오른 종목이 많은 테마',h),seg('이렇게 해요',[{n:'15시',t:'종목 고르기'},{n:'15시 20분',t:'종가 근처에 사기'},{n:'다음 날 아침',t:'시가나 오전에 팔기'}])]}},
 '급등주':pg=>{const T=X(pg.querySelector('.srg')),h=X(pg.querySelector('.srgh'));if(!h)return null;const no=/없음/.test(h),a=rows(pg.querySelector('.band'),0);return {d:first(X(pg.querySelector('.srgw')),/(\d+월 \d+일\(.\))/),v:no?'살 종목 없어요':cut(h,16),s:/쉬는 날/.test(T)?'쉬는 날이에요':'오늘 사서 내일 파는 모의 매매예요',l:no?'stop':'wait',p:[bars('모의 계좌 성적 (가짜 돈 100만 원씩)',a.map(r=>{const m=(r[1]||'').match(/([+-][\d.]+)%/);return m&&{n:r[0],v:N(m[1])}}).slice(0,3))]}},
 '상한가 연구':pg=>{const T=txt(pg),m=T.match(/다음 날 (\d+)%가 상한가/),q=T.match(/평소는 ([\d.]+)%/),r=rows(band(pg,/^공식대로 사면/)).map(r=>({n:r[0],v:N(r[2])}));if(!m||!r.length)return null;
   return {d:'2026년 시험 결과',v:'맞혀도 손해였어요',s:'다음 날 시가에 이미 값이 올라 있어서예요',l:'stop',p:[dots('다음 날 상한가로 끝난 비율',[{n:'점수 높은 3종목',v:+m[1],c:'u'},q&&{n:'평소',v:+q[1],c:'u'}].filter(x=>x)),bars('그렇게 샀을 때 평균',r.slice(0,4))]}},
 '살 종목 고르기':pg=>{const c=pg.querySelector('.pk1'),T=txt(pg),m=mk(T);if(!c)return null;const t=X(c),n=first(X(c.querySelector('h3')),/· (.+)/),p=t.match(/살 가격 ([\d,]+)~([\d,]+)/),w=N(first(t,/종가 ([\d,]+)원/));if(!n||!p)return null;const lo=N(p[1]),hi=N(p[2]),st=N(first(t,/손절 산 값 -(\d+)%/)||7),tg=N(first(t,/산 값 \+(\d+)%/)||10),F=X(band(pg,/^힘 있는 종목 찾기/)).match(/(\d[\d,]*)종목을 봤어요\. 힘 있는 후보는 (\d+)개/),ok=A('.rsp',band(pg,/^재료까지 확인/)).length;
   return {d:first(t,/(\d+월 \d+일) 종가/)+' 종가',v:n,s:(w>hi?'살 가격까지 내려오면 사요. ':w<lo?'살 가격보다 아래로 밀렸어요. ':'지금 살 가격 안이에요. ')+'힘만 보고 산 과거 평균은 한 번에 -0.6%라 재료가 살아 있을 때만 사요',l:w>hi||w<lo?'wait':'go',p:[zone('1순위 가격',[{n,now:w,lo,hi,stop:Math.round(lo*(1-st/100)/100)*100,tgt:Math.round(hi*(1+tg/100)/100)*100}],m&&m.k<m.a?'코스피가 기준선 아래라 평소 돈의 절반만 넣어요.':''),F&&funnel('이렇게 걸렀어요',[{n:'본 종목',v:N(F[1])},{n:'힘 있는 후보',v:+F[2]},{n:'재료까지 확인',v:ok}])]}},
 '추천':pg=>{const b=pg.querySelector('.band'),T=txt(b),no=/추천은 없|없어요|없음/.test(T),m=mk(T);return {d:X(b.querySelector('.when')).replace(' · ',' '),v:no?'새 추천 없어요':'추천 있어요',s:no?rest(m)||'조건에 맞는 종목이 없어요':cut(X(b.querySelector('li')),50),l:no?'stop':'go',p:[line(m)]}},
 '내일 후보·반전':pg=>{const T=txt(pg),a=first(T,/([\d,]+)종목을 봤어요/),b=first(T,/같이 산 종목은 (\d+)개/),c=first(T,/내일 후보 (\d+)개/),x=first(T,/피할 종목 (\d+)개/);if(!c)return null;
   return {d:day(T)+' 종가',v:c+'종목',s:'추천이 아니라 재료를 확인할 순서예요',l:'wait',p:[funnel('이렇게 걸렀어요',[{n:'본 종목',v:N(a)},{n:'외국인·기관이 같이 삼',v:+b},{n:'차트까지 맞음',v:+c}]),tiles('먼저 확인할 종목',A('.rvr',band(pg,/^내일 후보$/)).slice(0,6).map(r=>({n:X(r.querySelector('strong')),v:N(first(X(r),/([+-][\d.]+)%/))}))),x&&P(null,E('div','fp-c',E('div','fr3',E('b','','피하기'),E('span','',x+'종목은 상승이 꺾이는 모양이에요'))))]}},
 '급등전조':pg=>{const d=pg.querySelector('.gd0'),n=first(X(d&&d.querySelector('summary')),/후보 (\d+)개/);if(n==null)return null;const m=txt(pg).match(/재료 갈래 (\d+)개, 일반 갈래 (\d+)개, 바닥 갈래 (\d+)개/),g=X(d.querySelector('.gm')),r=first(g,/종목 (\d+)%/);
   return {d:X(d.querySelector('summary b')),v:+n?n+'종목 나왔어요':'나온 종목 없어요',s:'재료와 차트가 둘 다 맞는지 살펴볼 종목이에요',l:'wait',p:[tiles('오늘 나온 종목',A('.gk',d).filter(k=>/갈래 [1-9]/.test(X(k.querySelector('.gh')))).flatMap(k=>A('.gn',k)).slice(0,6).map(x=>({n:X(x.querySelector('b')),v:N(first(X(x),/([+-][\d.]+)%/)),s:X(x.querySelector('em'))}))),m&&tiles('어떤 모양인가',[['재료가 있음',m[1]],['처음 고점을 넘음',m[2]],['바닥에서 오름',m[3]]].map(x=>({n:x[0],b:x[1]+'개',c:+x[1]?'c3':''}))),r&&dots('20일 평균선 위에 있는 종목',[{n:+r>50?'절반이 넘어 나은 날':'절반이 안 돼 나쁜 날',v:+r,c:+r>50?'k':'d'}])]}},
 '다음 재료·종목':pg=>{const C=A('.rsp',band(pg,/^재료를 지켜볼 종목/)).map(c=>({n:X(c.querySelector('h3')).split(' ')[0],b:first(X(c.querySelector('h3')),/([\d,]+원)/),s:X(c.querySelector('.nxf')),c:'g'+(c.querySelector('.nxf.ok')?3:1)})).filter(x=>x.n&&x.b);if(!C.length)return null;const ok=C.filter(x=>x.c==='g3').length;
   return {d:first(txt(band(pg,/^재료를 지켜볼 종목/)),/(\d+월 \d+일) 종가/)+' 종가',v:ok?ok+'종목은 힘도 있어요':'지켜보기만 해요',s:ok?'살 가격은 살 종목 고르기에서 정해요':'재료는 있지만 힘 기준에 못 드는 종목이에요',l:'wait',p:[tiles('재료를 지켜볼 종목',C,{m:'44%'})]}},
 '장세 신호등':pg=>{let S;try{S=JSON.parse(pg.querySelector('#mood-d').textContent)}catch(e){return null}const g=(x,y)=>(x>y?'위':'아래')+' '+Math.abs((x/y-1)*100).toFixed(1)+'%',c=(x,y)=>x>y?'g3':'d1';
   return {d:S.d,v:['역풍이에요','바람 바뀌는 중','순풍이에요'][S.z],s:S.nxt,w:['빨간불','노란불','초록불'][S.z],l:['stop','wait','go'][S.z],p:[tiles('지금 흐름',[{n:'코스피, 120일 평균보다',b:g(S.k,S.a),c:c(S.k,S.a)},{n:'코스피, 60일 평균보다',b:g(S.k,S.b),c:c(S.k,S.b)},{n:'코스닥, 60일 평균보다',b:g(S.q,S.c),c:c(S.q,S.c)},S.b60!=null&&{n:'60일 평균 위 종목',b:S.b60+'%'},{n:'오른 종목 / 내린 종목',b:S.up+' / '+S.dn}],{m:'30%'}),bars('이 색일 때 급등 종목을 샀다면 (한 번 평균)',S.test.map(x=>({n:x[0],v:x[1]})))]}},
 '자본시장 정책':pg=>{const T=txt(pg),m=T.match(/5거래일째까지 시장보다 평균 ([+-][\d.]+)%p였지만, 20거래일째에는 ([+-][\d.]+)%p/),C=A('.plc',pg).map(c=>({n:X(c.querySelector('h3')).replace(/ [\d,]+원$/,''),b:first(X(c.querySelector('h3')),/([\d,]+원)/),s:c.querySelector('.plf.ok')?'힘 있음':'힘 부족',c:c.querySelector('.plf.ok')?'g3':'g1'})).filter(x=>x.b);if(!m||!C.length)return null;
   return {d:first(T,/(\d+월 \d+일) 종가/)+' 종가',v:'정책만 보고 사지 않아요',s:'법이 통과된 효과는 며칠뿐이었어요. 3월 주총 앞 자사주 소각 공시를 기다려요',l:'wait',p:[bars('법 통과 뒤 지주사, 시장보다 (%p)',[{n:'5거래일째',v:N(m[1])},{n:'20거래일째',v:N(m[2])}]),tiles('정책으로 지켜볼 종목',C.slice(0,6),{m:'44%'})]}},
 '대선·정책주':pg=>{let S;try{S=JSON.parse(pg.querySelector('#plt-d').textContent)}catch(e){return null}
   return {d:S.d,v:'지금은 보기만',s:S.np?'한 달 안에 날짜가 있는 정책이 '+S.np+'가지예요. 발표 뒤에 사면 늦은 때가 많았어요':'정책과 선거에 엮인 종목을 미리 모아 둬요',l:'wait',p:[S.pol&&S.pol.length&&tiles('곧 날짜가 있는 정책의 종목',S.pol,{m:'44%'}),S.pb&&bars('정책 테마, 시장보다 (가운데 값, %p)',S.pb.map(x=>({n:x[0],v:x[1]}))),bars('고점에서 선거 전날까지 (가운데 값)',S.bar.map(x=>({n:x[0],v:x[1]}))),tiles('지금 기사에 나오는 종목',S.now,{m:'44%'})]}},
 '자사주 공시':pg=>{const T=txt(pg),n=first(T,/공시 (\d+)건\)/),r=rows(band(pg,/^언제 사야/)).map(r=>({n:r[0],v:N(r[1])}));if(!r.length)return null;const d=first(T,/(\d+월 \d+일) 10시 글/);return {d:(d?d+' 오전 10시':''),v:n==='0'?'새 공시 없어요':n?'새 공시 '+n+'건':'공시 다음 날 사요',s:'회사가 자기 주식을 산다고 알린 다음 날 사야 남았어요',l:n==='0'?'stop':'wait',p:[bars('공시 뒤 언제 샀나 (평균 수익)',r),seg('사고파는 법',[{n:'다음 날',t:'사기'},{n:'+10%',t:'익절'},{n:'-7%',t:'손절'},{n:'10일째',t:'그대로면 정리'}])]}},
 '두 배 종목':pg=>{let S;try{S=JSON.parse(pg.querySelector('#twx-s').textContent)}catch(e){return null}const T=Object.values(S.ty);return {d:'2014년~2026년 전 종목',v:'100번 중 9번',s:'저항선을 뚫고 두 배 간 비율이에요. 늘 나오지만 고르기는 어려워요. 지금 사라는 신호는 아니에요',l:'wait',p:[bars('두 배 간 종목은 어떤 모습이었나',T.map(x=>({n:x.nm,v:x.share,b:x.share+'%',c:'k'})),{plain:1}),dots('저항선을 뚫은 뒤 두 배 간 비율',[{n:'약한 장 (지금)',v:Math.round(S.weak),c:'u'},{n:'강한 장',v:Math.round(S.strong),c:'u'},{n:'강한 장, 이미 70% 오름',v:Math.round(S.best),c:'u'}])]}},
 '강한 테마':pg=>{const b=pg.querySelector('.band'),w=X(b.querySelector('.when')),c=page('장마감'),cw=c&&X(c.querySelector('.band.vd .when')),L=A('li',b).map(li=>{const m=X(li).match(/^([^:]+): 덜 오른 종목 (.+?)\.?$/);return m&&[m[1],m[2]]}).filter(x=>x);const h=cw===w?themes(txt(c)):[];if(!L.length&&!h.length)return null;
   return {d:w.replace(' · ',' '),v:h.length?h[0].n:L[0][0],s:'오늘 가장 강했던 테마예요',l:'wait',p:[themeTiles('10% 넘게 오른 종목 수',h),cols('덜 오른 종목 (보기만)',L.slice(0,4).map(x=>({n:x[0],c:'fx3',i:x[1]})))]}},
 '순환매':pg=>{const b=band(pg,/^순환매 지도/),R=rows(b);if(!R.length)return null;const T=txt(b),g=re=>R.filter(r=>re.test(r[0])),n=xs=>xs.slice(0,5).map(r=>r[1].replace(/\(.*?\)/g,'')).join(', ')+(xs.length>5?' 외 '+(xs.length-5):''),a=g(/재점화 1일/),m=T.match(/평균 ([\d.]+)일 가고, 다시 붙기까지 평균 ([\d.]+)일/),top=a[0]||R[0];
   return {d:X(b.querySelector('.when')).replace(' 자료',''),v:top[1].replace(/\(.*?\)/g,''),s:'돈이 다시 들어온 테마예요',l:'wait',p:[cols('테마가 지금 어디쯤인가',[{n:'다시 불붙음',c:'fg3',i:n(a)},{n:'새로 뜸',c:'fy3',i:n(g(/새 ?테마|신규/))},{n:'2일째',c:'fy3',i:n(R.filter(r=>/2일/.test(r[0])))},{n:'3일 넘음',c:'fr3',i:n(R.filter(r=>/[3-9]일/.test(r[0])))},{n:'쉬는 중',c:'fx3',i:n(g(/쉬|쉼|휴식/))}]),m&&bars('한 번 불붙으면',[{n:'이어지는 날',v:+m[1],b:m[1]+'일',c:'u'},{n:'쉬는 날',v:+m[2],b:m[2]+'일',c:'fx3'}],{plain:1})]}},
 '세력주 TOP10':pg=>{let j;try{j=JSON.parse(pg.querySelector('#fsm-s').textContent)}catch(e){return null}const n=j.n;return {d:j.day+' 종가',v:j.core?'가벼운 종목 '+j.core+'개':'가벼운 종목 없어요',s:j.core?j.top.slice(0,j.core).slice(0,3).map(r=>r.n).join(', ')+'. 물량이 잠기고 위에 매물이 적어요. 지켜보기만 해요':'물량이 잠긴 종목은 있지만 위에 매물이 남았어요',l:'wait',p:[stack('물량이 지금 어디쯤인가 (종목 수)',[{n:'받는 중',v:n[0],c:'fb3'},{n:'잠김',v:n[1],c:'fg3'},{n:'가볍게 올림',v:n[2],c:'fg3'},{n:'넘기는 의심',v:n[3],c:'fy3'},{n:'떠남 의심',v:n[4],c:'fr3'}]),bars('위에 남은 매물 (짧을수록 가벼움)',j.top.slice(0,5).map(r=>({n:r.n,v:r.ab,b:Math.round(r.ab)+'%',c:'k'})),{plain:1,pad:34}),bars('이렇게 샀다면 (한 번 평균)',[{n:'옛 기준 TOP10',v:-2.5},{n:'새 기준 TOP10',v:-0.4}])]}},
 '세력 추정':pg=>{const b=band(pg,/^세력 추정 종목/),q=A('.sfc-t button',b).map(x=>[X(E('i','',x.firstChild.textContent)),N(X(x.querySelector('b')))]);if(q.length<3)return null;const g=n=>(q.find(x=>x[0]===n)||[])[1];return {d:day(txt(b))+' 종가',v:'지켜보기만',s:'흔적이 많다고 더 오르지는 않았어요',l:'wait',p:[stack('큰손 흔적 '+g('전체')+'종목은 어디 있나',[{n:'평단 위',v:g('평단 위'),c:'fg3'},{n:'평단 근처',v:g('평단 근처'),c:'fb3'},{n:'평단 아래',v:g('평단 아래'),c:'fy3'},{n:'이탈 의심',v:g('이탈 의심'),c:'fr3'}],'평단은 큰손이 산 것으로 짐작한 평균 가격이에요.'),rsb('흔적이 많을수록 (평균 수익)',band(pg,/^흔적과 성적/))]}},
 '실적 달력':pg=>{let J;try{J=JSON.parse(pg.querySelector('#ern-d').textContent)}catch(e){return null}const ok=r=>r.j&&r.j[0]+r.j[1]+r.j[2]===3,B=J.rows.filter(ok).sort((a,b)=>b.cap-a.cap),q=r=>r.ev.find(x=>x.q===J.T),wn=v=>Math.abs(v)>=1e4?(v/1e4).toFixed(1)+'조':Math.round(v)+'억',k=new Date(Date.now()+324e5).toISOString().slice(0,10),S={};for(const r of B)S[r.sec]=(S[r.sec]||0)+1;const nx=J.rows.flatMap(r=>r.ev.filter(x=>x.o[3]==null&&x.d>=k).map(x=>[x.d,r,x])).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:b[1].cap-a[1].cap).filter(x=>x[1].cap>=1e5).slice(0,6);return {d:day(txt(pg)),v:'뛰어난 곳 '+B.length+'곳',s:'이익이 크게 늘고, 예상보다 잘했고, 다음 예상도 오른 회사예요. 사라는 신호는 아니에요',l:'wait',p:[tiles('실적이 뛰어난 큰 회사 (이익 예상)',B.slice(0,6).map(r=>{const x=q(r);return {n:r.n,b:wn(x.o[3]!=null?x.o[3]:x.o[2]),c:'u1'}})),bars('뛰어난 회사가 많은 섹터',Object.entries(S).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>({n:x[0],v:x[1],b:x[1]+'곳'}))),tiles('다음 큰 발표',nx.map(x=>({n:x[1].n,b:+x[0].slice(5,7)+'/'+ +x[0].slice(8)+(x[2].k===1?'':'쯤')})))]}},
 '실적 성장주':pg=>{const g=A('.grw-t button',pg).map(b=>[X(E('i','',b.firstChild.textContent)),N(X(b.querySelector('small')))]);if(g.length<4)return null;let L=[];try{L=JSON.parse(pg.querySelector('#grw-d').textContent).filter(x=>x.t==='a')}catch(e){}return {d:day(txt(pg))+' 종가',v:'먼저 볼 '+g[0][1]+'종목',s:'작아도 실적이 크고 주가도 오르는 회사예요. 사라는 신호는 아니에요',l:'wait',p:[tiles('먼저 볼 종목 (2년 새 매출)',L.slice(0,6).map(x=>({n:x.k,v:x.sg}))),stack('실적이 크는 회사 '+g.reduce((a,b)=>a+b[1],0)+'개',[{n:'작고 오름',v:g[0][1],c:'fg3'},{n:'크고 오름',v:g[1][1],c:'fb3'},{n:'작고 조용',v:g[2][1],c:'fy3'},{n:'크고 조용',v:g[3][1],c:'fx3'}]),bars('실적 늘고 오르는 종목, 작은 회사 평균보다',[['2024년 4월',36],['2025년 4월',8],['2026년 4월',8]].map(x=>({n:x[0]+'에 삼',v:x[1],b:'+'+x[1]+'%p'})),{n:'2026년 12월까지 들고 있었을 때예요. 2026년에 산 것은 덜 잃은 것이고 손해였어요.'})]}},
 '다시 뛰는 테마':pg=>{const T=txt(pg),B=A('.trv-b button',pg).map(b=>[X(E('i','',b.firstChild.textContent)),X(b.querySelector('small'))]);if(!B.length)return null;const ag=B.filter(b=>b[1]==='오늘 다시 뜀'),k=mk(T);return {d:day(T)+' 종가',v:'사지 말고, 있으면 팔기',s:ag.length?ag.slice(0,3).map(b=>b[0]).join(', ')+' 테마가 다시 뛰었어요':'오늘 다시 뛴 테마는 없어요',l:'stop',p:[bars('이렇게 샀다면 (한 번 평균)',[{n:'다시 뛴 날 종가',v:-.2},{n:'다음 날 아침',v:-.8},{n:'식었을 때 미리',v:-.8}]),cols('어떻게 할까',[{n:'새로 사기',c:'fr3',i:'구경만'},{n:'들고 있음',c:'fg3',i:'뛰는 날 나눠 팔기'}]),line(k)]}},
 '매물대·손바뀜':pg=>{const T=txt(pg),a=first(T,/가볍게 뚫은 종목 (\d+)개/),b=first(T,/흔적이 있는 종목 (\d+)개/),m=T.match(/적은 쪽은 20일 평균 ([+-][\d.]+)%.*?넘은 쪽은 ([+-][\d.]+)%/);if(!a)return null;const k=mk(T);return {d:day(T)+' 종가',v:'가벼운 종목 '+a+'개',s:k&&k.k<k.a?only(k):'위에서 팔 사람이 적은 종목이에요',l:k&&k.k<k.a?'stop':'wait',p:[m&&bars('위에 쌓인 매물이 (20일 평균)',[{n:'적으면',v:N(m[1])},{n:'많으면',v:N(m[2])}]),tiles('먼저 볼 종목',A('.svp-l button',pg).slice(0,6).map(x=>({n:X(x.querySelector('b')),v:N(X(x.querySelector('.up,.dn')))})))]}},
 '과열·세력 이탈':pg=>{const b=band(pg,/^종목별 판정/),m=txt(b).match(/접근금지 (\d+)종목, 이탈 의심 (\d+)종목, 과열 (\d+)종목/);if(!m)return null;return {d:day(txt(b))+' 종가',v:'사지 말 '+(+m[1]+ +m[2]+ +m[3])+'종목',s:'사기 전에 이름이 있는지 확인하세요',l:'stop',p:[stack(null,[{n:'접근금지',v:+m[1],c:'fr3'},{n:'이탈 의심',v:+m[2],c:'fo3'},{n:'과열',v:+m[3],c:'fy3'}]),list('접근금지 종목',A('.sfc-l button',b).filter(x=>/접근금지/.test(X(x))).slice(0,6).map(x=>X(x.querySelector('b')))),rsb('그래도 샀다면 (60일 평균)',band(pg,/^4년 성적/),4)]}},
 '작전주 구별':pg=>{const T=txt(pg),m=T.match(/0개면 .*?(\d+)%, 3개 이상이면 (\d+)%/);if(!m)return null;return {d:'2배 넘게 오른 종목을 갖고 있다면',v:'신호 2개면 나와요',s:'사는 방법은 못 찾았고, 나오는 기준은 있어요',l:'stop',p:[P(null,svg('360 150','<path d="M6 128C60 128 84 126 108 118S170 40 214 26C236 18 246 40 258 66S300 118 354 126" fill="none" stroke="#c22626" stroke-width="6" stroke-linecap="round"/><circle cx="120" cy="113" r="9" fill="#b98a00"/><text x="98" y="92" font-size="15" text-anchor="middle">급등 시작</text><circle cx="238" cy="26" r="11" fill="#1f5fd1"/><text x="358" y="24" font-size="15" font-weight="700" text-anchor="end">여기서 나와요</text><text x="326" y="108" font-size="15" text-anchor="middle">반토막</text>','크게 오른 뒤 무너지는 모양')),dots('석 달 안에 30% 넘게 빠진 비율',[{n:'신호 0개',v:+m[1],c:'d'},{n:'신호 3개 이상',v:+m[2],c:'d'}])]}},
 '외인·기관 기법':pg=>{const g=rsb('급등한 날 누가 샀나 (60일 뒤 평균)',band(pg,/^실제로 계산/)),st=A('ol li',band(pg,/^정보를 이용해/)).map(li=>X(li.querySelector('strong')).replace(/:$/,''));const k=band(pg,/^올리는 기관과/),q=k?rows(k):[],w=t=>q.filter(r=>r[1]===t).map(r=>r[0].replace(/\(.*/,'')).join('·');if(!g)return null;return {d:'크게 오른 날 확인할 것',v:'개인만 샀으면 피해요',s:q.length?w('올리는 쪽')+'가 올리고 '+w('따라 사는 쪽')+'은 따라 사요':'큰손은 개인이 몰릴 때 팔아요',l:'stop',p:[q.length?cols('기관 나누기 (짐작)',[{n:'올리는 쪽',i:w('올리는 쪽'),c:'fy3'},{n:'따라 사는 쪽',i:w('따라 사는 쪽'),c:'fx3'},{n:'방향 없는 쪽',i:w('방향 없는 쪽'),c:'fx3'}]):null,g,list('넘기는 순서',st,1)]}},
 '방송·카페 추천':pg=>{const T=txt(pg),m=T.match(/100건 중 (\d+)건이고, .*?(\d+)건이었/),q=T.match(/(\d+)종목 가운데 (\d+)종목은 큰손/);if(!m)return null;return {d:'추천 다음 날 따라 샀다면',v:+m[1]<+m[2]?'더 낫지 않았어요':'조금 나았어요',s:'5거래일 뒤에 이익이 난 비율이에요',l:'stop',p:[dots(null,[{n:'방송 추천 종목',v:+m[1],c:'u'},{n:'아무 종목',v:+m[2],c:'u'}]),cols(null,[{n:'거르기',c:'fr3',i:'거래가 이미 4배 넘게 터진 종목'},{n:'거르기',c:'fr3',i:'한 달에 30% 넘게 오른 종목'},{n:'거르기',c:'fr3',i:'다음 날 5% 넘게 뜬 종목'}].filter((x,i)=>[/4배 넘게/,/30% 넘게 오른/,/5% 넘게 뜨면/][i].test(T))),]}},
 '차트로 고르기':pg=>{const vd=pg.querySelector('.band.vd'),T=txt(vd||pg),m=mk(T),g=re=>{const li=A('.vl li',vd).find(l=>re.test(X(l)));return li?X(li).replace(/^[^:]+: ?/,''):''},a=g(/^세 차트가 모두/),o=m&&m.k<m.a;if(!a)return null;return {d:day(T)+' 종가',v:o?'기다려요':/없음/.test(a)?'맞는 종목 없어요':'살펴볼 때예요',s:only(m)||'주봉, 일봉, 15분봉을 같이 봐요',l:o?'wait':'go',p:[cols('주봉, 일봉, 15분봉이',[{n:'모두 맞음',c:'fg3',i:a},{n:'15분봉 기다림',c:'fy3',i:g(/^15분봉만/)},{n:'일봉 기다림',c:'fx3',i:g(/^일봉 자리/)}]),line(m)]}},
 '이동평균선':pg=>{const g=rsb('네 선이 벌어진 폭과 60일 뒤 수익',band(pg,/^네 선이 벌어진/));if(!g)return null;return {d:'평균선 네 개(5·20·60·120일)',v:'모이면 좋아요',s:'벌어질수록 수익이 나빴어요',p:[P(null,svg('360 104','<g fill="none" stroke-width="4" stroke-linecap="round"><path d="M10 30C60 40 100 48 158 46" stroke="#c22626"/><path d="M10 48C60 50 100 52 158 50" stroke="#b98a00"/><path d="M10 66C60 60 100 56 158 54" stroke="#1b7340"/><path d="M10 84C60 72 100 62 158 58" stroke="#1f5fd1"/><path d="M202 52C250 46 300 28 350 10" stroke="#c22626"/><path d="M202 54C250 52 300 44 350 34" stroke="#b98a00"/><path d="M202 56C250 58 300 60 350 60" stroke="#1b7340"/><path d="M202 58C250 64 300 76 350 82" stroke="#1f5fd1"/></g><text x="84" y="102" font-size="16" font-weight="700" text-anchor="middle">모임: 좋음</text><text x="276" y="102" font-size="16" font-weight="700" text-anchor="middle">벌어짐: 나쁨</text>','평균선이 모인 모양과 벌어진 모양')),g]}},
 '주봉·월봉':pg=>{const L=A('li',band(pg,/^피할 모양/)).map(li=>X(li.querySelector('strong')));if(L.length<4)return null;const c=(x,y,h,w=14)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="#d62c2c"/>',base='<path d="M4 76H126" stroke="currentColor" opacity=".25"/>',
   D=[base+c(12,58,12)+c(34,60,10)+c(56,56,12)+c(82,10,56,22),base+'<path d="M6 70C50 66 90 60 126 52" fill="none" stroke="#1b7340" stroke-width="4"/>'+c(14,52,14)+c(38,40,16)+c(62,26,18)+c(90,8,22),base+'<path d="M6 72C50 70 90 66 126 62" fill="none" stroke="#1b7340" stroke-width="4"/>'+c(12,56,12)+c(36,42,18)+c(60,24,24)+c(88,6,26),'<path d="M8 10C30 14 40 62 70 68" fill="none" stroke="#1f5fd1" stroke-width="4"/>'+base+c(86,38,34,20)];
   return {d:'긴 차트로 거르기',v:'이 모양이면 빼요',s:'살 종목을 찾기보다 피할 종목을 거르는 차트예요',l:'stop',p:[P(null,E('div','fp-m',...L.slice(0,4).map((n,i)=>E('div','',svg('130 80',D[i],n),n)))),rsb('아무 종목과 비교 (60일, %p)',band(pg,/^모양별 과거/))]}},
 '월봉~3분봉 탄력':pg=>{const T=txt(pg),a=first(T,/([\d,]+)종목을 봤어요/),b=first(T,/넘은 종목은 (\d+)개/),z=first(T,/모두 맞는 종목: ?(\S+)/),n=/없음/.test(z||'')?0:A('x').length||NaN,m=mk(T);if(!a||!z)return null;const w=X(A('li',pg).find(l=>/^기다릴 종목/.test(X(l))));
   const re=/([가-힣A-Za-z&]+)\(([\d,]+)원을 넘을 때/g,q=[];let k;while(k=re.exec(w))q.push({n:k[1],b:k[2]+'원',c:'g3',s:'넘으면 보기'});return {d:day(T)+' 종가',v:n===0?'맞는 종목 없어요':'맞는 종목 있어요',s:n===0?only(m):'모든 차트가 오르는 모양이에요',l:n===0?'stop':'go',p:[funnel('이렇게 걸렀어요',[{n:'본 종목',v:N(a)},{n:'저항선 넘음',v:+b},n===0?{n:'모두 맞음',v:0}:null]),tiles('이 가격을 넘으면 볼 종목',q,{m:'44%'})]}},
 '밴드·20일선 돌파':pg=>{const g=rsb('돌파 다음 날 샀다면 (평균)',band(pg,/^4년 성적/),6);if(!g)return null;const t=band(pg,/^정배열 전환/);return {d:'돌파 다음 날 사면',v:'따라 사면 손해',s:'거래가 5배 넘게 터진 돌파가 가장 나빴어요',l:'stop',p:[g,cols('그나마 나은 돌파',[{n:'거래',c:'fg3',i:'평소의 1~3배'},{n:'상승',c:'fg3',i:'그날 7% 미만'},{n:'수급',c:'fg3',i:'외국인·기관 둘 다 삼'}].filter(()=>/거래대금 1~3배, 그날 7% 미만/.test(txt(pg))))]}},
 '거래량 배수':pg=>{const R=rows(band(pg,/^배수별 다음날/));if(!R.length)return null;return {d:'거래량이 터진 다음 날',v:'더 오르지 않아요',s:'많이 터질수록 오른 비율이 낮아졌어요',l:'stop',p:[bars('다음 날 오른 비율',R.map(r=>({n:r[0],v:N(r[1]),b:r[1],c:'u'})),{plain:1}),bars('다음 날 5% 넘게 빠진 비율',R.filter((r,i)=>i===0||i===R.length-1).map(r=>({n:r[0],v:N(r[3]),b:r[3],c:'d'})),{plain:1})]}},
 '스타일 검색':pg=>{const H=A('h3',pg).map(h=>{const m=X(h).match(/^(\S+) \((\d+)\)/);return m&&{n:m[1],v:+m[2]}}).filter(x=>x),b=pg.querySelector('.band'),hot=H.length&&rows(b,0);if(!H.length)return null;const q=pg.querySelector('h3.hot')?hot.filter(r=>+r[2]>1):[];return {d:first(X(b.querySelector('h2')),/(\d+-\d+-\d+)/).replace(/\d+-0?(\d+)-0?(\d+)/,'$1월 $2일')+' 종가',v:q.length?q.length+'종목 겹쳤어요':'겹친 종목 없어요',s:'여러 투자자 방식에 함께 걸린 종목이에요',l:'wait',p:[tiles('두 가지 이상에 걸린 종목',q.slice(0,6).map(r=>({n:r[0].replace(/^🔥 ?/,''),b:r[2]+'가지',c:'c3'})),{m:'44%'}),bars('방식마다 찾은 종목 수',H.map(x=>({...x,b:x.v+'개',c:'c'})),{plain:1})]}},
 '성적표':pg=>{const b=pg.querySelector('.band'),T=txt(b),m=T.match(/누적 (\d+)건, 적중률 (\d+)%, 평균 시가매수 종가 ([+-][\d.]+)%/);if(!m)return null;const R=A('table',b).map(t=>A('tbody tr',t).map(r=>[...r.cells].map(X))).find(r=>r[0]&&/^[ABC]$/.test(r[0][0]))||[];return {d:first(X(b.querySelector('h2')),/(\d+-\d+-\d+)/).replace(/\d+-0?(\d+)-0?(\d+)/,'$1월 $2일')+'까지 '+m[1]+'건',v:m[2]+'% 맞았어요',s:'시가에 사서 종가에 팔면 평균 '+m[3]+'%였어요',p:[dots('맞은 비율',[{n:'모든 후보',v:+m[2],c:'u'}]),bars('등급별로 맞은 비율',R.map(r=>({n:r[0]+'등급 '+r[1]+'건',v:N(r[2]),b:Math.round(N(r[2]))+'%',c:'u'})),{plain:1})]}},
 '매매일지':pg=>{const s=A('.stat',pg).map(x=>({n:X(x.querySelector('span')),b:X(x.querySelector('b')),c:''}));if(!s.length)return null;return {d:'내 매매',v:'샀으면 바로 적어요',s:'바로 아래 칸에 적으면 성적이 저절로 나와요',p:[list('이 순서로 적어요',['날짜와 종목','산 가격','손절과 목표'],1),tiles('지금까지',s.slice(0,4),{m:'44%'})]}},
 '공부':pg=>{const c=pg.querySelector('.card.lead');if(!c)return null;const m=X(c.querySelector('.jb')).match(/전체 (\d+)개 중 (\d+)번째/);return {d:'오늘의 공부',v:X(c.querySelector('h4')),s:cut(X(c.querySelector('li')),60),p:[m&&bars(null,[{n:'여기까지 왔어요',v:Math.round(m[2]/m[1]*100),b:m[2]+' / '+m[1],c:'c'}],{plain:1,pad:30,max:100})]}},
 '경제 상식':pg=>{const R=rows(pg.querySelector('.band')).filter(r=>/[↑↓]/.test(r[0]+r[1]));if(R.length<3)return null;const g=E('div','fp-e');for(const r of R.slice(0,4)){const s=E('span');for(const q of r[1].split(/([↑↓])/)){if(q==='↑')s.append(E('b0','u','▲'));else if(q==='↓')s.append(E('b0','d','▼'));else s.append(q)}g.append(E('div','',E('b','',cut(r[0].replace('↑','▲').replace('↓','▼'),26)),s))}return {d:'밤사이 바뀐 것을 볼 때',v:'원인과 결과',s:'왼쪽이 움직이면 오른쪽 업종이 움직여요',p:[P(null,g,'▲ 오르거나 늘어요. ▼ 내리거나 줄어요.')]}},
 '일봉 급등':pg=>{let S;try{S=JSON.parse(pg.querySelector('#dsx-s').textContent)}catch(e){return null}return {d:S.d,v:'급등 '+S.n+'종목',s:'소형주가 '+S.small+'종목이에요. 재료를 찾은 것은 '+S.mat+'종목이고, 살 신호는 아니에요',l:'wait',p:[bars('날짜별 급등 종목 수',S.day.map(x=>({n:x[0],v:x[1],b:x[1]+'개',c:'u'})),{plain:1}),bars('누가 많이 샀나',S.who.map(x=>({n:x[0],v:x[1],b:x[1]+'개',c:'u'})),{plain:1})]}},
 '업종 차트':pg=>{let S;try{S=JSON.parse(pg.querySelector('#inx-s').textContent)}catch(e){return null}const q=x=>({n:x[0],v:x[1],b:(x[1]>0?'+':'')+x[1]+'%p',c:x[1]>0?'u':'d'});return {d:S.d,v:S.a.length?S.a[0]+'에 힘과 돈':'힘과 돈이 같이 붙은 업종 없음',s:(S.a.length>1?'그다음은 '+S.a.slice(1).join(', ')+'예요. ':'')+(S.out.length?S.out[0][0]+'에서는 돈이 가장 많이 빠졌어요. ':'')+'살 신호는 아니에요',l:'wait',p:[bars('20일 동안 많이 오른 업종',S.top.map(x=>({n:x[0],v:x[1],b:(x[1]>0?'+':'')+x[1]+'%',c:x[1]>0?'u':'d'})),{plain:1}),bars('시장 거래에서 차지하는 몫이 바뀐 업종',[...S.inn,...S.out].map(q),{plain:1})]}},
 '힘 센 종목':pg=>{let S;try{S=JSON.parse(pg.querySelector('#pwx-s').textContent)}catch(e){return null}return {d:S.d,v:'아주 센 종목 '+S.c[0]+'개',s:'힘은 빠르게 움직인다는 뜻이에요. 살 신호는 아니에요',l:'wait',p:[bars('힘이 가장 센 종목 (100점 만점)',S.top.map(x=>({n:x[0],v:x[1],b:x[1]+'점',c:'u'})),{plain:1,max:100}),bars('5일 안에 10% 오르거나 7% 내린 비율',[{n:'90점, 오름',v:S.test[0][1],b:S.test[0][1]+'%',c:'u'},{n:'90점, 내림',v:S.test[0][2],b:S.test[0][2]+'%',c:'d'},{n:'모든 종목, 오름',v:S.test[1][1],b:S.test[1][1]+'%',c:'u'},{n:'모든 종목, 내림',v:S.test[1][2],b:S.test[1][2]+'%',c:'d'}],{plain:1})]}},
 '종목 모아보기':pg=>{const a=pg.querySelector('.asx');if(!a)return null;const b=a.dataset.buy,n=a.dataset.n.split(',').map(Number),m=mk(''),L=[...plans().values()],inz=L.some(x=>x.now>=x.lo&&x.now<=x.hi);return {d:day(txt(pg))+' 종가',v:b?b.split(', ').length>2?'살 종목 '+b.split(', ').length+'개':b+(inz||!L.length?'만 사요':'만 기다려요'):'살 것 없어요',s:b?(inz||!L.length?'정한 가격 안일 때만 사요':'아직 비싸요. 살 가격까지 내려오면 사요')+'. 나머지 '+W(n[1]+n[2]-b.split(', ').length)+'종목은 보기만 해요':'여기 '+W(n[1]+n[2])+'종목은 모두 보기만 해요',l:b?inz?'go':'wait':'stop',p:[zone('살 수 있는 종목',L)]}},
 '자료 모음':pg=>{const B=A('.band',pg).map(b=>({n:X(b.querySelector('h2')),b:A('li',b).length+'개',c:'c3',h:'#'+b.id}));return B.length?{d:'전에 만든 분석',v:'찾는 자료를 골라요',p:[tiles(null,B)]}:null}
 };
 const orders=pg=>{const b=pg&&band(pg,/^시가베팅 \(/);return rows(b).map(r=>r.length>5&&{n:r[0],now:N(r[2]),lo:N(r[3]),hi:N(r[3]),tgt:N(r[4]),stop:N(r[5])}).filter(x=>x&&x.lo)};
 const rsb=(t,b,n)=>b?bars(t,A('.rsb',b).map(r=>({n:X(r.querySelector('span')),v:N(X(r.querySelector('b')))})).filter(x=>!/^비교/.test(x.n)).slice(0,n||7)):null;
 const dip=()=>P(null,svg('360 120','<path d="M8 104L66 84 92 92 152 20 178 48 200 40 222 58" fill="none" stroke="#d62c2c" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M222 58L346 12" fill="none" stroke="#d62c2c" stroke-width="5" stroke-dasharray="3 11" stroke-linecap="round"/><circle cx="222" cy="58" r="12" fill="#2f9a5b"/><text x="222" y="94" font-size="18" font-weight="700" text-anchor="middle">여기서 사기</text><text x="152" y="13" font-size="14" text-anchor="middle">첫 급등</text>','급등한 뒤 잠깐 내려왔을 때 사는 모양'));
 function build(pg){
  if(!pg||pg.dataset.fp)return;pg.dataset.fp='1';const h0=pg.id==='p0',ph=pg.querySelector('.ph'),f=FP[h0?'홈':X(pg.querySelector('.pt'))];
  let r=null;try{r=f&&f(pg)}catch(e){console.warn('1면',pg.id,e)}
  if(!r||!r.v||/NaN|undefined/.test(r.v+(r.s||'')+(r.d||''))){console.warn('1면 없음',X(pg.querySelector('.pt')));const v=pg.querySelector('.band.vd h2'),b=v||pg.querySelector('.band:not(.pck) h2');r={d:'',v:cut(X(b)||X(pg.querySelector('.pt')),30),s:X(pg.querySelector('.pw')),p:[]}}   // 숫자를 못 읽어도 자리는 똑같이
  const al=(r.p||[]).filter(x=>x);if(window.homeFrame)try{if(homeFrame(pg,r,al,{A,E,X,N,W,mk,plans}))return}catch(e){console.error('틀',pg.id,e)}
  const gz=al.filter(x=>x.classList.contains('fp-pz')),g=al.filter(x=>!gz.includes(x)),len=[...r.v].length,H=E('div','fp-h',r.d?E('p','fp-d',r.d):null,E('div','fp-w',E('p','fp-v'+(len>14?' s':len>8?' m':''),r.v),r.s?E('p','fp-s',r.s):null));
  if(r.l){const L=E('div','fp-l');L.setAttribute('role','img');L.setAttribute('aria-label',{stop:'빨간불, 사지 않기',wait:'노란불, 기다리기',go:'초록불, 살펴볼 때'}[r.l]);L.append(E('i',r.l==='stop'?'fr3':''),E('i',r.l==='wait'?'fy3':''),E('i',r.l==='go'?'fg3':''));H.append(L)}
  const F=E('section','fp',H);F.setAttribute('aria-label','한눈에 보기');if(g.length)F.append(E('div','fp-b',...g));else F.style.gridTemplateColumns='minmax(0,1fr)';if(gz.length)F.append(E('div','fp-b fp-bz',...gz));
  pg.classList.add('fpon');
  if(h0){(pg.querySelector('.fl-home')||pg.firstElementChild).before(F);return}
  ph.after(F);const x=E('div','fp-x');for(const q of ['.pw','.asof','.jump']){const e=ph.querySelector(q);if(e&&q!=='.pw')x.append(e)}if(x.children.length)F.after(x);
  const s=pg.querySelector('.iarc select');if(s){const k=()=>setTimeout(()=>{F.hidden=s.selectedIndex>0},0);pg.querySelector('.iarc').addEventListener('click',k);s.addEventListener('change',k)}
 }
 /* 종목마다 살 가격은 하나: 홈 '살 종목 고르기'의 힘 있는 후보. 모든 화면이 이것을 쓴다(home_facts.py PLAN_FROM) */
 /* 값이 내려오면 살 가격의 위쪽에서 먼저 사지므로 손절(-7%)과 익절(+10%)은 위쪽 가격으로 센다(12/31 점검: 아래쪽 기준이면 -10%가 됐다) */
 const TK=p=>{const u=p<2e3?1:p<5e3?5:p<2e4?10:p<5e4?50:p<2e5?100:p<5e5?500:1e3;return Math.floor(p/u+1e-6)*u};
 let PM=null;const plans=()=>{if(PM)return PM;PM=new Map;const n=window.homeFacts.plan,p=page(n);
   if(p)try{const q=FP[n](p);PM.day=q.d;for(const f of q.p)if(f&&f.classList.contains('fp-pz'))for(const x of f.fpx)PM.set(x.n,{...x,stop:TK(x.hi*.93),tgt:TK(x.hi*1.1)})}catch(e){}
   return PM};
 window.homeFront=build;window.homeRead=(n,pg)=>pg&&!pg.dataset.fp&&FP[n]?FP[n](pg):null;   // 첫 화면 메뉴 칸이 한마디를 읽는다(home_map.py)
 const go=()=>{const p=document.querySelector('.page.on');if(p)build(p)};
 go();new MutationObserver(go).observe(document.querySelector('main')||document.body,{subtree:true,attributes:true,attributeFilter:['class']});
});

/* ===== 살 자리 차트(zone_chart.py) ===== */
(()=>{const mem={},W0=n=>Math.round(n).toLocaleString('ko-KR'),T=p=>window.XH?XH.won(p):W0(p);let nm=null,nc=0;
 const load=n=>mem[n]=mem[n]||(async()=>{const S=window.bcxSrc;if(!S)throw 0;nm=nm||S.names();const r=(await nm).find(r=>r[1]===n);if(!r)throw 0;const s=await S.stock(r[0]);if(!s)throw 0;
  const D=S.un(s,0).filter(b=>b[6]>0);if(D.length<65)throw 0;return D})().catch(e=>{delete mem[n];throw e});
 function study(D,now){const B=D.slice(-120),n=B.length,lo=Math.min(...B.map(b=>b[4])),hi=Math.max(...B.map(b=>b[3])),K=24,st=(hi-lo)/K||1,q=Array(K).fill(0);let up=0,all=0;
  for(const b of B){const[, , ,h,l,c,v]=b,w=h-l;all+=v;up+=(w>0?Math.max(0,Math.min(1,(h-now)/w)):+(h>now))*v;if(w<=0)q[Math.min(K-1,Math.floor((c-lo)/st))]+=v;else for(let i=0;i<K;i++)q[i]+=Math.max(0,Math.min(h,lo+st*(i+1))-Math.max(l,lo+st*i))/w*v}
  const P=[];for(let i=5;i<n-3;i++){const s=B.slice(i-5,i+6);if(B[i][3]===Math.max(...s.map(b=>b[3]))&&B[i-1][3]!==B[i][3])P.push(B[i][3]);if(B[i][4]===Math.min(...s.map(b=>b[4]))&&B[i-1][4]!==B[i][4])P.push(B[i][4])}
  const C=P.map(p=>{const s=P.filter(x=>Math.abs(x/p-1)<=.015);return{p:s.reduce((a,b)=>a+b,0)/s.length,k:s.length}}).filter(x=>x.k>1),av=all/K,Q=q.map((v,i)=>({p:lo+st*(i+.5),v,k:0,t:v>av*1.3&&v>=(q[i-1]||0)&&v>=(q[i+1]||0)})).filter(x=>x.t);
  const pick=(L,s)=>L.filter(x=>{const d=(x.p/now-1)*s;return d>=.003&&d<=.25}).sort((a,b)=>Math.abs(a.p-now)-Math.abs(b.p-now))[0];
  return{lo,st,q,above:Math.round(100*up/all),top:now>=hi*.995,r:pick(C,1)||pick(Q,1)||pick(P.map(p=>({p,k:1})),1)||pick([{p:hi,k:0,e:'최고'}],1),s:pick(C,-1)||pick(Q,-1)||pick(P.map(p=>({p,k:1})),-1)||pick([{p:lo,k:0,e:'최저'}],-1)}}
 window.zoneStudy=study;
 const ma=(D,n)=>{let s=0;return D.map((b,i)=>{s+=b[5];if(i>=n)s-=D[i-n][5];return i>=n-1?s/n:null})};
 function draw(H,D,x,Z){const W=Math.floor(H.clientWidth);if(W<200)return;const G=(W<400?80:88)+(x.now>8e4?9:0),h=W>520?300:264,pw=W-G,top=10,bot=h-24,m=Math.max(40,Math.min(70,Math.floor(pw/5.2))),A=D.slice(-m),off=D.length-A.length,k=A.length,st=pw/(k+1),bw=Math.max(2,Math.min(st*.68,8));
  const near=v=>v&&Math.abs(v/x.now-1)<.25,V=[...A.slice(-40).flatMap(b=>[Math.min(b[3],x.now*1.16),Math.max(b[4],x.now*.86)]),x.now,...(x.lo?[x.lo,x.hi]:[]),...[x.stop,x.tgt,Z.r&&Z.r.p,Z.s&&Z.s.p].filter(near)];let hi=Math.max(...V),lo=Math.min(...V);const pd=(hi-lo)*.05||1;hi+=pd;lo-=pd;
  const y=p=>top+(hi-p)/(hi-lo)*(bot-top),X=i=>(i+.6)*st,f=v=>v.toFixed(1);let s='',id='zc'+(++nc);
  s+='<clipPath id="'+id+'"><rect x="0" y="'+top+'" width="'+f(pw)+'" height="'+(bot-top)+'"/></clipPath><g clip-path="url(#'+id+')">';
  const mq=Math.max(...Z.q);Z.q.forEach((v,i)=>{const a=Z.lo+Z.st*i,b=a+Z.st,ya=Math.max(top,y(b)),yb=Math.min(bot,y(a));if(yb-ya<1)return;const w=v/mq*pw*.46;s+='<rect x="0" y="'+f(ya+.6)+'" width="'+f(w)+'" height="'+f(Math.max(1,yb-ya-1.2))+'" rx="2" opacity=".38" style="fill:var('+((a+b)/2>x.now?'--za':'--zb')+')"/>'});
  const za=x.lo?y(x.hi):0,zb=x.lo?Math.max(za+4,y(x.lo)):0;if(x.lo)s+='<rect x="0" y="'+f(za-(x.hi===x.lo?2:0))+'" width="'+f(pw)+'" height="'+f(zb-za)+'" fill="#2f9a5b" opacity="'+(x.hi===x.lo?1:.32)+'"/>';if(x.lo&&x.hi!==x.lo)s+='<path d="M0 '+f(za)+'H'+f(pw)+'M0 '+f(zb)+'H'+f(pw)+'" stroke="#2f9a5b" stroke-width="1.5"/>';
  A.forEach((b,i)=>{const c=X(i),o=y(Math.max(b[2],b[5])),e=y(Math.min(b[2],b[5]));s+='<g class="'+(b[5]>=b[2]?'zu':'zd')+'"><path d="M'+f(c)+' '+f(y(b[3]))+'V'+f(y(b[4]))+'"/><rect x="'+f(c-bw/2)+'" y="'+f(o)+'" width="'+f(bw)+'" height="'+f(Math.max(1,e-o))+'" stroke="none"/></g>'});
  for(const[n,c]of[[60,'--zn'],[20,'--zm']]){let d='',on=0;ma(D,n).slice(off).forEach((v,i)=>{if(v==null){on=0;return}d+=(on?'L':'M')+f(X(i))+' '+f(y(v));on=1});s+='<path d="'+d+'" fill="none" stroke-width="2.4" stroke-linejoin="round" style="stroke:var('+c+')"/>'}
  s+='</g>';const L=[];const hl=(p,c,t,ds,w)=>{s+='<path d="M0 '+f(y(p))+'H'+f(pw)+'" fill="none" stroke-width="'+w+'"'+(ds?' stroke-dasharray="'+ds+'"':'')+' style="stroke:'+c+'"/>';L.push({y:y(p),c,t})};
  if(near(x.stop))hl(x.stop,'var(--fd)','손절 '+W0(x.stop),'2 4',1.6);if(near(x.tgt))hl(x.tgt,'var(--fu)','익절 '+W0(x.tgt),'2 4',1.6);
  if(Z.r)hl(Z.r.p,'var(--zr)','저항 '+T(Z.r.p),0,2.4);if(Z.s)hl(Z.s.p,'var(--zr)','지지 '+T(Z.s.p),0,2.4);
  if(x.lo)L.push({y:(za+zb)/2,c:'#1b7340',t:x.w?'기다림':'살 자리',g:1});hl(x.now,'var(--ink)','지금 '+W0(x.now),'5 4',1.4);
  s+='<circle cx="'+f(X(k-1)+st*.4)+'" cy="'+f(y(x.now))+'" r="5" style="fill:var(--ink);stroke:var(--card);stroke-width:2"/>';
  L.sort((a,b)=>a.y-b.y);const gp=20;let p=top-6;for(const l of L){l.v=Math.max(l.y,p+gp);p=l.v}p=bot+gp+4;for(const l of[...L].reverse()){l.v=Math.min(l.v,p-gp);p=l.v}
  for(const l of L)s+='<g class="zl"><path d="M'+f(pw)+' '+f(l.y)+'L'+f(pw+6)+' '+f(l.v)+'" fill="none" stroke-width="1.4" style="stroke:'+l.c+'"/><rect x="'+f(pw+6)+'" y="'+f(l.v-9)+'" width="'+f(G-6)+'" height="18" rx="4" style="fill:'+l.c+'"/><text x="'+f(pw+10)+'" y="'+f(l.v+4.5)+'"'+(l.g?' style="fill:#fff"':'')+(l.t.length>11?' textLength="'+(G-13)+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+l.t+'</text></g>';
  let mo=0,lx=-60;A.forEach((b,i)=>{const n=Math.floor(b[0]/100)%100;if(n!==mo){if(mo&&X(i)-lx>40&&X(i)<pw-24){s+='<text class="zx" x="'+f(X(i))+'" y="'+(h-6)+'">'+n+'월</text>';lx=X(i)}mo=n}});
  const xh=JSON.stringify({w:W,h,n:k,l:X(0),s:st,a:top,b:bot,hi,lo,bot,d:A.map(b=>String(b[0])),ink:'var(--ink)',bg:'var(--card)'});
  H.innerHTML='<svg viewBox="0 0 '+W+' '+h+'" role="img" data-xh=\''+xh+'\'>'+s+'</svg>';H.firstChild.setAttribute('aria-label',x.n+' 일봉. '+L.map(l=>l.t).join(', '))}
 const EL=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 window.zoneLegend=np=>{const k=EL('div','zc-k');for(const[c,t,b]of[['','살 자리','z'],['--zr','저항선·지지선'],['--zm','20일선'],['--zn','60일선'],['--za','매물대(지금보다 비싸게 산 물량)','b'],['--zb','매물대(지금보다 싸게 산 물량)','b']]){if(np&&b==='z')continue;const s=EL('span'),i=EL('i',b||'');if(c)i.style.background='var('+c+')';s.append(i,t);k.append(s)}return k};
 /* bar: 예전 초록 막대, x: 종목 {n,now,lo,hi,stop,tgt,w(값 하나만 기다림)}. 그리면 막대를 차트로 바꾼다 */
 window.zoneChart=async(bar,x,ready)=>{const D=await load(x.n);if(!x.now)x.now=D[D.length-1][5];const Z=study(D,x.now),H=EL('div','zc'),N=EL('div','zc-n'),pc=p=>Math.abs((p/x.now-1)*100).toFixed(1)+'% ';
  const c=(a,b,d)=>{const e=EL('div');e.append(EL('span','',a),EL('b','',b),EL('small','',d));N.append(e)};
  c('위 저항',Z.r?T(Z.r.p):'없음',Z.r?pc(Z.r.p)+'위'+(Z.r.e?' (120일 최고)':''):Z.top?'120일 최고 근처':'25% 안에 없음');c('아래 지지',Z.s?T(Z.s.p):'없음',Z.s?pc(Z.s.p)+'아래'+(Z.s.e?' (120일 최저)':''):'25% 안에 없음');c('비싸게 산 물량',Z.above+'%',Z.above>=40?'위에 매물 많음':Z.above<=15?'위가 가벼움':'위에 매물 보통');
  const w=x.w?'기다리는 값':'살 자리',s=Z.s&&Z.s.p;let t='';if(s&&x.lo)t=s>x.hi*1.01?w+'까지 오기 전에 '+T(s)+'에서 먼저 멈출 수 있어요.':s>=x.lo*.99?'지지선이 '+w+(x.w?'과':'와')+' 겹쳐요.':w+(x.w?'이':'가')+' 깨지면 다음 지지선은 '+T(s)+'이에요.';
  bar.replaceWith(H,...(t?[EL('p','zc-s',t)]:[]),N);if(ready)ready(x);let W=0;const go=()=>{const v=H.clientWidth;if(v&&Math.abs(v-W)>2){W=v;draw(H,D,x,Z)}};new ResizeObserver(go).observe(H);go()};
})();
window.homeFacts={"rule": {"weak": {"시장": "약한 장", "사기": "힘 있는 후보만", "돈": "평소의 절반"}, "strong": {"시장": "강한 장", "사기": "힘 있는 후보", "돈": "평소대로"}, "sell": "+10% 익절", "stop": "-7% 손절", "page": {"일정매매": {"sell": "행사 전날까지", "stop": "-12% 손절"}}}, "plan": "살 종목 고르기", "own": ["시가베팅", "9시 정규장"], "warn": {"뉴온": "주의 과열", "진양화학": "주의 작전 신호 3개", "소마젠": "주의 과열", "썸에이지": "주의 작전 신호 2개", "알멕": "주의 과열", "마크로젠": "주의 매도 흔적(추정)", "와이바이오로직스": "주의 작전 신호 2개", "유니온머티리얼": "주의 과열", "프로티나": "주의 작전 신호 2개", "페스카로": "주의 매도 흔적(추정)", "오가노이드사이언스": "주의 매도 흔적(추정)", "하이젠알앤엠": "주의 작전 신호 2개", "우리넷": "주의 매도 흔적(추정)", "에스투더블유": "주의 작전 신호 2개", "지니언스": "주의 과열", "큐리오시스": "주의 과열", "대성하이텍": "주의 작전 신호 2개", "지니너스": "주의 과열", "토모큐브": "주의 매도 흔적(추정)", "큐리옥스바이오시스템즈": "주의 과열", "쿠콘": "주의 매도 흔적(추정)", "윈스테크넷": "주의 매도 흔적(추정)", "온코크로스": "주의 작전 신호 2개", "LG씨엔에스": "주의 매도 흔적(추정)", "한화솔루션": "주의 과열", "카카오페이": "주의 매도 흔적(추정)", "OCI홀딩스": "주의 과열", "에코프로머티": "주의 과열", "미래에셋생명": "주의 매도 흔적(추정)", "에스엘": "주의 매도 흔적(추정)", "LS에코에너지": "주의 매도 흔적(추정)", "SK이터닉스": "주의 과열", "HD현대에너지솔루션": "주의 과열", "비에이치": "주의 과열", "DB": "주의 매도 흔적(추정)", "삼양바이오팜": "주의 과열", "광전자": "주의 매도 흔적(추정)", "흥아해운": "주의 과열", "디아이씨": "주의 매도 흔적(추정)", "삼진제약": "주의 매도 흔적(추정)", "계룡건설": "주의 과열", "화신": "주의 매도 흔적(추정)", "MH머트리얼즈": "주의 과열", "현대비앤지스틸": "주의 매도 흔적(추정)", "KTcs": "주의 매도 흔적(추정)", "삼성공조": "주의 매도 흔적(추정)", "아이티센씨티에스": "주의 매도 흔적(추정)", "덕성": "주의 매도 흔적(추정)", "깨끗한나라": "주의 매도 흔적(추정)", "유니온": "접근금지", "삼천당제약": "주의 과열", "안랩": "주의 과열", "펩트론": "주의 과열", "서진시스템": "주의 과열", "스피어": "주의 과열", "성호전자": "주의 매도 흔적(추정)", "HK이노엔": "주의 매도 흔적(추정)", "에이치브이엠": "주의 과열", "알지노믹스": "주의 과열", "신성델타테크": "주의 매도 흔적(추정)", "코오롱티슈진": "주의 매도 흔적(추정)", "제이에스링크": "주의 과열", "엑시콘": "주의 매도 흔적(추정)", "삼표시멘트": "주의 과열", "코나아이": "주의 매도 흔적(추정)", "리브스메드": "주의 매도 흔적(추정)", "아주IB투자": "주의 과열", "HLB이노베이션": "주의 매도 흔적(추정)", "카페24": "주의 매도 흔적(추정)", "위메이드": "주의 매도 흔적(추정)", "KH바텍": "주의 과열", "노타": "주의 과열", "아이씨티케이": "주의 매도 흔적(추정)", "드림시큐리티": "주의 매도 흔적(추정)", "쓰리빌리언": "주의 과열", "한국정보통신": "주의 매도 흔적(추정)", "바이넥스": "주의 과열", "빛과전자": "주의 매도 흔적(추정)", "한국알콜": "주의 과열", "강원에너지": "주의 과열", "엠로": "주의 매도 흔적(추정)", "보성파워텍": "주의 매도 흔적(추정)", "바이오니아": "주의 과열", "GC메디아이": "주의 과열", "지어소프트": "주의 매도 흔적(추정)", "한컴위드": "주의 매도 흔적(추정)", "솔트룩스": "주의 매도 흔적(추정)", "갤럭시아머니트리": "주의 매도 흔적(추정)", "미래나노텍": "주의 과열", "아톤": "접근금지", "AP위성": "주의 매도 흔적(추정)", "나노엔텍": "주의 과열", "메쥬": "주의 과열", "이랜시스": "주의 매도 흔적(추정)", "SV인베스트먼트": "주의 매도 흔적(추정)", "그린광학": "주의 매도 흔적(추정)", "이글루": "주의 과열", "폴라리스오피스": "주의 매도 흔적(추정)", "아가방컴퍼니": "주의 매도 흔적(추정)", "지투파워": "주의 과열", "케이씨에스": "주의 매도 흔적(추정)", "아크릴": "주의 과열", "오르비텍": "주의 과열", "흥구석유": "주의 과열", "켄코아에어로스페이스": "주의 과열", "아진엑스텍": "주의 매도 흔적(추정)", "드림씨아이에스": "주의 과열", "뷰노": "주의 매도 흔적(추정)", "더블유씨피": "주의 과열", "노바텍": "주의 매도 흔적(추정)", "나인테크": "주의 과열", "샌즈랩": "주의 매도 흔적(추정)", "링네트": "주의 매도 흔적(추정)", "오파스넷": "주의 매도 흔적(추정)", "나라스페이스테크놀로지": "주의 과열", "메타바이오메드": "주의 매도 흔적(추정)", "파워로직스": "주의 매도 흔적(추정)", "이스트소프트": "주의 매도 흔적(추정)", "케이엔솔": "주의 매도 흔적(추정)", "MDS테크": "주의 매도 흔적(추정)", "지에프아이": "주의 과열", "와이즈버즈": "주의 매도 흔적(추정)", "이엔셀": "주의 매도 흔적(추정)", "한국전자인증": "주의 매도 흔적(추정)", "아우토크립트": "주의 과열", "바이오톡스텍": "주의 매도 흔적(추정)", "아이티센엔텍": "주의 매도 흔적(추정)", "그린리소스": "주의 매도 흔적(추정)", "알서포트": "주의 매도 흔적(추정)", "오픈베이스": "주의 매도 흔적(추정)", "아이로보틱스": "주의 매도 흔적(추정)", "케이사인": "접근금지", "코위버": "주의 매도 흔적(추정)", "현우산업": "주의 매도 흔적(추정)", "셀바스헬스케어": "주의 과열", "인스피언": "주의 매도 흔적(추정)", "노랑풍선": "주의 매도 흔적(추정)", "휴네시온": "주의 매도 흔적(추정)", "티플랙스": "주의 과열", "유비벨록스": "주의 매도 흔적(추정)", "코츠테크놀로지": "주의 매도 흔적(추정)", "아이엠비디엑스": "주의 매도 흔적(추정)", "모니터랩": "주의 과열", "토마토시스템": "주의 과열", "아이티센피엔에스": "주의 매도 흔적(추정)", "한패스": "주의 매도 흔적(추정)", "서울전자통신": "주의 매도 흔적(추정)", "벡트로보틱스": "주의 과열", "자이언트스텝": "주의 매도 흔적(추정)", "지란지교시큐리티": "주의 매도 흔적(추정)", "오리엔트정공": "접근금지", "라닉스": "주의 매도 흔적(추정)"}};

/* ===== 공통 틀(home_frame.py) ===== */
{const FR={"doc": ["급뉴스 노트", "순서대로 보기", "매매일지", "지난 브리핑", "날짜별 노트", "공부", "경제 상식", "자료 모음", "성적표"], "slot": [[3, "^종목과 차트|섹터와 종목 차트|종목별 실적과 차트|매물대 차트|볼 종목과 차트|차트로|분봉으로|돈이 몰린 곳, 분봉|지수와 종목 차트|흐름과 같이 뛴|사그라들 때까지"], [2, "종목 전체|급등전조 후보|순환매 지도|스타일 검색 \\(|종목별 판정|^눌림목 \\("], [5, "성적|통했나|백테스트|확률표|채점|모의|과거|샀다면|따라 사면|공식대로 사면|들어가면 어떻게|어떻게 끝났나|기록$|기록 |날마다 쌓는|상한가 다음 날|미리 알 수 있나|통한 조건|안 통한|언제 사야 하나|벌어진 폭과 수익|비교$|일봉에 더하면|실제로 계산|크게 오른 종목은 전날|각도 결과|분봉 결과|신호별로 확인한|공식이 있나|어떻게 셌나|오르기 전에 알 수|오늘 결과$|믿을|한계"], [4, "기준|조건|방법|순서|규칙|원칙|왜 |이유|원리|피할 모양|나무|갈림길|뺀 종목|패스한|이렇게|누가 어떻게|시장이에요|기법|읽는 법|보는 법|고르는 법|계산법|어디서 나와야|켜지는 신호|무엇이 다른가|볼 점|어떻게 쓰나|드러나는 흔적"], [2, "종목|후보|주문|관찰|추천|TOP|가격|자리|시가베팅 \\(|급등전조|스타일 검색|달력|이슈|나온 날짜|지도|테마|재료|공시|뉴스|수급|신호가 켜진|돌파|정배열"], [4, "한눈에|오른 회사와|결론|요약|지표|시나리오|소식|일정|지수|점검|증시|강했던|벽|어땠나|알아둘|섹터|장중 눌림목"]], "open": "달력$|^장중에 새로 나온 뉴스 분석|한 줄로 보기$|분봉으로 보기|지금 뉴스와 돈|지수와 종목 차트|결론, 돈이 몰린 곳|^추천$|볼 종목과 차트|덜 오른|후발주|간 종목과 못 간|^실적이 뛰어난|^어느 섹터가 좋은가", "rows": {"차트로 고르기": ["모양이 맞는 종목", ".csp-l button", "b", ".up,.dn", ""], "세력 추정": ["큰손 흔적이 많은 종목", ".sfc-l button", "b", ".up,.dn", "small:last-of-type"], "밴드·20일선 돌파": ["조건을 많이 맞춘 종목", ".bkr", "strong", ".up,.dn", ".bkt"], "작전주 구별": ["위험 신호가 켜진 종목 (사지 않기)", ".bkr:has(.wn)", "strong", ".up,.dn", ".bkt"], "종가베팅": ["조건에 걸린 종목 (보기만)", "table.cst tr:has(td)", "td", ".up,.dn", "td small"], "두 배 종목": ["실제로 크게 오른 종목 (이미 오른 것, 사지 않기)", ".dbl-ok button", "b", "", "small"], "이동평균선": ["지켜보는 종목", ".rsp", "h3", "", ""], "재료 속보판": ["네 가지가 다 맞는 종목 (모의)", ".cb-c:has(.cb-q)", ".cb-h b", ".up,.dn", ""], "강한 테마": ["덜 오른 종목 (보기만)", "li", "*덜 오른 종목", "", ""], "순환매": ["불붙은 테마의 대장주 (보기만)", "tr.hot td[data-l^=대장주]", "*", "", ""], "세력주 TOP10": ["먼저 지켜볼 종목", "#fsm-s", "json", "", ""]}, "own": ["장전브리핑", "장중 10시", "장마감", "밤 9시 종합 정리", "순환매", "시가베팅", "장중 눌림목", "세력주", "종가베팅", "차트로 고르기", "급등전조", "날짜별 노트", "지난 브리핑"], "report": ["홈", "장전브리핑", "장중 10시·3시", "장마감", "밤 9시", "추천"]};
const NM=['','결론','종목·가격','차트','이유','성적'],NAV=['','결론','종목','차트','이유','성적'];
const RX=FR.slot.map(([k,r])=>[k,new RegExp(r)]),OP=new RegExp(FR.open);
const slotOf=t=>{for(const [k,r] of RX)if(r.test(t))return k;return 0};
window.homeSlot=slotOf;
window.homeFrame=(pg,r,al,U)=>{
 const {A,E,X,W,mk}=U,h0=pg.id==='p0',name=h0?'홈':X(pg.querySelector('.pt')),doc=FR.doc.includes(name),ph=pg.querySelector('.ph'),B=A('.band',pg).filter(b=>b.parentElement===pg),F0=window.homeFacts;
 pg.classList.add('fpon','fron');
 if(!ph.querySelector('.tabs')){const t=E('nav','tabs',E('button','',h0?'홈':name));t.setAttribute('aria-label','지금 화면');t.firstChild.type='button';t.firstChild.setAttribute('aria-current','page');ph.querySelector('.pt').after(t)}
 /* 날짜 고르기는 어느 화면이든 제목 바로 아래 */
 const pck=B.find(b=>b.classList.contains('pck'))||B.find(b=>b.querySelector('.iarc')&&/^날짜별 보기/.test(X(b.querySelector('h2'))));let own2=null;
 if(pck){if(!pck.classList.contains('pck')){pck.classList.add('pck','fr-p');pg.classList.add('fr-new');const ib=pck.querySelector('.iab'),z=t=>t.replace(/\s/g,''),rest=z(B.filter(b=>b!==pck).map(b=>b.textContent).join('')),L=ib?A('li,td,p',ib).map(e=>z(e.textContent)).filter(t=>t.length>6):[];
   if(L.some(t=>!rest.includes(t))){own2=E('section','band',E('h2','','이날 글 그대로 보기'));const d=E('div','');d.innerHTML=ib.innerHTML;A('[id]',d).forEach(e=>e.removeAttribute('id'));A('script',d).forEach(e=>e.remove());own2.append(d)}}
  ph.after(pck)}
 if(pck||FR.own.includes(name))new MutationObserver(()=>{const d=ph.querySelector('.dar');if(d&&!pg.classList.contains('past'))pg.append(d)}).observe(ph,{childList:true});   // 날짜 고르기가 두 개면 헷갈리므로 '더 오래된 날짜'는 맨 아래로
 if(!pck&&FR.own.includes(name)&&!doc)ph.querySelector('.tabs').after(E('p','fr-d2','지난 날짜는 이 화면 아래 날짜 칸에서 골라요'));
 /* 1 결론 */
 const ext=A(':scope>:not(.pt,.pw,.asof,.jump,.tabs,.dar,.dar-n,.fr-d2)',ph);if(ext.length){const b=B.find(b=>b!==pck&&!b.classList.contains('vd'));if(b&&b.querySelector('h2'))b.querySelector('h2').after(...ext)}
 const as=X(ph.querySelector('.asof')),rd=r.d||'',YO='일월화수목금토',dt=t=>{const q=t.match(/^\s*(\d+)(?:월 |\/)(\d+)(?!\d)일?(?: ?\(.\))?/);if(!q||/^일?까지/.test(t.slice(q[0].length)))return '';const n=new Date;let y=n.getFullYear();if(+q[1]>n.getMonth()+2)y--;if(n.getMonth()===11&&+q[1]===1)y++;return +q[1]+'월 '+ +q[2]+'일 ('+YO[new Date(y,q[1]-1,+q[2]).getDay()]+')'+t.slice(q[0].length).replace(/[·,]/g,' ').replace(/ (종합 정리|자료|기준|글).*/,'').replace(/\s+/g,' ').replace(/ $/,'')};
 const ad=as.match(/\d+월 \d+일(?: \(.\))?(?: (?:종가|아침|저녁|밤|장마감|오전 10시|오후 3시))?/),up=as.match(/갱신 (\d+\/\d+)/),isD=!!dt(rd),when=dt(rd)||(ad?dt(ad[0]):up?dt(up[1])+' 갱신':dt((X(document.querySelector('.top')).match(/(\d+\/\d+) \d+:\d+ 갱신/)||[])[1]||'')+' 갱신');
 const L=E('div','fp-l');L.setAttribute('role','img');L.setAttribute('aria-label',{stop:'빨간불',wait:'노란불',go:'초록불'}[r.l]||'신호 없음');L.append(E('i',r.l==='stop'?'fr3':''),E('i',r.l==='wait'?'fy3':''),E('i',r.l==='go'?'fg3':''));
 const len=[...r.v].length,H=E('div','fp-h',E('p','fr-t',E('b','',r.l?L:null,r.l?r.w||{stop:'사지 않기',wait:'기다리기',go:'조건 맞음'}[r.l]:doc?'읽고 적기':'참고'),E('span','',when)),E('div','fp-w',E('p','fp-v'+(len>14?' s':len>8?' m':''),r.v),!isD&&rd?E('p','fr-q',rd):null,r.s?E('p','fp-s',r.s):null));
 const F=E('section','fp fr-f',H);F.setAttribute('aria-label','결론');
 const m=mk(''),R=m&&F0.rule[m.k<m.a?'weak':'strong'];
 if(R&&!doc){const Z={...F0.rule,...F0.rule.page[name]},c=(a,b,s)=>E('div','',E('dt','',a),E('dd','',b,E('small','',s)));F.append(E('dl','fr-r',c('시장',R['시장'],'코스피 '+W(Math.round(m.k))+' / 기준 '+W(Math.round(m.a))),c('살 수 있는 것',R['사기'],R['돈']),c('팔 때',Z.sell,Z.stop)))}
 if(h0)pg.prepend(ph);(pck||ph).after(F);
 const figs=al.filter(f=>!/기준선/.test(f.querySelector('svg')?.getAttribute('aria-label')||''));
 const fold=(b,on)=>{if(!b.classList.contains('fold')){const h=b.querySelector('h2');if(!h)return;const t=E('button','',...h.childNodes);t.type='button';h.append(t);b.classList.add('fold');t.addEventListener('click',()=>{const v=!b.classList.contains('op');b.classList.toggle('op',v);t.setAttribute('aria-expanded',v)});}
  b.classList.toggle('op',!!on);const t=b.querySelector('h2 button');t.setAttribute('aria-expanded',!!on);t.addEventListener('click',()=>setTimeout(()=>dispatchEvent(new Event('resize')),0))};
 if(doc){let at=F;if(figs.length){const s=E('section','fr-s',E('div','fr-b fp',...figs));s.style.paddingTop='14px';at.after(s);at=s}return true}
 /* 자리 나누기 */
 const S={1:[],2:[],3:[],4:[],5:[]},G={2:[],3:[],4:[],5:[]},stock=[];
 if(own2)B.push(own2);for(const b of B){if(b===pck)continue;if(b.classList.contains('vd')){S[1].push(b);continue}const h=b.querySelector('h2'),c=h?h.cloneNode(true):E('i');c.querySelector('.when')?.remove();S[h0?1:b===own2?4:slotOf(X(c))||4].push(b)}
 for(const f of figs){const t=f.querySelector(':scope>p:first-child')?X(f.firstElementChild):'',x=f.fpx,k=(f.children[t?1:0]?.getAttribute('class')||'')+' ';
  if(f.classList.contains('fp-pz')||x&&(/다 맞음/.test(t)||/종목|주문/.test(t)&&!/종목 수|비율|테마|\(5%|어디 있나|나온 종목이|종목은 |비교|평균|평균선/.test(t)))stock.push([t,x]);
  else if(/fp-m |^$/.test(k)&&f.querySelector('svg'))G[3].push(f);
  else if((k.includes('fp-o ')||/비율|평균|성적|샀다면|맞은|수익|불붙으면|급등한 날 누가/.test(t))&&!/평균선|이미/.test(t))G[5].push(f);else G[4].push(f)}
 /* 2 종목·가격: 같은 종목은 어느 화면에서든 같은 살 가격 */
 const weak=m&&m.k<m.a,own=!weak&&F0.own.includes(name),PL=U.plans(),WN=['과열·세력 이탈','작전주 구별'].includes(name)?{}:F0.warn||{},seen=new Set,rowsAll=[],lists=[];
 const RW=FR.rows[name];if(RW&&!stock.some(s=>s[1]?.length)){const [t,q,ns,cs,ss]=RW,L=[],pc=(e,k)=>k&&e.querySelector(k),nm=x=>{const c=x.cloneNode(true);A('small,span',c).forEach(z=>z.remove());return X(c).replace(/ [\d,]+원.*$/,'')};
  for(const e of A(q,pg)){if(ns==='json')try{for(const x of JSON.parse(e.textContent).top)L.push({n:x.n,s:'위에 남은 매물 '+Math.round(x.ab)+'%'})}catch(_){}
   else if(ns[0]==='*'){const T=X(e);if(ns.length>1&&!T.includes(ns.slice(1)))continue;for(const x of T.matchAll(/([가-힣A-Za-z&][가-힣A-Za-z0-9&.]*) ?\(([+-][\d.]+)%\)/g))L.push({n:x[1],v:+x[2]});if(ns==='*'&&!/%/.test(T)&&T)L.push({n:T.split(/[,·(]/)[0].trim(),s:X(e.parentElement.querySelector('[data-l=테마]'))})}
   else{const n=pc(e,ns);if(!n)continue;const v=pc(e,cs),d=pc(e,ss),k=v&&X(v).match(/[+-]?[\d.]+/);L.push({n:nm(n),v:k?+k[0]:null,s:d?X(d):''})}
   if(L.length>=6)break}
  if(L.length)stock.push([t,L.filter(x=>x.n&&x.n.length<16).slice(0,6)])}
 if(FR.report.includes(name)&&!stock.some(s=>s[1]?.length)&&PL.size)stock.push(['살 가격을 정해 둔 종목',[...PL.values()]]);
 let pday='';
 for(const [t,xs] of stock){const q=E('div','fr-l');for(const x0 of xs||[]){if(!x0||seen.has(x0.n))continue;const nm=x0.n.replace(/\(\d+\)/,'').trim();seen.add(x0.n);const p=own?null:PL.get(nm),x={...x0,n:nm};
   if(p){for(const k of ['lo','hi','stop','tgt','w','now'])if(p[k]!=null)x[k]=p[k];pday=PL.day}else if(!own&&weak&&x.lo){x.rec=1;x.b='기록만';x.now=0;if(x.w)x0.s='기다리던 값 '+W(x.lo)+'원'}   // 약한 장에는 힘 있는 후보에만 살 가격을 보인다
   const pc=x.rec?null:x.now&&x.hi?(x.now>x.hi?[((1-x.hi/x.now)*100).toFixed(1)+'% 내리면','u']:x.now<x.lo?['살 값보다 아래','d']:[x.w?'기다리던 값':'살 자리 안','k']):null,v=pc||(x0.v!=null&&x.b==null?[(x0.v>0?'+':'')+x0.v+'%',x0.v>0?'u':'d']:x.b!=null?[x.b,'']:null);
   const e=E('button','fr-w',E('strong','',nm,x.now?E('small','',W(x.now)+'원'):null),v?E('em',v[1],v[0]):null,WN[nm]?E('span','fr-wn',WN[nm]):null,x0.s?E('span','',x0.s):null);e.type='button';
   if(x.lo&&!x.rec){if(p&&x.hi!==x.lo&&!x0.s)e.append(E('span','','손절과 익절은 '+W(x.hi)+'원에 샀을 때 값이에요'));const c=(k,a,b)=>E('div',k,E('dt','',a),E('dd','',b));e.append(E('dl','',c('s','손절',x.stop?W(x.stop):F0.rule.stop.split(' ')[0]),c('b',x.w?'기다리는 값':'살 때',W(x.lo)+(x.hi!==x.lo?'~'+W(x.hi):'')),c('t','익절',x.tgt?W(x.tgt):F0.rule.sell.split(' ')[0])))}
   e.addEventListener('click',()=>{const i=rowsAll.findIndex(z=>z.n===nm);if(i>=0){pickC(i);go(3)}});x.el=e;q.append(e);rowsAll.push(x)}
  if(q.children.length)lists.push(E('p','fr-c',t||'볼 종목'),q)}
 const hold=A('.lb',pg).filter(b=>/^(보유|팔 것|들고)/.test(X(b))).slice(0,2).map(b=>X(b.parentElement));
 for(const t of hold)lists.push(E('p','fr-c','들고 있는 종목'),E('p','fp-s',t.replace(/^(보유|팔 것)\s*/,'')));
 if(lists.length)G[2]=[E('div','',...lists)];
 /* 3 차트 */
 let tok=0,ci=-1,pickC=()=>{};const ch=rowsAll.filter(x=>x.n.length<16).slice(0,8);
 const TW=pg.querySelector('.twx');   // 두 배 종목: 화면 안에 자기 차트가 있어 틀 차트를 또 그리지 않고 그 단추를 눌러 준다
 if(TW){pickC=i=>{const x=rowsAll[i],b=x&&[...TW.querySelectorAll('[data-i]')].find(z=>z.firstChild.textContent.trim()===x.n);if(!b)return;for(const r of rowsAll)r.el.classList.toggle('on',r===x);TW.querySelector('[data-k='+b.closest('[data-g]').dataset.g+']').click();b.click()}}
 else if(pg.querySelector('.asx')){}   // 종목 모아보기: 자기 고정 차트가 있다(all_stocks_section.py)
 else if(ch.length&&window.zoneChart&&window.bcxSrc!==undefined){const K=E('div','fr-k'),host=E('div','fr-g fp-z');
  pickC=i=>{const x=rowsAll[i];if(!x)return;ci=i;const t=++tok;for(const b of K.children)b.setAttribute('aria-pressed',b.textContent===x.n);for(const r of rowsAll)r.el.classList.toggle('on',r===x);
   host.textContent='';const z=E('div','fp-zt'),bx=E('div','',z);host.append(bx);zoneChart(z,x.rec?{n:x.n,now:x.now,el:0}:{...x,el:0},()=>{if(t===tok)bx.append(zoneLegend(!x.lo||x.rec))}).catch(()=>{if(t===tok){host.textContent='';host.append(E('p','',x.n+' 차트 자료가 아직 없어요.'));host.style.minHeight='0'}})};
  for(const x of ch){const b=E('button','',x.n);b.type='button';b.addEventListener('click',()=>pickC(rowsAll.indexOf(x)));K.append(b)}
  const w=E('div','',K,host);G[3].unshift(w);G[3].one=1;setTimeout(()=>pickC(rowsAll.indexOf(ch[0])),0)}
 /* 그리기 */
 const N=E('nav','fr-n'),sec={};N.setAttribute('aria-label','이 화면에서 볼 자리');let at=F;const add=e=>{at.after(e);at=e};
 const go=k=>{(k===1?F:sec[k]).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})};
 add(N);
 const V1=S[1];for(const b of V1){const h=b.querySelector('h2');if(!h)continue;fold(b,false);const t=h.querySelector('button');t.prepend(E('span','fr-hs','결론 글 다 보기'));for(const c of [...t.childNodes].slice(1)){const s=E('span','fr-hd');s.append(c);t.append(s)}}
 S[4].unshift(...V1);
 for(const k of [2,3,4,5]){const n=G[k].length+S[k].length,s=E('section','fr-s'+(n?'':' no'),E('header','',E('i','',k),E('h2','',NM[k]),E('small','',!n?'이 화면에는 없어요':k===2&&pday?pday+' 가격':'')));sec[k]=s;
  if(G[k].length)s.append(E('div','fr-b fp'+(k===2||G[k].one?' fr-one':''),...G[k]));
  let op=G[k].length;S[k].forEach((b,i)=>{s.append(b);if(V1.includes(b)&&S[k].length>V1.length)return;const t=X(b.querySelector('h2'));const on=OP.test(t.replace(/\d+월 \d+일 \(.\).*$/,''))||!op&&!/한계|믿을|방법/.test(t);if(on)op=1;if(V1.includes(b)){if(on)b.querySelector('h2 button').click()}else fold(b,on)});
  add(s)}
 {const w=E('div','fr-2');sec[2].before(w);w.append(sec[2],sec[3]);
  const AX=pg.querySelector('.asx');if(AX){const s=E('section','fr-s asx-w');s.setAttribute('aria-label','차트와 종목 목록');AX.plan=PL;F.after(s);s.append(AX);w.hidden=N.hidden=true}}   // 종목과 차트는 넓은 화면에서 나란히(모양은 home_map.py)
 if(h0){const fl=document.querySelector('.fl-home');if(fl){N.after(fl);document.querySelector('.top')?.classList.remove('fl-top')}}   // 첫 화면의 모든 메뉴는 home_map.py
 for(const b of A('.fr-s>.band.op',pg))if(b.offsetHeight>4200){b.classList.add('fr-cl');const m=E('button','fr-mo','더 보기');m.type='button';m.addEventListener('click',()=>{b.classList.remove('fr-cl');m.remove()});b.after(m)}
 for(const k of [1,2,3,4,5]){const b=E('button',k===1?'on':'',NAV[k]);b.type='button';b.disabled=k>1&&sec[k].classList.contains('no');b.addEventListener('click',()=>go(k));N.append(b)}
 const spy=()=>{if(!pg.classList.contains('on')||!N.offsetHeight)return;const y=N.getBoundingClientRect().bottom+90;let c=1;for(const k of [2,3,4,5])if(!sec[k].classList.contains('no')&&sec[k].getBoundingClientRect().top<y)c=k;[...N.children].forEach((b,i)=>b.classList.toggle('on',i+1===c))};
 let w=0;addEventListener('scroll',()=>{if(!w){w=1;requestAnimationFrame(()=>{w=0;spy()})}},{passive:true});
 const q=pg.querySelector('.pck .iarc select');if(q){const f=()=>setTimeout(()=>{pg.classList.toggle('fr-old',q.selectedIndex>0);if(pck.classList.contains('fr-p'))pg.classList.toggle('fr-new',q.selectedIndex<1)},0);pg.querySelector('.pck .iarc').addEventListener('click',f);q.addEventListener('change',f)}
 dispatchEvent(new Event('resize'));return true};
addEventListener('DOMContentLoaded',()=>{const t=document.querySelector('.top'),f=()=>{const s=getComputedStyle(t);document.documentElement.style.setProperty('--frt',(s.position==='sticky'?Math.max(0,t.offsetHeight+(parseFloat(s.top)||0)):0)+'px')};if(t){f();new ResizeObserver(f).observe(t)}})}

/* ===== 첫 화면 메뉴판(home_map.py) ===== */
addEventListener('DOMContentLoaded',()=>{try{
 const IC={"장세 신호등": "M9 3h6v18H9zM12 6v2M12 11v2M12 16v2", "실시간 뉴스": "M4 12a8 8 0 0 1 8-8M4 12a8 8 0 0 0 8 8M12 8v4l3 2M17 4l3 3M20 12a8 8 0 0 1-8 8", "급뉴스 노트": "M6 3h12v18H6zM4 7h4M4 12h4M4 17h4M13 7l-3 5h4l-3 5", "뉴스 분석": "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-3 2M7 9h7M7 13h7M7 16h4", "재료 속보판": "M13 3L5 14h6l-1 7 8-11h-6z", "급등 검색": "M4 18l6-6 4 3 6-9M15 6h5v5", "순서대로 보기": "M10 6h10M10 12h10M10 18h10M4 5l1.5-1v5M4 12h2.5L4 15h2.5M4 18h2.5", "장전브리핑": "M3 18h18M6 18a6 6 0 0 1 12 0M12 5v3M4.5 9.5l2 1.5M19.500 9.5l-2 1.5", "장중 10시·3시": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5h4", "장마감": "M3 18h18M7 18a5 5 0 0 1 10 0M12 4v6M9 8l3 3 3-3", "밤 9시": "M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z", "날짜별 노트": "M6 3h12v18H6zM9 8h6M9 12h6M9 16h3M4 7h3M4 12h3M4 17h3", "지난 브리핑": "M4 12a8 8 0 1 0 3-6M4 4v4h4M12 8v4l3 2", "일정매매": "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4", "실적 달력": "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 17v-2M12 17v-5M16 17v-3", "8시 넥스트레이드": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l-4 2", "9시 정규장": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5H7", "시가베팅": "M5 20V8M5 8l-2 3M5 8l2 3M12 6v14M10 9h4v7h-4zM19 4v14M17 7h4v6h-4z", "장중 눌림목": "M3 17l6-10 4 6 2-1 6-7M13 13v6M11 17l2 2 2-2", "종가베팅": "M5 4v14M3 7h4v7H3zM12 6v14M10 9h4v7h-4zM19 20V8M17 12l2-4 2 4", "급등주": "M12 21V4M6 10l6-6 6 6M5 21h14", "상한가 연구": "M4 4h16M12 21V8M7 13l5-5 5 5", "종목 모아보기": "M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z", "일봉 급등": "M5 20v-5M5 17h0M10 20v-8M15 20V4M15 4l-3 3M15 4l3 3M3 20h18", "힘 센 종목": "M13 3L5 13h6l-1 8 8-11h-6z", "살 종목 고르기": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8 12l3 3 5-6", "추천": "M12 4l2.400 5 5.600.700-4 3.900 1 5.400-5-2.700-5 2.700 1-5.400-4-3.900 5.600-.700z", "내일 후보·반전": "M4 6c4 0 5 12 9 12 3 0 4-6 7-10M16 8h4v4", "급등전조": "M3 19h18M5 19c5 0 9-3 11-13M16 6l-3 2M16 6l2 3", "다음 재료·종목": "M5 12h13M13 6l6 6-6 6M4 5v14", "대선·정책주": "M4 12h16v8H4zM8 12V4h8v8M10 8l1.5 1.5L14 6.5", "자본시장 정책": "M3 9l9-5 9 5zM5 9v9M10 9v9M14 9v9M19 9v9M3 20h18", "실적 성장주": "M12 21v-9M12 12c0-4 3-6 7-6 0 4-3 6-7 6M12 15c0-3-2-5-6-5 0 3 2 5 6 5", "자사주 공시": "M7 3h8l4 4v14H7zM15 3v4h4M10 13h6M10 17h6", "두 배 종목": "M4 8l4 8M8 8l-4 8M12 10a2.500 2.500 0 1 1 5 0c0 2-5 4-5 6h6", "강한 테마": "M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3 0-6 1-9z", "순환매": "M5 9a8 8 0 0 1 14-1M19 4v4h-4M19 15a8 8 0 0 1-14 1M5 20v-4h4", "다시 뛰는 테마": "M3 18c2-8 5-8 7 0 2-5 4-5 6 0M16 18c1-6 3-9 5-12", "세력주 TOP10": "M4 18l-1-11 5 4 4-7 4 7 5-4-1 11z", "과열·세력 이탈": "M12 3l9 17H3zM12 9v5M12 17v.5", "작전주 구별": "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 9l6 6M15 9l-6 6", "외인·기관 기법": "M4 20V9h6v11M10 20V4h10v16M13 8h1M16 8h1M13 12h1M16 12h1M3 20h18", "방송·카페 추천": "M4 7h16v11H4zM9 3l3 4 3-4M10 10l5 2.500-5 2.500z", "차트로 고르기": "M6 4v16M4 8h4v7H4zM13 3v14M11 6h4v6h-4zM20 7v13M18 10h4v6h-4z", "업종 차트": "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 19l3-4 2 2 3-4", "이동평균선": "M3 16c6 0 8-10 18-10M3 11c6 2 10 0 18 0M3 6c6 4 10 10 18 10", "주봉·월봉": "M4 19V9h3v10M10 19V5h3v14M16 19v-7h3v7M3 21h18", "월봉~3분봉 탄력": "M4 20h4v-5H4zM10 20h4V10h-4zM16 20h4V4h-4z", "밴드·20일선 돌파": "M3 10h18M3 16h18M4 19l6-5 3 2 7-12M16 4h4v4", "거래량 배수": "M5 20v-4M10 20v-6M15 20V4M20 20v-9M3 20h19", "스타일 검색": "M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12M15 15l5 5", "성적표": "M4 20h16M7 20v-6M12 20V6M17 20v-9M4 4v16", "매매일지": "M5 20l1-4L17 5l3 3L9 19zM14 8l3 3", "공부": "M12 7c-2-2-5-2-8-2v13c3 0 6 0 8 2 2-2 5-2 8-2V5c-3 0-6 0-8 2zM12 7v13", "경제 상식": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18", "자료 모음": "M3 6h6l2 2h10v11H3z", "내 일정": "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M9 15l2 2 4-4", "내 일기": "M6 3h13v18H6zM6 3v18M3 7h5M3 12h5M3 17h5M11 8h5M11 12h5", "내 용돈": "M3 7h15v13H3zM3 7l11-4v4M18 11h3v5h-3a2.5 2.5 0 0 1 0-5"},SH={"실시간 뉴스": "돈 붙은 뉴스 보기", "급뉴스 노트": "하루 한 장 기록", "대선·정책주": "미리 모으기", "자본시장 정책": "정책만으로 안 사요", "두 배 종목": "크게 오른 종목 공부", "작전주 구별": "무너지는 신호", "외인·기관 기법": "큰돈 따라 보기", "경제 상식": "금리·환율과 업종", "내 일정": "비밀번호로 열기", "내 일기": "비밀번호로 열기", "내 용돈": "비밀번호로 열기", "공부": "하루에 하나씩", "매매일지": "샀으면 적기", "9시 정규장": "따라 사지 않기", "다시 뛰는 테마": "사지 않기"},HF={"일정매매": "매매"},B0="M5 5h14v14H5zM8 14l3-3 2 2 3-4";
 const A=(s,r=document)=>[...r.querySelectorAll(s)],E=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...k.filter(x=>x!=null));return e},X=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
 const pg=document.querySelector('.page'),F=pg&&pg.querySelector('.fr-f');if(!pg||pg.id!=='p0'||!F||!document.querySelector('.m2 .pg'))return;
 /* 예전 첫 화면 내용은 모두 접어 둔다 */
 const more=E('details','hm-more',E('summary','','오늘 결론 자세히 보기'));for(const e of [...pg.children])if(!e.matches('.ph,.dar,.dar-n,.dar-f,style,script'))more.append(e);
 const open=t=>{if(t&&more.contains(t))more.open=true};
 more.addEventListener('toggle',()=>{more.firstChild.textContent=more.open?'접기':'오늘 결론 자세히 보기';if(more.open)dispatchEvent(new Event('resize'))});
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a)open(document.getElementById(a.getAttribute('href').slice(1)))},true);
 const hash=()=>{const t=location.hash&&document.getElementById(location.hash.slice(1));if(t&&more.contains(t)&&!more.open){more.open=true;t.scrollIntoView()}};
 /* 결론 한 줄 */
 const L=F.querySelector('.fp-l'),l=L?L.querySelector('.fr3')?'stop':L.querySelector('.fy3')?'wait':'go':'none',w=more.querySelector('.fr-w:has(dl .b)'),q=w&&X(w.querySelector('strong').firstChild&&E('i','',w.querySelector('strong').firstChild.textContent)),pr=w&&X(w.querySelector('.b dd'));
 const V=E('button','hm-v '+l,E('i'),E('span','',E('b','',X(F.querySelector('.fp-v'))),pr&&l!=='stop'?q+' '+pr+'원에만 평소의 '+(/절반/.test(X(F))?'절반만 사요':'돈으로 사요'):X(F.querySelector('.fp-s'))),E('small','',X(F.querySelector('.fr-t span'))));
 V.type='button';V.setAttribute('aria-label',X(V)+', 자세히 보기');V.addEventListener('click',()=>{more.open=true;more.scrollIntoView({block:'start'});scrollBy(0,-(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--frt'))||0)-8)});
 const K=E('div','hm-k');for(const n of ['코스피','코스닥','나스닥','반도체 SOX']){const r=A('.kp',more).find(x=>X(E('i','',x.querySelector('span')?.firstChild?.textContent||''))===n);if(!r)continue;const v=X(r.querySelector('i'));K.append(E('div',/^\+/.test(v)?'u':/^-/.test(v)?'d':'',n.replace(' SOX',''),E('b','',v),E('small','',X(r.querySelector('b')))))}
 /* 메뉴 칸 */
 const G=E('nav','hm-g'),cols={},tile={};G.setAttribute('aria-label','모든 메뉴');
 for(const m of A('.m2')){const nm=X(m.querySelector('.m2l b')),u=E('ul'),b=E('section','hm-b '+[...m.classList].find(c=>/^mc\d/.test(c)),E('h2','',nm),u);b.title=X(m.querySelector('.m2l span'));
  for(const x of A('.pg:not([hidden])',m)){const n=X(x),a=E('a','hm-a'),s=document.createElementNS('http://www.w3.org/2000/svg','svg'),d=document.createElementNS('http://www.w3.org/2000/svg','path');d.setAttribute('d',IC[n]||B0);s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.append(d);
   const lk=x.getAttribute('href');a.href=lk||'#'+x.dataset.p;if(x.target){a.target=x.target;a.rel='noopener'}let r=null;if(!lk)try{r=window.homeRead&&homeRead(n,document.getElementById(x.dataset.p))}catch(e){}
   const t=SH[n]||(r&&r.v&&!/NaN|undefined/.test(r.v)?r.v:'');a.append(s,E('span','',E('b','',n),t?E('small',r&&r.l||'',t):null),E('em'));a.title=n+(r&&r.v?': '+r.v+(r.s?'. '+r.s:''):'');u.append(E('li','',a));if(!lk)(tile[x.dataset.p]=tile[x.dataset.p]||[]).push(a)}
  if(!u.children.length)continue;if(u.children.length===1&&X(u.querySelector('b'))===nm)b.classList.add('hm-1');const k=HF[nm]||nm;if(!cols[k])G.append(cols[k]=E('div','hm-c'));cols[k].append(b)}
 G.style.setProperty('--n',G.children.length);
 /* 지금 볼 순서를 칸 위에 번호로 */
 const fl=more.querySelector('.fl-home'),H=E('p','hm-h');
 const num=()=>{for(const a of A('.hm-a',G)){const e=a.querySelector('em');e.textContent='';e.className='';delete a.dataset.i;delete a.dataset.k}
  const b=document.querySelector('.fl-home');let k=0;for(const a of A('.fl-c a[data-k]',b||E('i'))){const t=(tile[a.hash.slice(1)]||[])[0];if(!t)continue;k++;const e=t.querySelector('em'),ok=a.classList.contains('seen');e.textContent=ok?'✓':+a.dataset.k+1;e.className=ok?'ok':'';e.setAttribute('aria-label','지금 볼 순서 '+(+a.dataset.k+1)+'번'+(ok?', 봤음':''));t.dataset.i=a.dataset.i;t.dataset.k=a.dataset.k}
  const all=b&&b.querySelector('.fl-all'),h=b&&X(b.querySelector('h2')?.firstChild&&E('i','',b.querySelector('h2').firstChild.textContent)),dot=(c,t)=>E('span','hm-x',E('i',c),t);
  const a=all?E('a','','하루 순서 전체 보기'):null;if(a)a.href=all.hash;const o=G.querySelector('.hm-a[href="'+(all?all.hash:'')+'"] small');if(o&&h)o.textContent=h.replace(/^지금 볼 순서: /,'');H.replaceChildren(...[k?E('span','',E('em','','1'),h||'지금 볼 순서'):null,dot('stop','사지 않기'),dot('wait','기다리기'),dot('go','조건 맞음'),a].filter(x=>x))};
 const S=E('div','hm-s',V,K.children.length?K:null),f=E('div','hm-f');pg.append(S,f,G,H,more);pg.classList.add('hm-on');dispatchEvent(new Event('hm-ready'));
 const watch=()=>{num();const b=document.querySelector('.fl-home');if(b)new MutationObserver(num).observe(b,{childList:true})};setTimeout(()=>{if(!document.querySelector('.hm-more .fl-home')){const b=document.querySelector('.fl-home'),n=more.querySelector('.fr-n');if(b&&n)n.after(b)}watch();hash()},0);
 addEventListener('hashchange',hash)}catch(e){console.error('메뉴판',e)}});
