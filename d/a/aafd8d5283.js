
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=(c.closest('table').rows[0].cells[i]?.textContent||'').replace(/[▲▼]/g,'')}}).observe(document,{childList:true,subtree:true});

addEventListener('DOMContentLoaded',()=>{
 const all=(s,r=document)=>[...r.querySelectorAll(s)],pages=all('.page'),gs=all('.m1b[data-g]'),subs=all('.m2'),root=document.documentElement;
 const phone=matchMedia('(max-width:699px)');
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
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
 for(const m of subs)for(const mi of all('.mi',m)){const bs=all('.pg',mi);
  for(const b of bs){const pg=document.getElementById(b.dataset.p);if(!pg)continue;
   pg.classList.add([...m.classList].find(c=>/^mc\d/.test(c)));
   if(bs.length>1){const t=el('nav','tabs');t.setAttribute('aria-label',mi.querySelector('.mh').textContent+' 안의 화면');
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
 for(const b of all('.pg,.mh'))b.addEventListener('click',()=>pick(b.dataset.p));
 for(const b of gs)b.addEventListener('click',()=>{
  const m=document.getElementById(b.dataset.g);
  if(phone.matches)open(b.getAttribute('aria-expanded')==='true'?'':b.dataset.g);
  else if(root.classList.contains('athome')){row(m);m.classList.add('pick')}else pick(m.querySelector('.pg').dataset.p)});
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
 const P=(t,g,n)=>{const d=E('div','fp-p');if(t)d.append(E('p','',t));d.append(g);if(n)d.append(E('p','n',n));return d};
 const svg=(vb,h,al)=>{const d=E('div');d.innerHTML='<svg viewBox="0 0 '+vb+'" role="img" aria-label="'+al+'">'+h+'</svg>';return d.firstChild};
 const lv=v=>{const a=Math.abs(v),c=v>0?'u':'d';return v?c+(a>=10?3:a>=2?2:1):''};
 function tiles(t,xs,o={}){xs=xs.filter(x=>x);if(!xs.length)return null;const g=E('div','fp-t');if(o.m)g.style.setProperty('--m',o.m);
  for(const x of xs){const c=E(x.h?'a':'div',x.c!=null?x.c:lv(x.v||0),E('span','',x.n),x.b!=null?E('b','',x.b):x.v!=null?E('b','',S(x.v)+'%'):null,x.s?E('small','',x.s):null);if(x.h)c.href=x.h;if(x.w)c.style.setProperty('--w',x.w);g.append(c)}return P(t,g,o.n)}
 function bars(t,xs,o={}){xs=xs.filter(x=>x&&!isNaN(x.v));if(!xs.length)return null;const lo=Math.min(0,...xs.map(x=>x.v)),hi=Math.max(o.max||0,...xs.map(x=>x.v)),pad=o.pad||30;
  const L=lo<0?pad:0,R=hi>0?pad:0,sp=(hi-lo)||1,z=L+(-lo/sp)*(100-L-R),g=E('div','fp-r');
  for(const x of xs){const w=Math.max(1,Math.abs(x.v)/sp*(100-L-R)),d=E('div'),i=E('i',x.c||ud(x.v)),b=E('b',o.plain?'':ud(x.v),x.b||S(x.v)+'%');
   if(x.v<0){i.style.right=100-z+'%';b.style.right=100-z+w+'%'}else{i.style.left=z+'%';b.style.left=z+w+'%'}i.style.width=w+'%';d.append(i,b);if(lo<0&&hi>0){const u=E('u');u.style.left='calc('+z+'% - 1px)';d.append(u)}g.append(E('span','',x.n),d)}
  return P(t,g,o.n)}
 function dots(t,xs,o={}){const g=E('div','fp-o'+(xs.length===1?' fp-o1':''));for(const x of xs){const m=E('div','fp-og'),k=Math.round(x.v);for(let i=0;i<100;i++)m.append(E('i',i<k?x.c||'c':''));g.append(E('div','',E('p','',E('b','',W(x.v)+'%'),E('br'),x.n),m))}return P(t,g,o.n)}
 function funnel(t,xs){xs=xs.filter(x=>x&&x.v!=null&&!isNaN(x.v));if(xs.length<2)return null;const g=E('div','fp-f');xs.forEach((x,i)=>{const d=E('div','',E('span','',x.n),E('b','',W(x.v)+(x.k||'개'))),l=i===xs.length-1;d.style.setProperty('--w',100-i*(56/(xs.length-1))+'%');d.style.setProperty('--a',l?'100%':i*12+'%');d.style.setProperty('--c',l?'#fff':'var(--ink)');g.append(d)});return P(t,g)}
 function stack(t,xs,n){xs=xs.filter(x=>x&&x.v>0);if(!xs.length)return null;const mx=Math.max(...xs.map(x=>x.v)),g=E('div','fp-k');for(const x of xs){const d=E('div',x.c,E('b','',W(x.v)),x.n);d.style.setProperty('--w',Math.max(x.v,mx*.22));g.append(d)}return P(t,g,n)}
 function cols(t,xs){xs=xs.filter(x=>x&&x.i);if(!xs.length)return null;return P(t,E('div','fp-c',...xs.map(x=>E('div',x.c,E('b','',x.n),E('span','',x.i)))))}
 function strip(t,xs,n){return xs.length?P(t,E('div','fp-y',...xs.map(x=>E('div',x.c||'',E('b','',x.n),x.t))),n):null}
 function seg(t,xs){return P(t,E('div','fp-g',...xs.map(x=>E('div',x.on?'on':'',E('time','',x.n),E('i'),E('span','',x.t)))))}
 function list(t,xs,n){xs=xs.filter(x=>x);return xs.length?P(t,E('div','fp-a',...xs.map((x,i)=>{const o=typeof x==='string'?{n:x}:x,e=E(o.h?'a':'span','',n?E('i','',i+1):null,o.n);if(o.h)e.href=o.h;return e}))):null}
 function zone(t,xs,n){xs=xs.filter(x=>x&&(x.now||x.w)&&x.lo);if(!xs.length)return null;const g=E('div','fp-z');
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
   +'<text x="14" y="27" font-size="15"'+(up?' style="fill:#fff"':'')+'>사는 때</text><text x="14" y="117" font-size="15">쉬는 때</text><path d="M0 64H360" stroke="currentColor" stroke-width="3" stroke-dasharray="8 6"/>'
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
 const rest=m=>m&&m.k<m.a?'코스피가 기준선 아래라 쉬는 때예요':'';
 /* --- 화면별 1면 --- */
 const report=(pg,o={})=>{const vd=pg.querySelector('.band.vd'),T=today(pg);if(!vd)return null;const b=buy(pg),d=X(vd.querySelector('.when')).replace(' · ',' '),k=T.match(/코스피 [\d,.]+ ?\(([+-][\d.]+)%/),q=T.match(/코스닥 [\d,.]+ ?\(([+-][\d.]+)%/);
  let v,s,l;const mv=k&&q?(N(k[1])>0&&N(q[1])>0?'둘 다 올랐어요':N(k[1])<0&&N(q[1])<0?'둘 다 내렸어요':N(q[1])>0?'코스닥만 올랐어요':'코스피만 올랐어요'):'';
  if(b===null){if(!mv)return null;v=mv;s='코스피 '+k[1]+'%, 코스닥 '+q[1]+'%'}else{v=b?'살 것 있어요':'살 것 없어요';l=b?'go':'stop';s=b?'살 가격과 손절가는 바로 아래에 있어요':o.am?'정한 가격이 올 때까지 기다려요':mv?mv.replace('둘 다','코스피와 코스닥 둘 다'):'정한 가격이 올 때까지 기다려요'}
  return {d,v,s,l,p:[o.idx?idx(o.t,pg,o.idx):null,idx('시장',pg,KR),o.fl?flow('코스피를 누가 샀나',T):null,themeTiles('강했던 테마',themes(T)),zone('가격을 기다리는 종목',zones(T))].slice(0,5)}};
 const FP={
 '홈':pg=>{const c=pg.querySelector('.card.big3');if(!c)return null;const b=buy(c),m=mk(),K=A('.kp',pg).map(x=>[X(x.querySelector('span')?.firstChild&&E('i','',x.querySelector('span').firstChild.textContent)),X(x.querySelector('i')),X(x.querySelector('b'))]),g=n=>{const r=K.find(r=>r[0]===n&&/%$/.test(r[1]));return r&&{n:n.replace('반도체 ','미국 반도체 '),v:N(r[1]),s:r[2]}};
   const Y=A('.mny li',pg).map(li=>({n:X(li.querySelector('strong')),b:X(li.querySelector('.up'))})).filter(x=>x.b).map((x,i)=>({...x,c:['u3','u2','u1'][i]||'u1',w:3-i*.5}));
   const no=b===false||b===null&&m&&m.k<m.a;return {d:X(c.querySelector('.ct small')),v:no?'살 것 없어요':b?'살 것 있어요':null,s:no?rest(m)||'정한 가격이 올 때까지 기다려요':'살 가격은 아래 ‘지금 할 일’에 있어요',l:no?'stop':'go',p:[line(m),tiles('시장',['코스피','코스닥','나스닥','반도체 SOX'].map(g),{m:'44%'}),tiles('돈이 몰린 곳',Y)]}},
 '순서대로 보기':pg=>{const L=A('.flw>li',pg);let i=L.findIndex(x=>x.classList.contains('now'));const q=i<0?0:i,li=L[q];if(!li)return null;const nm=x=>{const s=x.querySelector('strong').cloneNode(true);s.querySelector('.fl-now')?.remove();return X(s)};
   return {d:(i<0?'다음 차례 ':'지금은 ')+X(li.querySelector('time')),v:nm(li),s:X(li.querySelector('.fl-do span')),p:[list('이 순서로 눌러 보세요',A('.fl-s a',li).map(a=>({n:X(a.querySelector('b')),h:a.getAttribute('href')})),1),seg('하루 전체',L.map((x,k)=>({n:X(x.querySelector('time')),t:nm(x),on:k===q})))]}},
 '뉴스 분석':pg=>{const B=A('.nwst button',pg).map(b=>[X(b.firstChild&&E('i','',b.firstChild.textContent)),X(b.querySelector('small'))]);if(!B.length)return null;const c=s=>/커지는|1월|월 .*까지/.test(s)&&/커지는/.test(s)?'g':/이미|늦음|나쁨|잠깐|지났/.test(s)?'r':'y',G=k=>B.filter(b=>c(b[1])===k).map(b=>b[0]).join(', ');
   const f=A('.nwsl button',pg).filter(b=>/먼저 볼/.test(X(b))).map(b=>{const m=X(b.querySelector('.up,.dn')).match(/([+-][\d.]+)%/);return {n:X(b.querySelector('b')),v:m?N(m[1]):0}}),g=G('g');
   return {d:first(txt(pg),/(\d+월 \d+일 (?:아침|저녁|밤)?)/),v:g||'새로 볼 섹터 없음',s:g?'뉴스가 더 커질 수 있는 섹터예요. 사라는 신호는 아니에요':'커지는 뉴스가 없어요',l:'wait',p:[cols('뉴스로 본 섹터',[{n:'먼저 보기',c:'fg3',i:g},{n:'확인하고',c:'fy3',i:G('y')},{n:'늦음',c:'fr3',i:G('r')}]),tiles('먼저 볼 종목',f.slice(0,6))]}},
 '재료 속보판':pg=>{const T=txt(pg),n=first(T,/네 가지가 다 맞는 종목 (\d+)개/);if(n==null)return null;const b=band(pg,/^결론/),t=band(pg,/돈이 몰린 테마/),m=mk(T);
   return {d:first(T,/(\d+월 \d+일 \d+:\d+)/),v:+n?n+'종목 통과':'통과한 종목 없어요',s:m&&m.k<m.a?'실제 돈은 쉬고 모의로만 적어요':'살지는 오후 3시 15분 급등 검색으로 정해요',l:m&&m.k<m.a||!+n?'stop':'wait',p:[tiles('새 재료, 테마, 힘, 손절 자리가 다 맞음',A('.cb-c',b).map(c=>({n:X(c.querySelector('b')),v:N(X(c.querySelector('.up,.dn'))),s:first(X(c.querySelector('.cb-h span')),/([\d,]+원)/)})),{m:'44%'}),
    t&&bars('돈이 몰린 테마 (5% 넘게 오른 종목)',A('.cb-c',t).map(c=>{const m=X(c.querySelector('.cb-h')).match(/(\d+)종목 중 (\d+)종목/);return m&&{n:X(c.querySelector('b')),v:+m[2],b:m[2]+' / '+m[1],c:'u'}}).slice(0,5),{plain:1,pad:36})]}},
 '급등 검색':pg=>{const b=band(pg,/^오늘 결과/),T=txt(b),m=mk(T),no=/맞는 종목은 없/.test(T);if(!b||!no&&!/\d+(개|종목)|맞는 종목:/.test(T))return null;const c=band(pg,/급등한 우상향/);
   const xs=A('li',c).map(li=>{const v=X(li).match(/([+-][\d.]+)%/);return li.querySelector('strong')&&v&&{n:X(li.querySelector('strong')),v:N(v[1])}}).filter(x=>x&&x.n.length<14).slice(0,6);
   return {d:first(T,/(\d+월 \d+일 \d+:\d+)/),v:no?'맞는 종목 없어요':'맞는 종목 있어요',s:rest(m)||'오후 3시 15분에 살지 정해요',l:no||m&&m.k<m.a?'stop':'go',p:[line(m),tiles('오늘 급등한 우상향 종목 (보기만)',xs)]}},
 '장전브리핑':pg=>report(pg,{am:1,t:'밤사이 미국과 환율',idx:[[/^미국 나스닥/,'나스닥'],[/반도체\(SOX\)/,'미국 반도체'],[/^미국 다우/,'다우'],[/^원\/달러/,'원/달러']]}),
 '장중 10시·3시':pg=>report(pg),'장마감':pg=>report(pg,{fl:1}),'밤 9시':pg=>report(pg,{fl:1}),
 '날짜별 노트':pg=>{const D=A('details.dn',pg);if(!D.length)return null;const q=D.map(d=>{const s=X(d.querySelector('summary')),m=s.match(/(\d+)-(\d+)-(\d+) \((.)\)/),n=s.match(/리포트 (\d)\/3/);return m&&{n:+m[2]+'/'+ +m[3],t:m[4]+(n?' '+n[1]+'장':'')}}).filter(x=>x);const T=txt(D[0]),k=T.match(/코스피 [\d,.]+ ?\(([+-][\d.]+)%/);
   const n=X(D[0].querySelector('summary')).match(/-(\d+)-(\d+) /);q[0].c='on';return {d:'가장 새 노트',v:n?+n[1]+'월 '+ +n[2]+'일':q[0].n,s:'아래 노트가 펼쳐져 있어요. 날짜를 누르면 그날 글이 나와요',p:[tiles('이날 많이 산 종목 (외국인+기관)',A('li',D[0]).map(li=>X(li).match(/^([가-힣A-Za-z&]+)\(\d{6}\) 외인 ([+-][\d,]+)억 · 기관 ([+-][\d,]+)억/)).filter(m=>m).slice(0,4).map(m=>({n:m[1],b:'+'+W(N(m[2])+N(m[3]))+'억',c:'u2'})).filter(x=>!/-/.test(x.b)),{m:'44%'}),strip('쌓인 노트 '+q.length+'일',q.slice(0,10))]}},
 '지난 브리핑':pg=>{const R=rows(pg).filter(r=>r[2]);if(!R.length)return null;const by={};for(const r of R){(by[r[0]]=by[r[0]]||[]).push(r[2])}const q=Object.entries(by).map(([d,t])=>{const j=t.join(' '),no=/살 것: [^.]{0,10}없음|쉬는 날|쉬기/.test(j),w=/관찰/.test(j);return {n:d.replace('-','/').replace(/^0|\/0/g,s=>s[0]==='/'?'/':''),t:no?'쉼':w?'관찰':'기록',c:no?'':w?'on':''}});const k=q.filter(x=>x.t==='쉼').length;
   return {d:'최근 '+q.length+'일',v:k+'일 쉬었어요',s:'‘살 것 없음’으로 끝난 날을 셌어요',p:[strip('날마다 내린 결론',q.slice(0,12))]}},
 '일정매매':pg=>{const vd=pg.querySelector('.band.vd'),T=txt(vd||pg),m=mk(T),L=A('.ett button',pg).map(b=>[X(E('i','',b.firstChild.textContent)),X(b.querySelector('small'))]);if(!L.length)return null;const buyL=L.filter(x=>/^살 때/.test(x[1])),sell=L.filter(x=>/까지 팔기/.test(x[1]));
   const dd=s=>{const q=s.match(/(\d+)\/(\d+)/);if(!q)return null;const n=new Date,t=new Date(n.getFullYear(),q[1]-1,+q[2]);if(t<new Date(n.getFullYear(),n.getMonth(),n.getDate()-7))t.setFullYear(t.getFullYear()+1);return Math.round((t-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5)};
   const o=buyL.map(x=>({n:x[0],d:dd(x[1]),t:x[1].replace('살 때 ','')})).filter(x=>x.d!=null).sort((a,b)=>a.d-b.d),h=o[0],on=h&&h.d<=0,off=m&&m.k<m.a;
   return {d:h?'다음에 살 때: '+h.n:'지금은',v:!h?'살 일정 없어요':on?'지금이 살 때예요':h.d+'일 남았어요',s:off?rest(m)+'. 그때까지 기록만 해요':'행사 3~4주 전에 사서 전날까지 팔아요',l:on&&!off?'go':'wait',p:[bars('살 때까지 남은 날',o.map(x=>({n:x.n,v:Math.max(x.d,0),b:x.t,c:'k'})),{plain:1,pad:34}),tiles('이미 샀다면 파는 날 (새로 사지 않기)',sell.map(x=>({n:x[0],b:x[1].replace('까지 팔기','')+'까지',c:'d1'})))]}},
 '8시 넥스트레이드':pg=>{const T=txt(pg),m=T.match(/(\d+)건 중 (\d+)건이 9시 시가보다 낮게/);const u=A('li',band(pg,/8시에 오른 종목$/)).map(li=>{const q=X(li).match(/8시 첫 가격 ([+-][\d.]+)%/);return q&&{n:X(li.querySelector('strong')),v:N(q[1])}}).filter(x=>x);
   return {d:'8시~8시 50분',v:'보기만 해요',s:'8시에 오른 종목은 9시에 더 내리는 때가 많았어요',l:'stop',p:[m?dots('뉴스에 나온 급등 '+m[1]+'번 중 '+m[2]+'번이 내려갔어요',[{n:'9시 시가보다 낮게 끝남',v:Math.round(m[2]/m[1]*100),c:'d'},{n:'나머지',v:100-Math.round(m[2]/m[1]*100),c:'u'}]):null,tiles((day(X(band(pg,/8시에 오른 종목$/)?.querySelector('p')))||'')+' 8시에 오른 종목',u.slice(0,6))]}},
 '9시 정규장':pg=>{const vd=pg.querySelector('.band.vd'),h=new Date,t=h.getHours()*60+h.getMinutes(),L=A('.vl li',vd).map(li=>[X(li.querySelector('strong')).replace(/:$/,''),X(li).slice(X(li.querySelector('strong')).length).trim().split(/\. |\.$/)[0]]).filter(x=>/시/.test(x[0]));if(!L.length)return null;
   return {d:'9시~10시',v:'따라 사지 않아요',s:'미리 정한 가격까지 내려올 때만 사요',l:'stop',p:[seg('시간대별로 할 일',L.map(x=>({n:x[0],t:x[1]}))),tiles('9시에 돈이 몰린 테마',A('.em-c',pg).slice(0,3).map((c,i)=>({n:X(c.querySelector('.em-h b')),b:X(c.querySelector('.em-m strong')),c:['u3','u2','u1'][i]}))),zone('미리 걸어 둘 주문',orders(page('시가베팅')))]}},
 '시가베팅':pg=>{const b=band(pg,/^시가베팅 \(/);if(!b)return null;const T=txt(b),off=/쉬는 날/.test(T),z=orders(pg),r=first(T,/쉬는 날: ([^(→]+)/);return {d:first(X(b.querySelector('h2')),/\((\d+\/\d+ 아침)/),v:off?'쉬는 날이에요':z.length?z.length+'종목 걸어 둬요':'걸 종목 없어요',s:off?(r||'').trim()+'. 하려면 평소 절반 이하만':'10시까지 안 사지면 취소해요',l:off||!z.length?'stop':'go',p:[zone('아침에 걸어 둘 가격',z,'어제 종가에서 4% 내린 가격에만 사요. 파란 선은 손절, 빨간 선은 익절이에요.'),seg('이렇게 해요',[{n:'9시 전',t:'살 가격으로 예약'},{n:'10시',t:'안 사졌으면 취소'},{n:'15시',t:'그대로면 정리'}])]}},
 '장중 눌림목':pg=>{const b=band(pg,/^장중 눌림목 \(/);if(!b)return null;const T=txt(b),g=k=>+first(T,new RegExp(k+' (\\d+)개')),n=g('모두 맞는 종목');if(isNaN(n))return null;const t=X(b.querySelector('.when'));
   return {d:t.replace(' 자료','')+' '+(first(X(b.querySelector('h2')),/(\d+:\d+)/)||''),v:n?n+'종목 맞아요':'맞는 종목 없어요',s:'오르다 잠깐 쉬고 다시 오를 때만 사요',l:n?'go':'wait',p:[dip(),stack('지금 상태',[{n:'모두 맞음',v:n,c:'fg3'},{n:'재료가 테마뿐',v:g('테마뿐'),c:'fy3'},{n:'모양만 맞음',v:g('모양만 맞음'),c:'fb3'},{n:'눌리는 중',v:g('눌리는 중'),c:'fx3'}])]}},
 '종가베팅':pg=>{const v=X(pg.querySelector('.cb-v')),T=txt(pg),h=themes(T.replace(/강한 테마\(\+10% 종목 수\): ([^\n]*)/,(a,b)=>'강한 테마(+10% 종목 수): '+b)),n=first(T,/조건 통과 ?(\d+)종목/),off=/쉬기|쉬는/.test(v);if(!h.length)return null;
   return {d:first(v+T,/(\d+월 \d+일 \(.\))/)+' 종가',v:h[0].n,s:'돈이 가장 많이 몰린 테마예요'+(off?'. 오늘은 쉬는 날이에요':/소액/.test(v)?'. 소액만 후보예요':''),l:/소액|후보/.test(v)&&!off?'go':'wait',p:[themeTiles('10% 넘게 오른 종목이 많은 테마',h),seg('이렇게 해요',[{n:'15시',t:'종목 고르기'},{n:'15시 20분',t:'종가 근처에 사기'},{n:'다음 날 아침',t:'시가나 오전에 팔기'}])]}},
 '급등주':pg=>{const T=X(pg.querySelector('.srg')),h=X(pg.querySelector('.srgh'));if(!h)return null;const no=/없음/.test(h),a=rows(pg.querySelector('.band'),0);return {d:first(X(pg.querySelector('.srgw')),/(\d+월 \d+일\(.\))/),v:no?'살 종목 없어요':cut(h,16),s:/쉬는 날/.test(T)?'쉬는 날이에요':'오늘 사서 내일 파는 모의 매매예요',l:no?'stop':'wait',p:[bars('모의 계좌 성적 (가짜 돈 100만 원씩)',a.map(r=>{const m=(r[1]||'').match(/([+-][\d.]+)%/);return m&&{n:r[0],v:N(m[1])}}).slice(0,3))]}},
 '상한가 연구':pg=>{const T=txt(pg),m=T.match(/다음 날 (\d+)%가 상한가/),q=T.match(/평소는 ([\d.]+)%/),r=rows(band(pg,/^공식대로 사면/)).map(r=>({n:r[0],v:N(r[2])}));if(!m||!r.length)return null;
   return {d:'2026년 시험 결과',v:'맞혀도 손해였어요',s:'다음 날 시가에 이미 값이 올라 있어서예요',l:'stop',p:[dots('다음 날 상한가로 끝난 비율',[{n:'점수 높은 3종목',v:+m[1],c:'u'},q&&{n:'평소',v:+q[1],c:'u'}].filter(x=>x)),bars('그렇게 샀을 때 평균',r.slice(0,4))]}},
 '살 종목 고르기':pg=>{const c=pg.querySelector('.pk1'),T=txt(pg),m=mk(T);if(!c)return null;const t=X(c),n=first(X(c.querySelector('h3')),/· (.+)/),p=t.match(/살 가격 ([\d,]+)~([\d,]+)/),w=N(first(t,/종가 ([\d,]+)원/));if(!n||!p)return null;const lo=N(p[1]),hi=N(p[2]),st=N(first(t,/손절 산 값 -(\d+)%/)||7),tg=N(first(t,/산 값 \+(\d+)%/)||10),F=X(band(pg,/^힘 있는 종목 찾기/)).match(/(\d[\d,]*)종목을 봤어요\. 힘 있는 후보는 (\d+)개/),ok=A('.rsp',band(pg,/^재료까지 확인/)).length;
   return {d:first(t,/(\d+월 \d+일) 종가/)+' 종가',v:n,s:w>hi?'1순위예요. 살 가격까지 내려오면 사요':'1순위예요. 지금 살 가격 안이에요',l:w>hi||w<lo?'wait':'go',p:[zone('1순위 가격',[{n,now:w,lo,hi,stop:Math.round(lo*(1-st/100)/100)*100,tgt:Math.round(hi*(1+tg/100)/100)*100}],m&&m.k<m.a?'코스피가 기준선 아래라 평소 돈의 절반만 넣어요.':''),F&&funnel('이렇게 걸렀어요',[{n:'본 종목',v:N(F[1])},{n:'힘 있는 후보',v:+F[2]},{n:'재료까지 확인',v:ok}])]}},
 '추천':pg=>{const b=pg.querySelector('.band'),T=txt(b),no=/추천은 없|없어요|없음/.test(T),m=mk(T);return {d:X(b.querySelector('.when')).replace(' · ',' '),v:no?'새 추천 없어요':'추천 있어요',s:no?rest(m)||'조건에 맞는 종목이 없어요':cut(X(b.querySelector('li')),50),l:no?'stop':'go',p:[line(m)]}},
 '내일 후보·반전':pg=>{const T=txt(pg),a=first(T,/([\d,]+)종목을 봤어요/),b=first(T,/같이 산 종목은 (\d+)개/),c=first(T,/내일 후보 (\d+)개/),x=first(T,/피할 종목 (\d+)개/);if(!c)return null;
   return {d:day(T)+' 종가',v:c+'종목',s:'추천이 아니라 재료를 확인할 순서예요',l:'wait',p:[funnel('이렇게 걸렀어요',[{n:'본 종목',v:N(a)},{n:'외국인·기관이 같이 삼',v:+b},{n:'차트까지 맞음',v:+c}]),tiles('먼저 확인할 종목',A('.rvr',band(pg,/^내일 후보$/)).slice(0,6).map(r=>({n:X(r.querySelector('strong')),v:N(first(X(r),/([+-][\d.]+)%/))}))),x&&P(null,E('div','fp-c',E('div','fr3',E('b','','피하기'),E('span','',x+'종목은 상승이 꺾이는 모양이에요'))))]}},
 '급등전조':pg=>{const d=pg.querySelector('.gd0'),n=first(X(d&&d.querySelector('summary')),/후보 (\d+)개/);if(n==null)return null;const m=txt(pg).match(/재료 갈래 (\d+)개, 일반 갈래 (\d+)개, 바닥 갈래 (\d+)개/),g=X(d.querySelector('.gm')),r=first(g,/종목 (\d+)%/);
   return {d:X(d.querySelector('summary b')),v:+n?n+'종목 나왔어요':'나온 종목 없어요',s:'재료와 차트가 둘 다 맞을 때만 사요',l:'wait',p:[tiles('오늘 나온 종목',A('.gk',d).filter(k=>/갈래 [1-9]/.test(X(k.querySelector('.gh')))).flatMap(k=>A('.gn',k)).slice(0,6).map(x=>({n:X(x.querySelector('b')),v:N(first(X(x),/([+-][\d.]+)%/)),s:X(x.querySelector('em'))}))),m&&tiles('어떤 모양인가',[['재료가 있음',m[1]],['처음 고점을 넘음',m[2]],['바닥에서 오름',m[3]]].map(x=>({n:x[0],b:x[1]+'개',c:+x[1]?'c3':''}))),r&&dots('20일 평균선 위에 있는 종목',[{n:+r>50?'절반이 넘어 나은 날':'절반이 안 돼 나쁜 날',v:+r,c:+r>50?'k':'d'}])]}},
 '다음 재료·종목':pg=>{const C=A('.rsp',band(pg,/^먼저 볼 종목/)).map(c=>{const h=X(c.querySelector('h3')).match(/^(.+?) ([\d,]+)원/),t=X(c),p=t.match(/살 자리 ([\d,]+)~([\d,]+)/),s=first(t,/손절 ([\d,]+)/),g=first(t,/1차 목표 ([\d,]+)/);return h&&p&&{n:h[1],now:N(h[2]),lo:N(p[1]),hi:N(p[2]),stop:N(s),tgt:g?N(g):0}}).filter(x=>x);if(!C.length)return null;const T=txt(pg);
   return {d:day(T)+' 종가',v:C[0].n,s:'먼저 볼 종목이에요. 눌릴 때만 봐요',l:'wait',p:[zone('살 가격까지 거리',C,'그날 정한 가격이에요. 파란 선은 손절, 빨간 선은 1차 목표예요.')]}},
 '자사주 공시':pg=>{const T=txt(pg),n=first(T,/공시 (\d+)건\)/),r=rows(band(pg,/^언제 사야/)).map(r=>({n:r[0],v:N(r[1])}));if(!r.length)return null;const d=first(T,/(\d+월 \d+일) 10시 글/);return {d:(d?d+' 오전 10시':''),v:n==='0'?'새 공시 없어요':n?'새 공시 '+n+'건':'공시 다음 날 사요',s:'회사가 자기 주식을 산다고 알린 다음 날 사야 남았어요',l:n==='0'?'stop':'wait',p:[bars('공시 뒤 언제 샀나 (평균 수익)',r),seg('사고파는 법',[{n:'다음 날',t:'사기'},{n:'+10%',t:'익절'},{n:'-7%',t:'손절'},{n:'10일째',t:'그대로면 정리'}])]}},
 '두 배 종목':pg=>{const T=txt(pg),a=first(T,/2건 이상이면 (\d+)%/),m=T.match(/비율은 (\d+)%, 아무 종목이나 사면 (\d+)%/);if(!m)return null;const off=/추천에서 뺐/.test(T);return {d:'6개월 안에 두 배',v:off?'추천에서 뺐어요':'조건을 봐요',s:off?'느리게 움직이는 종목이라서예요':'크게 간 소수 종목으로 버는 방식이에요',l:off?'stop':'wait',p:[dots('두 배 간 종목의 비율',[{n:'아무 종목',v:+m[2],c:'u'},{n:'조건에 맞는 종목',v:+m[1],c:'u'},a&&{n:'새 계약 2건 이상',v:+a,c:'u'}].filter(x=>x))]}},
 '강한 테마':pg=>{const b=pg.querySelector('.band'),w=X(b.querySelector('.when')),c=page('장마감'),cw=c&&X(c.querySelector('.band.vd .when')),L=A('li',b).map(li=>{const m=X(li).match(/^([^:]+): 덜 오른 종목 (.+?)\.?$/);return m&&[m[1],m[2]]}).filter(x=>x);const h=cw===w?themes(txt(c)):[];if(!L.length&&!h.length)return null;
   return {d:w.replace(' · ',' '),v:h.length?h[0].n:L[0][0],s:'오늘 가장 강했던 테마예요',l:'wait',p:[themeTiles('10% 넘게 오른 종목 수',h),cols('덜 오른 종목 (보기만)',L.slice(0,4).map(x=>({n:x[0],c:'fx3',i:x[1]})))]}},
 '순환매':pg=>{const b=band(pg,/^순환매 지도/),R=rows(b);if(!R.length)return null;const T=txt(b),g=re=>R.filter(r=>re.test(r[0])),n=xs=>xs.slice(0,5).map(r=>r[1].replace(/\(.*?\)/g,'')).join(', ')+(xs.length>5?' 외 '+(xs.length-5):''),a=g(/재점화 1일/),m=T.match(/평균 ([\d.]+)일 가고, 다시 붙기까지 평균 ([\d.]+)일/),top=a[0]||R[0];
   return {d:X(b.querySelector('.when')).replace(' 자료',''),v:top[1].replace(/\(.*?\)/g,''),s:'돈이 다시 들어온 테마예요',l:'wait',p:[cols('테마가 지금 어디쯤인가',[{n:'다시 불붙음',c:'fg3',i:n(a)},{n:'새로 뜸',c:'fy3',i:n(g(/새 ?테마|신규/))},{n:'2일째',c:'fy3',i:n(R.filter(r=>/2일/.test(r[0])))},{n:'3일 넘음',c:'fr3',i:n(R.filter(r=>/[3-9]일/.test(r[0])))},{n:'쉬는 중',c:'fx3',i:n(g(/쉬|쉼|휴식/))}]),m&&bars('한 번 불붙으면',[{n:'이어지는 날',v:+m[1],b:m[1]+'일',c:'u'},{n:'쉬는 날',v:+m[2],b:m[2]+'일',c:'fx3'}],{plain:1})]}},
 '세력주 TOP10':pg=>{const b=band(pg,/^세력주 TOP/),R=rows(b);if(!R.length)return null;const T=txt(b),m=T.match(/\+10% 닿음 (\d+)% \/ -10% 닿음 (\d+)%/),nm=s=>s.replace(/\(\d+\)/,'');return {d:X(b.querySelector('.when')).replace(' 자료','')+' 흔적 1위',v:nm(R[0][1]),s:'큰손이 움직인 흔적이 가장 많아요. 따라 사지는 않아요',l:'wait',p:[bars('고점에서 얼마나 내려왔나',R.slice(0,5).map(r=>({n:nm(r[1]),v:N(r[4])}))),m&&dots('10일 안에 이만큼 움직인 비율',[{n:'10% 오름',v:+m[1],c:'u'},{n:'10% 내림',v:+m[2],c:'d'}])]}},
 '세력 추정':pg=>{const b=band(pg,/^세력 추정 종목/),q=A('.sfc-t button',b).map(x=>[X(E('i','',x.firstChild.textContent)),N(X(x.querySelector('b')))]);if(q.length<3)return null;const g=n=>(q.find(x=>x[0]===n)||[])[1];return {d:day(txt(b))+' 종가',v:'지켜보기만',s:'흔적이 많다고 더 오르지는 않았어요',l:'wait',p:[stack('큰손 흔적 '+g('전체')+'종목은 어디 있나',[{n:'평단 위',v:g('평단 위'),c:'fg3'},{n:'평단 근처',v:g('평단 근처'),c:'fb3'},{n:'평단 아래',v:g('평단 아래'),c:'fy3'},{n:'이탈 의심',v:g('이탈 의심'),c:'fr3'}],'평단은 큰손이 산 것으로 짐작한 평균 가격이에요.'),rsb('흔적이 많을수록 (평균 수익)',band(pg,/^흔적과 성적/))]}},
 '매물대·손바뀜':pg=>{const T=txt(pg),a=first(T,/가볍게 뚫은 종목 (\d+)개/),b=first(T,/흔적이 있는 종목 (\d+)개/),m=T.match(/적은 쪽은 20일 평균 ([+-][\d.]+)%.*?넘은 쪽은 ([+-][\d.]+)%/);if(!a)return null;const k=mk(T);return {d:day(T)+' 종가',v:'가벼운 종목 '+a+'개',s:k&&k.k<k.a?'위에서 팔 사람이 적은 종목이에요. 지금은 모의로만 봐요':'위에서 팔 사람이 적은 종목이에요',l:k&&k.k<k.a?'stop':'wait',p:[m&&bars('위에 쌓인 매물이 (20일 평균)',[{n:'적으면',v:N(m[1])},{n:'많으면',v:N(m[2])}]),tiles('먼저 볼 종목',A('.svp-l button',pg).slice(0,6).map(x=>({n:X(x.querySelector('b')),v:N(X(x.querySelector('.up,.dn')))})))]}},
 '과열·세력 이탈':pg=>{const b=band(pg,/^종목별 판정/),m=txt(b).match(/접근금지 (\d+)종목, 이탈 의심 (\d+)종목, 과열 (\d+)종목/);if(!m)return null;return {d:day(txt(b))+' 종가',v:'사지 말 '+(+m[1]+ +m[2]+ +m[3])+'종목',s:'사기 전에 이름이 있는지 확인하세요',l:'stop',p:[stack(null,[{n:'접근금지',v:+m[1],c:'fr3'},{n:'이탈 의심',v:+m[2],c:'fo3'},{n:'과열',v:+m[3],c:'fy3'}]),list('접근금지 종목',A('.sfc-l button',b).filter(x=>/접근금지/.test(X(x))).slice(0,6).map(x=>X(x.querySelector('b')))),rsb('그래도 샀다면 (60일 평균)',band(pg,/^4년 성적/),4)]}},
 '작전주 구별':pg=>{const T=txt(pg),m=T.match(/0개면 .*?(\d+)%, 3개 이상이면 (\d+)%/);if(!m)return null;return {d:'2배 넘게 오른 종목을 갖고 있다면',v:'신호 2개면 나와요',s:'사는 방법은 못 찾았고, 나오는 기준은 있어요',l:'stop',p:[P(null,svg('360 150','<path d="M6 128C60 128 84 126 108 118S170 40 214 26C236 18 246 40 258 66S300 118 354 126" fill="none" stroke="#c22626" stroke-width="6" stroke-linecap="round"/><circle cx="120" cy="113" r="9" fill="#b98a00"/><text x="98" y="92" font-size="15" text-anchor="middle">급등 시작</text><circle cx="238" cy="26" r="11" fill="#1f5fd1"/><text x="358" y="24" font-size="15" font-weight="700" text-anchor="end">여기서 나와요</text><text x="326" y="108" font-size="15" text-anchor="middle">반토막</text>','크게 오른 뒤 무너지는 모양')),dots('석 달 안에 30% 넘게 빠진 비율',[{n:'신호 0개',v:+m[1],c:'d'},{n:'신호 3개 이상',v:+m[2],c:'d'}])]}},
 '외인·기관 기법':pg=>{const g=rsb('급등한 날 누가 샀나 (60일 뒤 평균)',band(pg,/^실제로 계산/)),st=A('ol li',band(pg,/^정보를 이용해/)).map(li=>X(li.querySelector('strong')).replace(/:$/,''));if(!g)return null;return {d:'크게 오른 날 확인할 것',v:'개인만 샀으면 피해요',s:'큰손은 개인이 몰릴 때 팔아요',l:'stop',p:[g,list('넘기는 순서',st,1)]}},
 '방송·카페 추천':pg=>{const T=txt(pg),m=T.match(/100건 중 (\d+)건이고, .*?(\d+)건이었/),q=T.match(/(\d+)종목 가운데 (\d+)종목은 큰손/);if(!m)return null;return {d:'추천 다음 날 따라 샀다면',v:+m[1]<+m[2]?'더 낫지 않았어요':'조금 나았어요',s:'5거래일 뒤에 이익이 난 비율이에요',l:'stop',p:[dots(null,[{n:'방송 추천 종목',v:+m[1],c:'u'},{n:'아무 종목',v:+m[2],c:'u'}]),cols(null,[{n:'거르기',c:'fr3',i:'거래가 이미 4배 넘게 터진 종목'},{n:'거르기',c:'fr3',i:'한 달에 30% 넘게 오른 종목'},{n:'거르기',c:'fr3',i:'다음 날 5% 넘게 뜬 종목'}].filter((x,i)=>[/4배 넘게/,/30% 넘게 오른/,/5% 넘게 뜨면/][i].test(T))),]}},
 '차트로 고르기':pg=>{const vd=pg.querySelector('.band.vd'),T=txt(vd||pg),m=mk(T),g=re=>{const li=A('.vl li',vd).find(l=>re.test(X(l)));return li?X(li).replace(/^[^:]+: ?/,''):''},a=g(/^세 차트가 모두/),o=m&&m.k<m.a;if(!a)return null;return {d:day(T)+' 종가',v:o?'기다려요':/없음/.test(a)?'맞는 종목 없어요':'살펴볼 때예요',s:rest(m)||'주봉, 일봉, 15분봉을 같이 봐요',l:o?'wait':'go',p:[cols('주봉, 일봉, 15분봉이',[{n:'모두 맞음',c:'fg3',i:a},{n:'15분봉 기다림',c:'fy3',i:g(/^15분봉만/)},{n:'일봉 기다림',c:'fx3',i:g(/^일봉 자리/)}]),line(m)]}},
 '이동평균선':pg=>{const g=rsb('네 선이 벌어진 폭과 60일 뒤 수익',band(pg,/^네 선이 벌어진/));if(!g)return null;return {d:'평균선 네 개(5·20·60·120일)',v:'모이면 좋아요',s:'벌어질수록 수익이 나빴어요',p:[P(null,svg('360 104','<g fill="none" stroke-width="4" stroke-linecap="round"><path d="M10 30C60 40 100 48 158 46" stroke="#c22626"/><path d="M10 48C60 50 100 52 158 50" stroke="#b98a00"/><path d="M10 66C60 60 100 56 158 54" stroke="#1b7340"/><path d="M10 84C60 72 100 62 158 58" stroke="#1f5fd1"/><path d="M202 52C250 46 300 28 350 10" stroke="#c22626"/><path d="M202 54C250 52 300 44 350 34" stroke="#b98a00"/><path d="M202 56C250 58 300 60 350 60" stroke="#1b7340"/><path d="M202 58C250 64 300 76 350 82" stroke="#1f5fd1"/></g><text x="84" y="102" font-size="16" font-weight="700" text-anchor="middle">모임: 좋음</text><text x="276" y="102" font-size="16" font-weight="700" text-anchor="middle">벌어짐: 나쁨</text>','평균선이 모인 모양과 벌어진 모양')),g]}},
 '주봉·월봉':pg=>{const L=A('li',band(pg,/^피할 모양/)).map(li=>X(li.querySelector('strong')));if(L.length<4)return null;const c=(x,y,h,w=14)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="#d62c2c"/>',base='<path d="M4 76H126" stroke="currentColor" opacity=".25"/>',
   D=[base+c(12,58,12)+c(34,60,10)+c(56,56,12)+c(82,10,56,22),base+'<path d="M6 70C50 66 90 60 126 52" fill="none" stroke="#1b7340" stroke-width="4"/>'+c(14,52,14)+c(38,40,16)+c(62,26,18)+c(90,8,22),base+'<path d="M6 72C50 70 90 66 126 62" fill="none" stroke="#1b7340" stroke-width="4"/>'+c(12,56,12)+c(36,42,18)+c(60,24,24)+c(88,6,26),'<path d="M8 10C30 14 40 62 70 68" fill="none" stroke="#1f5fd1" stroke-width="4"/>'+base+c(86,38,34,20)];
   return {d:'긴 차트로 거르기',v:'이 모양이면 빼요',s:'살 종목을 찾기보다 피할 종목을 거르는 차트예요',l:'stop',p:[P(null,E('div','fp-m',...L.slice(0,4).map((n,i)=>E('div','',svg('130 80',D[i],n),n)))),rsb('아무 종목과 비교 (60일, %p)',band(pg,/^모양별 과거/))]}},
 '월봉~3분봉 탄력':pg=>{const T=txt(pg),a=first(T,/([\d,]+)종목을 봤어요/),b=first(T,/넘은 종목은 (\d+)개/),z=first(T,/모두 맞는 종목: ?(\S+)/),n=/없음/.test(z||'')?0:A('x').length||NaN,m=mk(T);if(!a||!z)return null;const w=X(A('li',pg).find(l=>/^기다릴 종목/.test(X(l))));
   const re=/([가-힣A-Za-z&]+)\(([\d,]+)원을 넘을 때/g,q=[];let k;while(k=re.exec(w))q.push({n:k[1],b:k[2]+'원',c:'g3',s:'넘으면 보기'});return {d:day(T)+' 종가',v:n===0?'맞는 종목 없어요':'맞는 종목 있어요',s:n===0?rest(m):'모든 차트가 오르는 모양이에요',l:n===0?'stop':'go',p:[funnel('이렇게 걸렀어요',[{n:'본 종목',v:N(a)},{n:'저항선 넘음',v:+b},n===0?{n:'모두 맞음',v:0}:null]),tiles('이 가격을 넘으면 볼 종목',q,{m:'44%'})]}},
 '밴드·20일선 돌파':pg=>{const g=rsb('돌파 다음 날 샀다면 (평균)',band(pg,/^4년 성적/),6);if(!g)return null;const t=band(pg,/^정배열 전환/);return {d:'돌파 다음 날 사면',v:'따라 사면 손해',s:'거래가 5배 넘게 터진 돌파가 가장 나빴어요',l:'stop',p:[g,cols('그나마 나은 돌파',[{n:'거래',c:'fg3',i:'평소의 1~3배'},{n:'상승',c:'fg3',i:'그날 7% 미만'},{n:'수급',c:'fg3',i:'외국인·기관 둘 다 삼'}].filter(()=>/거래대금 1~3배, 그날 7% 미만/.test(txt(pg))))]}},
 '거래량 배수':pg=>{const R=rows(band(pg,/^배수별 다음날/));if(!R.length)return null;return {d:'거래량이 터진 다음 날',v:'더 오르지 않아요',s:'많이 터질수록 오른 비율이 낮아졌어요',l:'stop',p:[bars('다음 날 오른 비율',R.map(r=>({n:r[0],v:N(r[1]),b:r[1],c:'u'})),{plain:1}),bars('다음 날 5% 넘게 빠진 비율',R.filter((r,i)=>i===0||i===R.length-1).map(r=>({n:r[0],v:N(r[3]),b:r[3],c:'d'})),{plain:1})]}},
 '스타일 검색':pg=>{const H=A('h3',pg).map(h=>{const m=X(h).match(/^(\S+) \((\d+)\)/);return m&&{n:m[1],v:+m[2]}}).filter(x=>x),b=pg.querySelector('.band'),hot=H.length&&rows(b,0);if(!H.length)return null;const q=pg.querySelector('h3.hot')?hot.filter(r=>+r[2]>1):[];return {d:first(X(b.querySelector('h2')),/(\d+-\d+-\d+)/).replace(/\d+-0?(\d+)-0?(\d+)/,'$1월 $2일')+' 종가',v:q.length?q.length+'종목 겹쳤어요':'겹친 종목 없어요',s:'여러 투자자 방식에 함께 걸린 종목이에요',l:'wait',p:[tiles('두 가지 이상에 걸린 종목',q.slice(0,6).map(r=>({n:r[0].replace(/^🔥 ?/,''),b:r[2]+'가지',c:'c3'})),{m:'44%'}),bars('방식마다 찾은 종목 수',H.map(x=>({...x,b:x.v+'개',c:'c'})),{plain:1})]}},
 '성적표':pg=>{const b=pg.querySelector('.band'),T=txt(b),m=T.match(/누적 (\d+)건, 적중률 (\d+)%, 평균 시가매수 종가 ([+-][\d.]+)%/);if(!m)return null;const R=A('table',b).map(t=>A('tbody tr',t).map(r=>[...r.cells].map(X))).find(r=>r[0]&&/^[ABC]$/.test(r[0][0]))||[];return {d:first(X(b.querySelector('h2')),/(\d+-\d+-\d+)/).replace(/\d+-0?(\d+)-0?(\d+)/,'$1월 $2일')+'까지 '+m[1]+'건',v:m[2]+'% 맞았어요',s:'시가에 사서 종가에 팔면 평균 '+m[3]+'%였어요',p:[dots('맞은 비율',[{n:'모든 후보',v:+m[2],c:'u'}]),bars('등급별로 맞은 비율',R.map(r=>({n:r[0]+'등급 '+r[1]+'건',v:N(r[2]),b:Math.round(N(r[2]))+'%',c:'u'})),{plain:1})]}},
 '매매일지':pg=>{const s=A('.stat',pg).map(x=>({n:X(x.querySelector('span')),b:X(x.querySelector('b')),c:''}));if(!s.length)return null;return {d:'내 매매',v:'샀으면 바로 적어요',s:'바로 아래 칸에 적으면 성적이 저절로 나와요',p:[list('이 순서로 적어요',['날짜와 종목','산 가격','손절과 목표'],1),tiles('지금까지',s.slice(0,4),{m:'44%'})]}},
 '공부':pg=>{const c=pg.querySelector('.card.lead');if(!c)return null;const m=X(c.querySelector('.jb')).match(/전체 (\d+)개 중 (\d+)번째/);return {d:'오늘의 공부',v:X(c.querySelector('h4')),s:cut(X(c.querySelector('li')),60),p:[m&&bars(null,[{n:'여기까지 왔어요',v:Math.round(m[2]/m[1]*100),b:m[2]+' / '+m[1],c:'c'}],{plain:1,pad:30,max:100})]}},
 '경제 상식':pg=>{const R=rows(pg.querySelector('.band')).filter(r=>/[↑↓]/.test(r[0]+r[1]));if(R.length<3)return null;const g=E('div','fp-e');for(const r of R.slice(0,4)){const s=E('span');for(const q of r[1].split(/([↑↓])/)){if(q==='↑')s.append(E('b0','u','▲'));else if(q==='↓')s.append(E('b0','d','▼'));else s.append(q)}g.append(E('div','',E('b','',cut(r[0].replace('↑','▲').replace('↓','▼'),26)),s))}return {d:'밤사이 바뀐 것을 볼 때',v:'원인과 결과',s:'왼쪽이 움직이면 오른쪽 업종이 움직여요',p:[P(null,g,'▲ 오르거나 늘어요. ▼ 내리거나 줄어요.')]}},
 '자료 모음':pg=>{const B=A('.band',pg).map(b=>({n:X(b.querySelector('h2')),b:A('li',b).length+'개',c:'c3',h:'#'+b.id}));return B.length?{d:'전에 만든 분석',v:'찾는 자료를 골라요',p:[tiles(null,B)]}:null}
 };
 const orders=pg=>{const b=pg&&band(pg,/^시가베팅 \(/);return rows(b).map(r=>r.length>5&&{n:r[0],now:N(r[2]),lo:N(r[3]),hi:N(r[3]),tgt:N(r[4]),stop:N(r[5])}).filter(x=>x&&x.lo)};
 const rsb=(t,b,n)=>b?bars(t,A('.rsb',b).map(r=>({n:X(r.querySelector('span')),v:N(X(r.querySelector('b')))})).filter(x=>!/^비교/.test(x.n)).slice(0,n||7)):null;
 const dip=()=>P(null,svg('360 120','<path d="M8 104L66 84 92 92 152 20 178 48 200 40 222 58" fill="none" stroke="#d62c2c" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M222 58L346 12" fill="none" stroke="#d62c2c" stroke-width="5" stroke-dasharray="3 11" stroke-linecap="round"/><circle cx="222" cy="58" r="12" fill="#2f9a5b"/><text x="222" y="94" font-size="18" font-weight="700" text-anchor="middle">여기서 사기</text><text x="152" y="13" font-size="14" text-anchor="middle">첫 급등</text>','급등한 뒤 잠깐 내려왔을 때 사는 모양'));
 function build(pg){
  if(!pg||pg.dataset.fp)return;pg.dataset.fp='1';const h0=pg.id==='p0',ph=pg.querySelector('.ph'),f=FP[h0?'홈':X(pg.querySelector('.pt'))];if(!f)return;
  let r=null;try{r=f(pg)}catch(e){console.warn('1면',pg.id,e)}
  if(!r||!r.v||/NaN|undefined/.test(r.v+(r.s||'')+(r.d||'')))return;
  const al=(r.p||[]).filter(x=>x),gz=al.filter(x=>x.classList.contains('fp-pz')),g=al.filter(x=>!gz.includes(x)),len=[...r.v].length,H=E('div','fp-h',r.d?E('p','fp-d',r.d):null,E('div','fp-w',E('p','fp-v'+(len>14?' s':len>8?' m':''),r.v),r.s?E('p','fp-s',r.s):null));
  if(r.l){const L=E('div','fp-l');L.setAttribute('role','img');L.setAttribute('aria-label',{stop:'빨간불, 사지 않기',wait:'노란불, 기다리기',go:'초록불, 살펴볼 때'}[r.l]);L.append(E('i',r.l==='stop'?'fr3':''),E('i',r.l==='wait'?'fy3':''),E('i',r.l==='go'?'fg3':''));H.append(L)}
  const F=E('section','fp',H);F.setAttribute('aria-label','한눈에 보기');if(g.length)F.append(E('div','fp-b',...g));else F.style.gridTemplateColumns='minmax(0,1fr)';if(gz.length)F.append(E('div','fp-b fp-bz',...gz));
  pg.classList.add('fpon');
  if(h0){(pg.querySelector('.fl-home')||pg.firstElementChild).before(F);return}
  ph.after(F);const x=E('div','fp-x');for(const q of ['.pw','.asof','.jump']){const e=ph.querySelector(q);if(e&&q!=='.pw')x.append(e)}if(x.children.length)F.after(x);
  const s=pg.querySelector('.iarc select');if(s){const k=()=>setTimeout(()=>{F.hidden=s.selectedIndex>0},0);pg.querySelector('.iarc').addEventListener('click',k);s.addEventListener('change',k)}
 }
 window.homeFront=build;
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
 const ma=(D,n)=>{let s=0;return D.map((b,i)=>{s+=b[5];if(i>=n)s-=D[i-n][5];return i>=n-1?s/n:null})};
 function draw(H,D,x,Z){const W=Math.floor(H.clientWidth);if(W<200)return;const G=(W<400?80:88)+(x.now>8e4?9:0),h=W>520?300:264,pw=W-G,top=10,bot=h-24,m=Math.max(40,Math.min(70,Math.floor(pw/5.2))),A=D.slice(-m),off=D.length-A.length,k=A.length,st=pw/(k+1),bw=Math.max(2,Math.min(st*.68,8));
  const near=v=>v&&Math.abs(v/x.now-1)<.25,V=[...A.slice(-40).flatMap(b=>[Math.min(b[3],x.now*1.16),Math.max(b[4],x.now*.86)]),x.now,x.lo,x.hi,...[x.stop,x.tgt,Z.r&&Z.r.p,Z.s&&Z.s.p].filter(near)];let hi=Math.max(...V),lo=Math.min(...V);const pd=(hi-lo)*.05||1;hi+=pd;lo-=pd;
  const y=p=>top+(hi-p)/(hi-lo)*(bot-top),X=i=>(i+.6)*st,f=v=>v.toFixed(1);let s='',id='zc'+(++nc);
  s+='<clipPath id="'+id+'"><rect x="0" y="'+top+'" width="'+f(pw)+'" height="'+(bot-top)+'"/></clipPath><g clip-path="url(#'+id+')">';
  const mq=Math.max(...Z.q);Z.q.forEach((v,i)=>{const a=Z.lo+Z.st*i,b=a+Z.st,ya=Math.max(top,y(b)),yb=Math.min(bot,y(a));if(yb-ya<1)return;const w=v/mq*pw*.46;s+='<rect x="0" y="'+f(ya+.6)+'" width="'+f(w)+'" height="'+f(Math.max(1,yb-ya-1.2))+'" rx="2" opacity=".38" style="fill:var('+((a+b)/2>x.now?'--za':'--zb')+')"/>'});
  const za=y(x.hi),zb=Math.max(za+4,y(x.lo));s+='<rect x="0" y="'+f(za-(x.hi===x.lo?2:0))+'" width="'+f(pw)+'" height="'+f(zb-za)+'" fill="#2f9a5b" opacity="'+(x.hi===x.lo?1:.32)+'"/>';if(x.hi!==x.lo)s+='<path d="M0 '+f(za)+'H'+f(pw)+'M0 '+f(zb)+'H'+f(pw)+'" stroke="#2f9a5b" stroke-width="1.5"/>';
  A.forEach((b,i)=>{const c=X(i),o=y(Math.max(b[2],b[5])),e=y(Math.min(b[2],b[5]));s+='<g class="'+(b[5]>=b[2]?'zu':'zd')+'"><path d="M'+f(c)+' '+f(y(b[3]))+'V'+f(y(b[4]))+'"/><rect x="'+f(c-bw/2)+'" y="'+f(o)+'" width="'+f(bw)+'" height="'+f(Math.max(1,e-o))+'" stroke="none"/></g>'});
  for(const[n,c]of[[60,'--zn'],[20,'--zm']]){let d='',on=0;ma(D,n).slice(off).forEach((v,i)=>{if(v==null){on=0;return}d+=(on?'L':'M')+f(X(i))+' '+f(y(v));on=1});s+='<path d="'+d+'" fill="none" stroke-width="2.4" stroke-linejoin="round" style="stroke:var('+c+')"/>'}
  s+='</g>';const L=[];const hl=(p,c,t,ds,w)=>{s+='<path d="M0 '+f(y(p))+'H'+f(pw)+'" fill="none" stroke-width="'+w+'"'+(ds?' stroke-dasharray="'+ds+'"':'')+' style="stroke:'+c+'"/>';L.push({y:y(p),c,t})};
  if(near(x.stop))hl(x.stop,'var(--fd)','손절 '+W0(x.stop),'2 4',1.6);if(near(x.tgt))hl(x.tgt,'var(--fu)','익절 '+W0(x.tgt),'2 4',1.6);
  if(Z.r)hl(Z.r.p,'var(--zr)','저항 '+T(Z.r.p),0,2.4);if(Z.s)hl(Z.s.p,'var(--zr)','지지 '+T(Z.s.p),0,2.4);
  L.push({y:(za+zb)/2,c:'#1b7340',t:x.w?'기다림':'살 자리',g:1});hl(x.now,'var(--ink)','지금 '+W0(x.now),'5 4',1.4);
  s+='<circle cx="'+f(X(k-1)+st*.4)+'" cy="'+f(y(x.now))+'" r="5" style="fill:var(--ink);stroke:var(--card);stroke-width:2"/>';
  L.sort((a,b)=>a.y-b.y);const gp=20;let p=top-6;for(const l of L){l.v=Math.max(l.y,p+gp);p=l.v}p=bot+gp+4;for(const l of[...L].reverse()){l.v=Math.min(l.v,p-gp);p=l.v}
  for(const l of L)s+='<g class="zl"><path d="M'+f(pw)+' '+f(l.y)+'L'+f(pw+6)+' '+f(l.v)+'" fill="none" stroke-width="1.4" style="stroke:'+l.c+'"/><rect x="'+f(pw+6)+'" y="'+f(l.v-9)+'" width="'+f(G-6)+'" height="18" rx="4" style="fill:'+l.c+'"/><text x="'+f(pw+10)+'" y="'+f(l.v+4.5)+'"'+(l.g?' style="fill:#fff"':'')+(l.t.length>11?' textLength="'+(G-13)+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+l.t+'</text></g>';
  let mo=0,lx=-60;A.forEach((b,i)=>{const n=Math.floor(b[0]/100)%100;if(n!==mo){if(mo&&X(i)-lx>40&&X(i)<pw-24){s+='<text class="zx" x="'+f(X(i))+'" y="'+(h-6)+'">'+n+'월</text>';lx=X(i)}mo=n}});
  const xh=JSON.stringify({w:W,h,n:k,l:X(0),s:st,a:top,b:bot,hi,lo,bot,d:A.map(b=>String(b[0])),ink:'var(--ink)',bg:'var(--card)'});
  H.innerHTML='<svg viewBox="0 0 '+W+' '+h+'" role="img" data-xh=\''+xh+'\'>'+s+'</svg>';H.firstChild.setAttribute('aria-label',x.n+' 일봉. '+L.map(l=>l.t).join(', '))}
 const EL=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 window.zoneLegend=()=>{const k=EL('div','zc-k');for(const[c,t,b]of[['','살 자리','z'],['--zr','저항선·지지선'],['--zm','20일선'],['--zn','60일선'],['--za','매물대(지금보다 비싸게 산 물량)','b'],['--zb','매물대(지금보다 싸게 산 물량)','b']]){const s=EL('span'),i=EL('i',b||'');if(c)i.style.background='var('+c+')';s.append(i,t);k.append(s)}return k};
 /* bar: 예전 초록 막대, x: 종목 {n,now,lo,hi,stop,tgt,w(값 하나만 기다림)}. 그리면 막대를 차트로 바꾼다 */
 window.zoneChart=async(bar,x,ready)=>{const D=await load(x.n);if(!x.now)x.now=D[D.length-1][5];const Z=study(D,x.now),H=EL('div','zc'),N=EL('div','zc-n'),pc=p=>Math.abs((p/x.now-1)*100).toFixed(1)+'% ';
  const c=(a,b,d)=>{const e=EL('div');e.append(EL('span','',a),EL('b','',b),EL('small','',d));N.append(e)};
  c('위 저항',Z.r?T(Z.r.p):'없음',Z.r?pc(Z.r.p)+'위'+(Z.r.e?' (120일 최고)':''):Z.top?'120일 최고 근처':'25% 안에 없음');c('아래 지지',Z.s?T(Z.s.p):'없음',Z.s?pc(Z.s.p)+'아래'+(Z.s.e?' (120일 최저)':''):'25% 안에 없음');c('비싸게 산 물량',Z.above+'%',Z.above>=40?'위에 매물 많음':Z.above<=15?'위가 가벼움':'위에 매물 보통');
  const w=x.w?'기다리는 값':'살 자리',s=Z.s&&Z.s.p;let t='';if(s)t=s>x.hi*1.01?w+'까지 오기 전에 '+T(s)+'에서 먼저 멈출 수 있어요.':s>=x.lo*.99?'지지선이 '+w+(x.w?'과':'와')+' 겹쳐요.':w+(x.w?'이':'가')+' 깨지면 다음 지지선은 '+T(s)+'이에요.';
  bar.replaceWith(H,...(t?[EL('p','zc-s',t)]:[]),N);if(ready)ready(x);let W=0;const go=()=>{const v=H.clientWidth;if(v&&Math.abs(v-W)>2){W=v;draw(H,D,x,Z)}};new ResizeObserver(go).observe(H);go()};
})();
