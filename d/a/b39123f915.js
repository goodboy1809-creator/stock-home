
(()=>{for(const box of document.querySelectorAll('.iarc')){
const d=JSON.parse(box.querySelector('.iadata').textContent),sel=box.querySelector('select'),out=box.querySelector('.iab'),bt=[...box.querySelectorAll('button')];
d.forEach((x,i)=>sel.prepend(new Option(x[1],i)));
let k=d.length-1;
/* 이 상자가 화면 맨 위에 있으면(장전·장중·장마감 등) 최신 날짜는 아래 원래 글을, 지난 날짜는 그날 글만 보여 준다(12/28, 같은 글이 두 번 나오던 것 정리) */
const sec=box.closest('.band'),pg=box.closest('.page'),raw=pg.querySelector('.band')===sec?[...pg.querySelectorAll('.band')].filter(s=>s!==sec&&s.querySelector('h2 .when')):[];
const fresh=raw.filter(s=>s.querySelector('h2 .when').textContent.startsWith(d[d.length-1][1]));
function draw(){const last=k===d.length-1;for(const s of raw){s.hidden=!(last&&fresh.includes(s));const a=pg.querySelector('.jump a[href="#'+s.id+'"]');if(a)a.hidden=s.hidden}sel.value=k;bt[0].disabled=!k;bt[1].disabled=k===d.length-1;out.textContent='';if(last&&fresh.length)return;
 d[k][2].forEach(([t,h],j)=>{const a=document.createElement('article');a.className='ias'+(j?' pm':'');
  const h3=document.createElement('h3');h3.textContent=d[k][1]+' · '+t;a.append(h3);
  if(h){const b=document.createElement('div');b.innerHTML=h;a.append(b);window.homeDress?.(b)}else{const p=document.createElement('p');p.textContent='이날은 이 시간 글이 없어요.';a.append(p)}
  out.append(a)})}
sel.addEventListener('change',()=>{k=+sel.value;draw()});
for(const x of bt)x.addEventListener('click',()=>{k+=+x.dataset.s;draw()});
draw()}})();
