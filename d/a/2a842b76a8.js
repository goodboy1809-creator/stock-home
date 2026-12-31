{const PID={"홈": "p0", "하루 계획": "p1", "일정·이슈": "p2", "장전브리핑": "p3", "시가베팅": "p4", "장중 10시": "p5", "장중 눌림목": "p6", "종가베팅": "p7", "테마": "p8", "순환매": "p9", "살 종목 고르기": "p10", "월봉~3분봉 탄력": "p11", "내일 후보·반전": "p12", "8시 장": "p13", "9시 장": "p14", "뉴스 분석": "p15", "실시간 뉴스": "p16", "재료 속보판": "p17", "차트로 고르기": "p18", "매물대·손바뀜": "p19", "다시 뛰는 테마": "p20", "자본시장 정책": "p21", "일봉 급등": "p22", "힘 센 종목": "p23", "대선·정책주": "p24", "실적 달력": "p25", "장세 신호등": "p26", "이동평균선": "p27", "주봉·월봉": "p28", "밴드·20일선 돌파": "p29", "세력 추정": "p30", "과열·세력 이탈": "p31", "다음 재료·종목": "p32", "작전주 구별": "p33", "외인·기관 기법": "p34", "주간 10%": "p35", "실적 성장주": "p36", "두 배 종목": "p37", "거래량 배수": "p38", "자사주 공시": "p39", "상한가 연구": "p40", "장마감": "p41", "밤 9시 종합 정리": "p42", "급등전조": "p43", "스타일 검색": "p44", "추천": "p45", "성적표": "p46", "지난 브리핑": "p48", "공부": "p49", "경제 상식": "p50", "세력주": "p51", "종목 모아보기": "p52"},OWN=["장전브리핑", "장중 10시", "장마감", "밤 9시 종합 정리", "순환매", "시가베팅", "장중 눌림목", "세력주", "종가베팅", "차트로 고르기", "급등전조", "날짜별 노트", "지난 브리핑"],KEEP=20,SPLIT=true;
const WD='일월화수목금토',lab=d=>{const [y,m,k]=d.split('-').map(Number);return m+'월 '+k+'일 ('+WD[new Date(y,m-1,k).getDay()]+')'};
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},bars={},packs={};
const pack=d=>packs[d]=packs[d]||fetch('d/'+d+'.json').then(r=>{if(!r.ok)throw r.status;return r.json()}).catch(e=>{delete packs[d];throw e});
async function put(fr,file){
 if(SPLIT){fr.src='d/'+file;return}
 const [d,f]=file.split('/'),b=await pack(d);
 fr.srcdoc=b.p[f].replace(/<link rel="stylesheet" href="\.\.\/a\/([^"]+)">/g,(_,n)=>'<style>'+b.a[n]+'</style>').replace(/<script src="\.\.\/a\/([^"]+)"><\/script>/g,(_,n)=>'<script>'+b.a[n]+'<\/script>')}
function bar(name,ix){
 const pg=document.getElementById(PID[name]),files=ix.pages[name]||{};let ds=Object.keys(files).sort();
 const own=OWN.includes(name);if(own)ds=ds.slice(0,Math.max(0,Object.keys(ix.at).length-KEEP)).filter(d=>d<Object.keys(ix.at).sort().slice(-KEEP)[0]);
 const ph=pg.querySelector('.ph');if(!ph||own&&!ds.length)return;
 if(!ds.length){if(ph.querySelector('.dsx'))return;const x=mk('div','dar');x.append(mk('p','','이 화면은 새로 생겨서 지난 기록이 아직 없어요. 오늘 것부터 날짜별로 쌓여요.'));(ph.querySelector('.tabs')||ph.querySelector('.pw')||ph.querySelector('.pt')).after(x);return}
 const box=mk('div','dar'),row=mk('div','dar-r'),a=mk('button','','‹ 이전'),s=mk('select'),b=mk('button','','다음 ›');
 a.type=b.type='button';s.setAttribute('aria-label','날짜 고르기');a.setAttribute('aria-label','이전 날짜');b.setAttribute('aria-label','다음 날짜');
 if(own)box.append(mk('p','','더 오래된 날짜'));
 s.append(new Option('오늘 (지금 화면)',''));for(const d of [...ds].reverse())s.append(new Option(lab(d),d));
 row.append(a,s,b);box.append(row);
 const at=PID[name]==='p0'?ph:ph.querySelector('.tabs')||ph.querySelector('.pw')||ph.querySelector('.pt');at.after(box);  // 첫 화면은 제목 칸이 숨어 있다
 let fr,note;
 const set=d=>{s.value=d;const k=ds.indexOf(d);a.disabled=k===0;b.disabled=k<0;
  fr?.remove();note?.remove();fr=note=null;pg.classList.toggle('past',k>=0);
  if(k<0){dispatchEvent(new Event('resize'));return}
  note=mk('div','dar-n');note.append(mk('span','',lab(d)+' 화면이에요. 가격과 추천도 그날 것이에요.'));
  const t=mk('button','','오늘로 돌아가기');t.type='button';t.addEventListener('click',()=>set(''));note.append(t);box.after(note);
  fr=mk('iframe','dar-f');fr.title=lab(d)+' '+name;pg.append(fr);const me=fr;
  put(fr,files[d]).catch(()=>{if(fr!==me)return;fr.remove();fr=null;note.firstChild.textContent=lab(d)+' 기록을 불러오지 못했어요. ';
   const l=mk('a','','공개 홈페이지에서 보기');l.href='https://goodboy1809-creator.github.io/stock-home/';l.target='_blank';l.rel='noopener';note.firstChild.append(l)})};
 a.addEventListener('click',()=>{const k=ds.indexOf(s.value);set(ds[k<0?ds.length-1:k-1])});
 b.addEventListener('click',()=>set(ds[ds.indexOf(s.value)+1]||''));
 s.addEventListener('change',()=>set(s.value));set('');
 bars[name]={set,has:d=>ds.includes(d),day:()=>s.value,frame:()=>fr,pg}}
addEventListener('message',e=>{const x=Object.values(bars).find(o=>o.frame()&&o.frame().contentWindow===e.source);if(!x||!e.data)return;
 if(e.data.dayH)x.frame().style.height=Math.max(200,Math.min(200000,+e.data.dayH||0))+'px';
 if(e.data.dayGo&&PID[e.data.dayGo]){const d=x.day(),n=e.data.dayGo;document.querySelector('.m2 .pg[data-p="'+PID[n]+'"],.pg[data-p="'+PID[n]+'"]')?.click();if(bars[n]?.has(d))bars[n].set(d)}});
/* 다른 화면으로 옮기면 오늘로 되돌린다: 지난 가격을 오늘 것으로 잘못 보지 않게 */
addEventListener('DOMContentLoaded',()=>{fetch('d/index.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw r.status;return r.json()}).then(ix=>{
 for(const n in PID)try{bar(n,ix)}catch(e){console.error('날짜 칸',n,e)}
 for(const x of Object.values(bars))new MutationObserver(()=>{if(!x.pg.classList.contains('on')&&x.day())x.set('')}).observe(x.pg,{attributes:true,attributeFilter:['class']})}).catch(e=>console.log('날짜별 기록 없음',e))})}