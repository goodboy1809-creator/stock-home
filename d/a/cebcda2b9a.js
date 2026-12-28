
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
