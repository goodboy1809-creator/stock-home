
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=(c.closest('table').rows[0].cells[i]?.textContent||'').replace(/[▲▼]/g,'')}}).observe(document,{childList:true,subtree:true});

addEventListener('DOMContentLoaded',()=>{
 const all=s=>[...document.querySelectorAll(s)],pages=all('.page'),gs=all('.m1b[data-g]'),subs=all('.m2'),root=document.documentElement;
 const phone=matchMedia('(max-width:699px)');
 let cur='';
 const own=()=>subs.find(m=>m.querySelector('[data-p="'+cur+'"]'));
 function open(id){                       // 휴대폰에서 펼친 묶음. id 가 없으면 닫기
  for(const m of subs)m.classList.toggle('open',m.id===id);
  for(const b of gs)b.setAttribute('aria-expanded',b.dataset.g===id);
  root.classList.toggle('menu',!!id&&phone.matches)}
 function row(m){                         // 넓은 화면에서 보이는 세부 메뉴 줄
  m=m||own()||subs[0];
  for(const x of subs){x.classList.toggle('cur',x===m);x.classList.remove('pick')}}
 function mark(id){for(const b of all('.m1b'))b.classList.toggle('on',b.dataset.g===id||(!id&&b.dataset.p===cur))}
 function show(id,keep){
  cur=id;root.classList.toggle('athome',id===pages[0].id);
  for(const p of pages)p.classList.toggle('on',p.id===id);
  for(const b of all('.pg'))b.classList.toggle('on',b.dataset.p===id);
  open('');row();mark(own()?.id);
  if(!keep)scrollTo(0,0)}
 function go(id,smooth){                  // #p번호(메뉴) 또는 #s번호(카드)로 가기
  const t=id&&document.getElementById(id),pg=t&&t.closest('.page');
  if(!pg)return false;
  if(pg.id!==cur)show(pg.id,t!==pg);
  if(t!==pg)t.scrollIntoView({behavior:smooth&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'auto',block:'start'});
  return true}
 for(const b of all('.pg'))b.addEventListener('click',()=>{show(b.dataset.p);history.replaceState(null,'','#'+b.dataset.p)});
 for(const b of gs)b.addEventListener('click',()=>{
  if(phone.matches)open(b.getAttribute('aria-expanded')==='true'?'':b.dataset.g);
  else{const m=document.getElementById(b.dataset.g);row(m);m.classList.add('pick');mark(b.dataset.g)}});
 document.querySelector('.veil').addEventListener('click',()=>open(''));
 addEventListener('keydown',e=>{if(e.key==='Escape')open('')});
 phone.addEventListener('change',()=>{open('');row();mark(own()?.id)});
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&go(a.getAttribute('href').slice(1),true))e.preventDefault()});
 addEventListener('hashchange',()=>go(location.hash.slice(1)));
 if(!go(location.hash.slice(1)))show(pages[0].id);
});
