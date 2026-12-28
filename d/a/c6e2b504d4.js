
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=(c.closest('table').rows[0].cells[i]?.textContent||'').replace(/[▲▼]/g,'')}}).observe(document,{childList:true,subtree:true});
addEventListener('DOMContentLoaded',()=>{
 const P={"홈":"p0","장전브리핑":"p1","시가베팅":"p2","장중 10시":"p3","장중 눌림목":"p4","종가베팅":"p5","테마":"p6","순환매":"p7","장마감":"p8","급등전조":"p9","스타일 검색":"p10","추천":"p11","성적표":"p12","매매일지":"p13","지난 브리핑":"p14","공부":"p15","경제 상식":"p16","밤 9시 종합 정리":"p17","세력주":"p18"},pages=[...document.querySelectorAll('.page')],chips=document.querySelector('.chips');
 function show(id,keep){
  for(const p of pages)p.classList.toggle('on',p.id===id);
  for(const b of document.querySelectorAll('.pg'))b.classList.toggle('on',b.dataset.p===id);
  for(const g of document.querySelectorAll('aside .grp'))g.classList.toggle('on',g.dataset.p===id);
  const g=document.querySelector('aside .grp[data-p="'+id+'"] .subs');chips.innerHTML=g?g.innerHTML:'';
  if(!keep)scrollTo(0,0)}
 for(const b of document.querySelectorAll('.pg'))b.addEventListener('click',()=>{show(b.dataset.p);history.replaceState(null,'','#'+b.dataset.p)});
 document.addEventListener('click',e=>{const a=e.target.closest('a.sub');if(!a)return;e.preventDefault();const t=document.querySelector(a.getAttribute('href'));if(t){const pg=t.closest('.page');if(pg&&!pg.classList.contains('on'))show(pg.id,true);t.scrollIntoView({behavior:'smooth',block:'start'})}});
 const d=new Date(Date.now()+9*3600e3),h=d.getUTCHours()*60+d.getUTCMinutes();
 const auto=h>=16*60+30?(P['장마감']||P['장전브리핑']):(h>=9*60+55&&h<15*60+30)?(P['장중 10시']||P['장전브리핑']):P['장전브리핑'];
 const hs=location.hash.slice(1),el=hs&&document.getElementById(hs);
 if(el&&el.classList.contains('page'))show(hs);else if(el&&el.closest('.page')){show(el.closest('.page').id,true);el.scrollIntoView()}else show(P['홈']||auto||pages[0].id);
});
