
(()=>{const W='일월화수목금토';
for(const box of document.querySelectorAll('.ist')){const S=JSON.parse(box.nextElementSibling.textContent);
const K=new Date(Date.now()+9*36e5),today=K.toISOString().slice(0,10),hm=K.getUTCHours()*60+K.getUTCMinutes();
const D=d=>new Date(d+'T00:00:00Z'),add=(d,n)=>{const x=D(d);x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const lab=d=>{const x=D(d);return (x.getUTCMonth()+1)+'월 '+x.getUTCDate()+'일 ('+W[x.getUTCDay()]+')'};
const trade=d=>{const w=D(d).getUTCDay();return w>0&&w<6&&!S.hol.includes(d)};
const due=(k,t,d)=>{const l=S.late[d];if(l&&l[k])t=l[k];return +t.slice(0,2)*60+ +t.slice(3)};
const hh=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
let good=true;const P=[];
for(const [k,title,t,last,w] of S.s){const L=[];
 L.push('<b>'+title+'</b> 지금 보이는 글: <b>'+lab(last)+'</b>'+(w?' · '+w:''));
 const now=trade(today)?due(k,t,today):0;
 if(last>=today){L.push(trade(today)?'오늘 글이에요.':'오늘은 휴장이라 다음 거래일을 대비한 글이에요.')}else{good=false;
  const miss=[];for(let d=add(last,1);d<today;d=add(d,1))if(trade(d))miss.push(lab(d)+' '+((S.miss[d]||{})[k]||'글이 빠졌어요(자동 작업이 돌지 않음)'));
  if(miss.length)L.push('빠진 날: '+miss.slice(-4).join(' · '));
  if(!trade(today))L.push('오늘('+lab(today)+')은 휴장이라 새 글이 없어요.');
  else if(hm<now)L.push('오늘 글은 '+hh(now)+'쯤 올라와요.');
  else L.push('오늘 글이 아직 없어요. '+((S.miss[today]||{})[k]||'늦어지거나 빠졌어요.'));}
 let n=today;if(!(trade(today)&&hm<now&&last<today)){n=add(today,1);while(!trade(n))n=add(n,1)}
 L.push('다음 글: <b>'+lab(n)+' '+hh(due(k,t,n))+'쯤</b>'+(S.late[n]?' (이날은 정규장 '+S.late[n]['개장']+' 개장)':''));
 P.push('<p>'+L.join(' · ')+'</p>')}
box.innerHTML=P.join('');box.classList.toggle('ok',good)}
for(const box of document.querySelectorAll('.iarc')){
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
