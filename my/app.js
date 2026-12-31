// 내 수첩(일정·일기·용돈). 내용은 이 브라우저에서 비밀번호로 잠근 뒤에만 밖으로 나간다. 이 파일과 저장소에는 내용도 비밀번호도 없다.
// 자료: 이름표(key) → {v 값, t 고친 때}. 두 기기에서 고치면 이름표마다 나중에 고친 것이 남는다. 묶음(bucket)은 'ev'(일정·설정)와 달마다 하나.
const API = 'https://my-notebook-vault-th7.netlify.app/api/notebook', LS = 'mynote.';
const HOL = {"20260101":"새해 첫날","20260216":"설날 전날","20260217":"설날","20260218":"설날 다음날","20260301":"삼일절","20260302":"대체 휴일","20260501":"노동절","20260505":"어린이날","20260524":"부처님오신날","20260525":"대체 휴일","20260603":"지방선거일","20260606":"현충일","20260717":"제헌절","20260815":"광복절","20260817":"대체 휴일","20260924":"추석 전날","20260925":"추석","20260926":"추석 다음날","20261003":"개천절","20261005":"대체 휴일","20261009":"한글날","20261225":"성탄절","20270101":"새해 첫날","20270206":"설날 전날","20270207":"설날","20270208":"설날 다음날","20270209":"대체 휴일","20270301":"삼일절","20270501":"노동절","20270503":"대체 휴일","20270505":"어린이날","20270513":"부처님오신날","20270606":"현충일","20270717":"제헌절","20270719":"대체 휴일","20270815":"광복절","20270816":"대체 휴일","20270914":"추석 전날","20270915":"추석","20270916":"추석 다음날","20271003":"개천절","20271004":"대체 휴일","20271009":"한글날","20271011":"대체 휴일","20271225":"성탄절","20271227":"대체 휴일","20280101":"새해 첫날","20280126":"설날 전날","20280127":"설날","20280128":"설날 다음날","20280301":"삼일절","20280412":"국회의원 선거일","20280501":"노동절","20280502":"부처님오신날","20280505":"어린이날","20280606":"현충일","20280717":"제헌절","20280815":"광복절","20281002":"추석 전날","20281003":"추석","20281004":"추석 다음날","20281005":"대체 휴일","20281009":"한글날","20281225":"성탄절","20290101":"새해 첫날","20290212":"설날 전날","20290213":"설날","20290214":"설날 다음날","20290301":"삼일절","20290501":"노동절","20290505":"어린이날","20290507":"대체 휴일","20290520":"부처님오신날","20290521":"대체 휴일","20290606":"현충일","20290717":"제헌절","20290815":"광복절","20290921":"추석 전날","20290922":"추석","20290923":"추석 다음날","20290924":"대체 휴일","20291003":"개천절","20291009":"한글날","20291225":"성탄절","20300101":"새해 첫날","20300202":"설날 전날","20300203":"설날","20300204":"설날 다음날","20300205":"대체 휴일","20300301":"삼일절","20300327":"대통령 선거일","20300501":"노동절","20300505":"어린이날","20300506":"대체 휴일","20300509":"부처님오신날","20300606":"현충일","20300612":"지방선거일","20300717":"제헌절","20300815":"광복절","20300911":"추석 전날","20300912":"추석","20300913":"추석 다음날","20301003":"개천절","20301009":"한글날","20301225":"성탄절","20310101":"새해 첫날","20310122":"설날 전날","20310123":"설날","20310124":"설날 다음날","20310301":"삼일절","20310303":"대체 휴일","20310501":"노동절","20310505":"어린이날","20310528":"부처님오신날","20310606":"현충일","20310717":"제헌절","20310815":"광복절","20310930":"추석 전날","20311001":"추석","20311002":"추석 다음날","20311003":"개천절","20311009":"한글날","20311225":"성탄절"};
const $ = s => document.querySelector(s), main = $('#main'), dlg = $('#dlg');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const won = n => Math.abs(n).toLocaleString('ko-KR'), p2 = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()), dt = s => new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10));
const add = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); }, today = () => iso(new Date());
const gap = (a, b) => Math.round((Date.UTC(+b.slice(0, 4), b.slice(5, 7) - 1, +b.slice(8)) - Date.UTC(+a.slice(0, 4), a.slice(5, 7) - 1, +a.slice(8))) / 864e5);
const last = m => new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate(), mon = (m, n) => iso(new Date(+m.slice(0, 4), m.slice(5, 7) - 1 + n, 1)).slice(0, 7);
const WD = '일월화수목금토', wd = s => WD[dt(s).getDay()], hol = s => HOL[s.replace(/-/g, '')] || '', ko = s => +s.slice(5, 7) + '월 ' + +s.slice(8) + '일', uid = () => [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(16).padStart(2, '0')).join('');

/* ---------- 잠그기 ---------- */
const te = new TextEncoder(), b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), hex = u => [...u].map(x => x.toString(16).padStart(2, '0')).join('');
const IT = 600000;
async function derive(word, salt, it) { // 앞 32바이트는 열쇠를 싸는 데, 뒤 32바이트는 저장 칸 출입 값으로 쓴다
  const k = await crypto.subtle.importKey('raw', te.encode(word.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  const u = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: un64(salt), iterations: it }, k, 512));
  return { k: await crypto.subtle.importKey('raw', u.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']), a: hex(u.slice(32)) };
}
const seal = async (k, u) => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, u)), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return b64(o); };
const unseal = async (k, s) => { const u = un64(s); return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, k, u.slice(12))); };
const pipe = async (u, T) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
const pack = async o => seal(DK, await pipe(te.encode(JSON.stringify(o)), new CompressionStream('gzip')));
const unpack = async s => JSON.parse(new TextDecoder().decode(await pipe(await unseal(DK, s), new DecompressionStream('gzip'))));
const AL = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', newCode = () => [...crypto.getRandomValues(new Uint8Array(24))].map(x => AL[x % 32]).join('').replace(/(.{4})(?=.)/g, '$1-'), cleanCode = s => s.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/(.{4})(?=.)/g, '$1-');
const store = { get: k => { try { return localStorage.getItem(LS + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(LS + k, v); } catch { } }, del: k => { try { localStorage.removeItem(LS + k); } catch { } } };

let DK = null, AUTH = '', S = new Map(), TAG = {}, dirty = new Set(), busy = false, off = false, act = Date.now(), gen = 0;
async function api(op, x = {}) {
  let r; try { r = await fetch(API, { method: 'POST', body: JSON.stringify({ op, a: AUTH || undefined, ...x }), signal: AbortSignal.timeout?.(25000) }); } catch { throw { code: 0 }; }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw { code: r.status, ...j }; return j;
}
async function makeHead(pw, code) {
  const raw = new Uint8Array(await crypto.subtle.exportKey('raw', DK)), salt = b64(crypto.getRandomValues(new Uint8Array(16)));
  const [p, r] = await Promise.all([derive(pw, salt, IT), derive(code, salt, IT)]);
  return { a: p.a, head: { salt, it: IT, ap: p.a, ar: r.a, wp: await seal(p.k, raw), wr: await seal(r.k, raw) } };
}

/* ---------- 저장과 맞추기 ---------- */
const bucket = k => k[0] === 'e' || k[0] === 's' ? 'ev' : 'm' + k.slice(2, 9);
const val = k => S.get(k)?.v ?? null, all = pre => [...S].filter(([k, x]) => k.startsWith(pre) && x.v != null);
const merge = o => { let ch = 0; for (const [k, x] of Object.entries(o)) { const c = S.get(k); if (!c || x.t > c.t) { S.set(k, x); ch = 1; } } return ch; };
const part = b => Object.fromEntries([...S].filter(([k]) => bucket(k) === b));
let timer = 0;
function put(k, v) { S.set(k, { v, t: Math.max(Date.now(), (S.get(k)?.t || 0) + 1) }); dirty.add(bucket(k)); act = Date.now(); say(); clearTimeout(timer); timer = setTimeout(push, 700); }
function say() { $('#st').textContent = !DK ? '' : off ? '인터넷이 끊겨 이 기기에만 저장함' : dirty.size || busy ? '저장하는 중' : '저장됨'; }
let chain = Promise.resolve();
const push = () => chain = chain.then(async () => {
  const g = gen; if (!DK || !dirty.size) return; busy = true; say();
  for (const b of [...dirty]) {
    if (g !== gen) break; dirty.delete(b);
    try {
      let d = await pack(part(b)); store.set('b.' + b, d); store.set('d.' + b, '1');
      for (let n = 0; ; n++) {
        try { TAG[b] = (await api('put', { id: b, d, e: TAG[b] })).e; break; }
        catch (e) { if (e.code !== 409 || n > 4) throw e; await pull([b]); d = await pack(part(b)); store.set('b.' + b, d); } // 다른 기기가 먼저 저장했으면 합친 뒤 다시
      }
      store.set('t.' + b, TAG[b]); if (!dirty.has(b)) store.del('d.' + b); off = false;
    } catch (e) { if (g !== gen) break; dirty.add(b); if (e.code === 401) { lock('비밀번호가 바뀌었어요. 새 비밀번호로 열어 주세요.'); break; } off = true; break; }
  }
  if (g !== gen) return; busy = false; say(); if (off) setTimeout(() => g === gen && push(), 15000);
}).catch(e => console.error('저장', e));
async function pull(ids) {
  let ch = 0; for (let i = 0; i < ids.length; i += 12) { const r = await api('get', { ids: ids.slice(i, i + 12) }); for (const [b, x] of Object.entries(r)) { ch |= merge(await unpack(x.d)); TAG[b] = x.e; store.set('b.' + b, x.d); store.set('t.' + b, x.e); if (store.get('d.' + b)) dirty.add(b); } } return ch;
}
async function sync(list) { const g = gen; try { list = list || (await api('open')).list; const need = Object.keys(list).filter(b => TAG[b] !== list[b]); const ch = need.length ? await pull(need) : 0; if (g !== gen) return; off = false; if (dirty.size) push(); say(); if (ch) redraw(); } catch (e) { if (g !== gen) return; if (e.code === 401) return lock('비밀번호가 바뀌었어요. 새 비밀번호로 열어 주세요.'); off = true; say(); } }
async function cached() { // 이 기기에 남은 (잠긴) 사본. 인터넷이 없을 때와 못 올린 글을 위해
  const ks = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(LS + 'b.')) ks.push(k.slice(LS.length + 2)); } } catch { }
  for (const b of ks) try { merge(await unpack(store.get('b.' + b))); const t = store.get('t.' + b); if (t) TAG[b] = t; if (store.get('d.' + b)) dirty.add(b); } catch { store.del('b.' + b); store.del('t.' + b); store.del('d.' + b); }
}
async function enter(list) { await cached(); $('#nav').hidden = $('#tools').hidden = false; act = Date.now(); say(); route(); await sync(list); }
function lock(msg) { gen++; DK = null; AUTH = ''; S = new Map(); TAG = {}; dirty = new Set(); busy = off = false; clearTimeout(timer); $('#nav').hidden = $('#tools').hidden = true; $('#toast').hidden = true; if (dlg.open) dlg.close(); dlg.innerHTML = ''; say(); gate(msg); }
async function leave(msg) { clearTimeout(timer); saveAll(); if (dirty.size) { for (const b of dirty) { store.set('b.' + b, await pack(part(b))); store.set('d.' + b, '1'); } await Promise.race([push(), new Promise(r => setTimeout(r, 4000))]); } lock(msg); }

/* ---------- 여는 화면 ---------- */
const field = (n, l, x = '') => `<label class="f">${l}<input name="${n}" type="password" required ${x}></label>`;
let setup = (location.hash.match(/^#setup-([\w-]+)$/) || [])[1];
async function gate(msg = '') {
  const g = gen; main.innerHTML = '<p class="mut">여는 중이에요.</p>'; let h = null; try { h = await api('salt'); store.set('salt', JSON.stringify(h)); } catch { h = JSON.parse(store.get('salt') || 'null'); }
  if (g !== gen || DK) return;
  if (!h) { main.innerHTML = `<div class="lock"><h2>저장 칸에 닿지 못했어요</h2><p>인터넷을 확인하고 다시 눌러 주세요.</p><button class="btn go" data-a="retry">다시 열기</button></div>`; return; }
  if (h.none) { main.innerHTML = setup ? `<div class="lock"><h2>비밀번호 정하기</h2><p>일정, 일기, 용돈을 열 때마다 넣을 비밀번호예요. 저에게도 저장 칸에도 전해지지 않아요.</p><form data-f="setup">${field('p', '비밀번호 (8자 이상)', 'minlength="8" autocomplete="new-password"')}${field('q', '한 번 더', 'minlength="8" autocomplete="new-password"')}<p class="err" role="alert"></p><button class="btn go">이 비밀번호로 정하기</button></form></div>` : `<div class="lock"><h2>아직 비밀번호가 없어요</h2><p>처음 한 번은 채팅에서 받은 시작 링크로 열어 비밀번호를 정해 주세요.</p></div>`; return; }
  main.innerHTML = `<div class="lock"><h2>내 수첩 열기</h2><form data-f="open"><input type="text" name="username" autocomplete="username" value="내 수첩" hidden>${field('p', '비밀번호', 'autocomplete="current-password"')}<p class="err" role="alert">${esc(msg)}</p><button class="btn go">열기</button></form><button type="button" class="link" data-a="forgot">비밀번호를 잊었어요</button></div>`; main.querySelector('[name=p]').focus();
}
const why = e => e.code === 429 ? `여러 번 틀려서 잠시 막았어요. ${e.min}분 뒤에 다시 해 주세요.` : e.code === 401 ? `맞지 않아요.${e.left <= 5 ? ` ${e.left}번 더 틀리면 15분 동안 막혀요.` : ''}` : e.code === 0 ? '인터넷에 연결되지 않았어요.' : e.code === 409 ? '이미 비밀번호를 정했어요. 화면을 새로 열어 주세요.' : '저장 칸에 문제가 있어요. 잠시 뒤 다시 해 주세요.';
const useKey = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', true, ['encrypt', 'decrypt']);
function showCode(code, next) { main.innerHTML = `<div class="lock"><h2>복구 번호를 적어 두세요</h2><p>비밀번호를 잊으면 이 번호로만 다시 열 수 있어요. 둘 다 잃으면 아무도 내용을 열 수 없어요. 종이에 적거나 사진으로 찍어 두세요.</p><p class="code">${code}</p><button type="button" class="btn" data-a="copy" data-x="${code}">복사하기</button><button type="button" class="btn go" data-a="noted">적어 뒀어요</button></div>`; after = next; }
let after = null;
const FORM = {
  async setup(f, er) { if (f.p.value !== f.q.value) return er('두 비밀번호가 달라요.'); DK = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']); const c = newCode(), m = await makeHead(f.p.value, c); try { await api('setup', { code: setup, head: m.head }); } catch (e) { DK = null; return er(why(e)); } AUTH = m.a; store.set('wrap', m.head.wp); setup = ''; history.replaceState(null, '', '#calendar'); for (const k of Object.keys(localStorage)) if (/^mynote\.[btd]\./.test(k)) localStorage.removeItem(k); showCode(c, () => enter()); },
  async open(f, er) {
    const h = await api('salt').catch(() => JSON.parse(store.get('salt') || 'null')); if (!h || h.none) return gate(); store.set('salt', JSON.stringify(h));
    const d = await derive(f.p.value, h.salt, h.it); let r; AUTH = d.a;
    try { r = await api('open'); } catch (e) { AUTH = ''; const w = store.get('wrap'); if (e.code === 0 && w) try { DK = await useKey(await unseal(d.k, w)); AUTH = d.a; off = true; return enter({}); } catch { return er('맞지 않아요.'); } return er(why(e)); }
    DK = await useKey(await unseal(d.k, r.w)); store.set('wrap', r.w); await enter(r.list);
  },
  async recover(f, er) {
    if (f.p.value !== f.q.value) return er('두 비밀번호가 달라요.'); let h, r, d; try { h = await api('salt'); d = await derive(cleanCode(f.c.value), h.salt, h.it); AUTH = d.a; r = await api('open'); DK = await useKey(await unseal(d.k, r.w)); const c = newCode(), m = await makeHead(f.p.value, c); await api('rekey', { head: m.head }); AUTH = m.a; store.set('wrap', m.head.wp); showCode(c, () => enter()); } catch (e) { AUTH = ''; DK = null; er(e.code === 401 ? '복구 번호가 맞지 않아요.' : why(e)); }
  },
  async repw(f, er) {
    if (f.p.value !== f.q.value) return er('두 새 비밀번호가 달라요.'); const h = await api('salt').catch(() => null); if (!h) return er(why({ code: 0 })); if ((await derive(f.o.value, h.salt, h.it)).a !== AUTH) return er('지금 비밀번호가 맞지 않아요.');
    const c = newCode(), m = await makeHead(f.p.value, c); try { await api('rekey', { head: m.head }); } catch (e) { return er(why(e)); } AUTH = m.a; store.set('wrap', m.head.wp); dlg.close(); $('#nav').hidden = $('#tools').hidden = true; showCode(c, () => { $('#nav').hidden = $('#tools').hidden = false; route(); });
  },
  quick(f, er) { const n = f.n.value.trim(); if (!n) return er('무슨 일정인지 적어 주세요.'); put('e|' + uid(), { a: day, b: day, h: f.h.value, n, c: 1, r: '', u: '', o: f.o.value.trim() }); draw(); dlg.close(); toast('일정을 저장했어요'); },
  event(f, er) {
    const v = { a: f.a.value, b: f.b.value || f.a.value, h: f.h.value, n: f.n.value.trim(), c: +f.c.value, r: f.r.value, u: f.r.value ? f.u.value : '', o: f.o.value.trim() }; if (!v.n) return er('무슨 일정인지 적어 주세요.'); if (v.b < v.a) return er('끝나는 날이 시작하는 날보다 빨라요.');
    if (v.r && gap(v.a, v.b) >= { w: 7, m: 28, y: 365 }[v.r]) return er('반복 간격보다 긴 일정은 반복할 수 없어요.'); put('e|' + (f.dataset.id || uid()), v); dlg.close(); day = f.dataset.id ? day : v.a; draw(); toast('일정을 저장했어요');
  },
  todo(f) { const n = f.n.value.trim(); if (!n) return; const L = (val(`d|${day}|todo`) || []).slice(); L.push({ n, ok: 0 }); put(`d|${day}|todo`, L); saveDiary(); draw(); main.querySelector('[data-f=todo] [name=n]')?.focus(); },
  money(f, er) {
    const n = +f.n.value.replace(/\D/g, ''); if (!n) return er('금액을 적어 주세요.'); const v = { k: f.dataset.k, n, c: f.dataset.c, o: f.o.value.trim(), p: f.p.value, w: Date.now() }, old = f.dataset.id;
    if (old && val(old)) v.w = val(old).w; const k = old && old.slice(2, 12) === f.d.value ? old : 'm|' + f.d.value + '|' + uid(); if (old && k !== old) put(old, null); put(k, v); if (old) dlg.close(); else { MF = v.k === 'car' ? { k: 'out', c: '식비' } : { k: v.k, c: v.c }; day = f.d.value; } ym = f.d.value.slice(0, 7); draw(); toast(v.k === 'car' ? '차 비용에 저장했어요' : '저장했어요'); if (!old && matchMedia('(pointer:fine)').matches) main.querySelector('[data-f=money] [name=n]').focus();
  },
  carmv(f) { const no = (val('s|carno') || []).slice(); let n = 0; for (const b of f.querySelectorAll('[name=k]')) { const v = val(b.value); if (!v) continue; if (b.checked) { put(b.value, { ...v, k: 'car', c: carCat(v.c + ' ' + v.o) }); n++; } else no.push(b.value); } put('s|carno', no); dlg.close(); draw(); toast(n ? n + '건을 차 비용으로 옮겼어요' : '용돈에 그대로 두었어요'); },
  limit(f) { const n = +f.n.value.replace(/\D/g, ''); put('s|limit|' + ym, n); dlg.close(); draw(); }
};

/* ---------- 일정 ---------- */
let day = today(), ym = day.slice(0, 7), view = 'calendar', MF = { k: 'out', c: '식비' };
const CAT = ['', '일', '가족', '약속', '건강', '기념일', '기타'], REP = { '': '반복 안 함', w: '매주', m: '매달', y: '매년' };
const hits = (e, s) => s >= e.a && (!e.u || s <= e.u) && (e.r === 'w' ? gap(e.a, s) % 7 === 0 : e.r === 'm' ? +s.slice(8) === Math.min(+e.a.slice(8), last(s)) : e.r === 'y' ? s.slice(5, 7) === e.a.slice(5, 7) && +s.slice(8) === Math.min(+e.a.slice(8), last(s)) : s === e.a);
function events(from, to) { const o = []; for (const [k, { v: e }] of all('e|')) { const len = gap(e.a, e.b); if (!e.r) { if (e.a <= to && e.b >= from) o.push({ k, e, a: e.a, b: e.b }); continue; } for (let s = add(from, -len); s <= to; s = add(s, 1)) if (hits(e, s)) o.push({ k, e, a: s, b: add(s, len) }); } return o.sort((x, y) => x.a.localeCompare(y.a) || gap(y.a, y.b) - gap(x.a, x.b) || (x.e.h || '').localeCompare(y.e.h || '') || x.k.localeCompare(y.k)); }
const spent = s => all('m|' + s).reduce((t, [, x]) => t + (x.v.k === 'out' ? x.v.n : 0), 0), wrote = s => !!(val(`d|${s}|text`) || val(`d|${s}|good`) || (val(`d|${s}|todo`) || []).length || val(`d|${s}|mood`));
const nav = extra => `<div class="bar"><button class="btn sq" data-a="mo" data-x="-1" aria-label="이전 달">‹</button><h2>${ym.slice(0, 4)}년 ${+ym.slice(5)}월</h2><button class="btn sq" data-a="mo" data-x="1" aria-label="다음 달">›</button><button class="btn" data-a="now">오늘</button>${extra}</div>`;
const evLi = x => `<button type="button" class="li c${x.e.c}" data-a="ev" data-x="${esc(x.k)}"><span><b>${esc(x.e.n)}</b><small>${[x.e.h, x.a !== x.b ? ko(x.a) + '~' + ko(x.b) : '', x.e.r ? REP[x.e.r] : '', x.e.o].filter(Boolean).map(esc).join(', ')}</small></span><small>${CAT[x.e.c] || ''}</small></button>`;
const memo = x => x.e.o ? `<small>${esc(x.e.o)}</small>` : '';
function calendar() {
  const first = ym + '-01', st = add(first, -dt(first).getDay()), phone = matchMedia('(max-width:700px)').matches, T = today(), n = Math.ceil((dt(first).getDay() + last(ym)) / 7), sp = {}; for (const [k, x] of all('m|')) if (x.v.k === 'out') sp[k.slice(2, 12)] = (sp[k.slice(2, 12)] || 0) + x.v.n;
  // 여러 날 일정은 줄(lane)로 잇고, 하루 일정은 그날 칸에 메모까지 쌓는다. 칸은 내용만큼 아래로 길어진다.
  let h = ''; for (let w = 0; w < n; w++) {
    const a = add(st, w * 7), b = add(a, 6), used = [], low = Array(7).fill(0), one = Array.from({ length: 7 }, () => []); let bars = '', c = '', t = '';
    for (const x of events(a, b)) {
      const i = Math.max(0, gap(a, x.a)), j = Math.min(6, gap(a, x.b)); if (x.a === x.b) { one[i].push(x); continue; }
      let l = 0; while (used[l]?.some(z => z[0] <= j && z[1] >= i)) l++; (used[l] = used[l] || []).push([i, j]); for (let d = i; d <= j; d++) low[d] = Math.max(low[d], l + 1);
      bars += `<button type="button" data-a="ev" data-x="${esc(x.k)}" class="ev c${x.e.c} ${x.a < a ? 'l' : ''} ${x.b > b ? 'r' : ''}" data-g="${l + 2}/${i + 1}/${l + 3}/${j + 2}"><b>${esc(x.e.n)}</b>${memo(x)}</button>`;
    }
    const N = used.length, end = N + 3;
    for (let d = 0; d < 7; d++) {
      const s = add(a, d), q = hol(s), note = val(`d|${s}|text`);
      c += `<button type="button" data-a="day" data-x="${s}" data-g="1/${d + 1}/${end}/${d + 2}" class="cell ${[d === 0 && 'sun', d === 6 && 'sat', q && 'hol', s.slice(0, 7) !== ym && 'out', s === T && 'now', s === day && 'on'].filter(Boolean).join(' ')}" aria-label="${ko(s)} ${wd(s)}요일 ${esc(q)}" ${s === day ? 'aria-current="date"' : ''}><span class="d"><i>${+s.slice(8)}</i><em>${esc(q)}</em></span></button>`;
      if (one[d].length || note || wrote(s) || sp[s]) t += `<div class="st${s.slice(0, 7) !== ym ? ' out' : ''}" data-g="${low[d] + 2}/${d + 1}/${end}/${d + 2}">${one[d].map(x => `<button type="button" class="ev c${x.e.c}" data-a="ev" data-x="${esc(x.k)}"><b>${x.e.h ? `<time>${esc(x.e.h)}</time> ` : ''}${esc(x.e.n)}</b>${memo(x)}</button>`).join('')}${note || wrote(s) ? `<p class="nt">${note ? esc(note.slice(0, 160)) : '일기 있음'}</p>` : ''}${sp[s] ? `<p class="sp num">-${phone && sp[s] >= 1e5 ? Math.round(sp[s] / 1e4) + '만' : won(sp[s])}</p>` : ''}</div>`;
    }
    h += `<div class="wk" data-n="${N}">${c}${bars}${t}</div>`;
  }
  const up = events(T, add(T, 30)).filter(x => x.a >= T).slice(0, 8);
  main.innerHTML = nav('<button class="btn go sp" data-a="new">일정 추가</button>') + `<div class="cal"><div class="wd">${[...WD].map((x, i) => `<span class="${i ? i === 6 ? 'blue' : '' : 'red'}">${x}</span>`).join('')}</div>${h}</div>${up.length ? `<section class="up"><h3>다가오는 일정</h3><div>${up.map(x => `<button type="button" class="li c${x.e.c}" data-a="ev" data-x="${esc(x.k)}"><span><b>${esc(x.e.n)}</b><small>${ko(x.a)} ${wd(x.a)}요일${x.e.h ? ' ' + esc(x.e.h) : ''}</small>${x.e.o ? `<p>${esc(x.e.o)}</p>` : ''}</span><small>${gap(T, x.a) ? gap(T, x.a) + '일 뒤' : '오늘'}</small></button>`).join('')}</div></section>` : ''}`;
  for (const x of main.querySelectorAll('[data-g]')) x.style.gridArea = x.dataset.g;
  for (const x of main.querySelectorAll('.wk')) x.style.gridTemplateRows = `var(--dh) ${'var(--lh) '.repeat(x.dataset.n)}minmax(min-content,1fr)`;
}
function dayDlg() { // 날짜를 누르면 그날 창
  const L = events(day, day), t = val(`d|${day}|text`), s = spent(day), q = hol(day);
  dlg.innerHTML = `<div class="dd"><h2>${ko(day)} ${wd(day)}요일 ${q ? `<span class="red">${esc(q)}</span>` : ''}</h2>${L.map(evLi).join('')}<form class="quick" data-f="quick"><input name="n" aria-label="일정 이름" placeholder="일정 적기" maxlength="80" autocomplete="off"><input name="h" type="time" aria-label="시각"><textarea name="o" rows="3" maxlength="1000" aria-label="메모" placeholder="메모 (달력 칸에 같이 보여요)"></textarea><p class="err" role="alert"></p><div class="act"><button type="button" class="btn" data-a="new">자세히</button><button class="btn go">저장</button></div></form>${t ? `<p class="nt">${esc(t.slice(0, 200))}${t.length > 200 ? '…' : ''}</p>` : ''}<div class="act"><button type="button" class="btn" data-a="go" data-x="diary">일기 ${t ? '열기' : '쓰기'}</button><button type="button" class="btn" data-a="go" data-x="money">쓴 돈 <span class="num">${won(s)}원</span></button><button type="button" class="btn" data-a="close">닫기</button></div></div>`;
  if (!dlg.open) dlg.showModal();
}
function evForm(k) {
  const e = k ? val(k) : { a: day, b: day, h: (dlg.open && dlg.querySelector('[data-f=quick] [name=h]')?.value) || '', n: (dlg.open && dlg.querySelector('[data-f=quick] [name=n]')?.value) || '', c: 1, r: '', u: '', o: (dlg.open && dlg.querySelector('[data-f=quick] [name=o]')?.value) || '' }; if (!e) return; const op = (o, v) => o.map(([a, b]) => `<option value="${a}" ${String(a) === String(v) ? 'selected' : ''}>${b}</option>`).join('');
  dlg.innerHTML = `<form data-f="event" ${k ? `data-id="${esc(k.slice(2))}"` : ''}><h2>${k ? '일정 고치기' : '일정 추가'}</h2><label class="f">일정<input name="n" value="${esc(e.n)}" maxlength="80" autocomplete="off"></label><div class="row2"><label class="f">시작하는 날<input type="date" name="a" value="${e.a}" required></label><label class="f">끝나는 날<input type="date" name="b" value="${e.b}" required></label><label class="f">시각<input type="time" name="h" value="${esc(e.h)}"></label><label class="f">종류<select name="c">${op(CAT.slice(1).map((x, i) => [i + 1, x]), e.c)}</select></label><label class="f">반복<select name="r">${op(Object.entries(REP), e.r)}</select></label><label class="f">반복 끝나는 날<input type="date" name="u" value="${esc(e.u)}"></label></div><label class="f">메모<textarea name="o" rows="4" maxlength="1000">${esc(e.o)}</textarea></label>${e.r ? '<small>고치거나 지우면 반복되는 날이 모두 바뀌어요.</small>' : ''}<p class="err" role="alert"></p><div class="act">${k ? `<button type="button" class="btn no" data-a="del" data-x="${esc(k)}">지우기</button>` : ''}<button type="button" class="btn" data-a="close">닫기</button><button class="btn go">저장</button></div></form>`; dlg.showModal();
}

/* ---------- 일기 ---------- */
const MOOD = ['아주 좋음', '좋음', '보통', '지침', '힘듦'], SKY = ['맑음', '흐림', '비', '눈'];
function saveDiary() { const r = main.querySelector('.book'); if (!r || !DK) return; const d = r.dataset.d; for (const n of ['text', 'good', 'next']) { const v = r.querySelector(`[name=${n}]`).value, k = `d|${d}|${n}`; if (v !== (val(k) || '')) put(k, v || null); } const L = val(`d|${d}|todo`); if (L) { const M = L.map((x, i) => ({ ...x, n: r.querySelector(`[data-t="${i}"]`)?.value ?? x.n })); if (JSON.stringify(M) !== JSON.stringify(L)) put(`d|${d}|todo`, M); } }
const saveAll = () => { if (view === 'diary') saveDiary(); };
function diary() {
  const g = n => val(`d|${day}|${n}`), wk = add(day, -dt(day).getDay()), T = today(), L = g('todo') || [], E = events(day, day), s = spent(day), chips = (n, o) => `<div class="pick" role="group" aria-label="${n === 'mood' ? '기분' : '날씨'}">${o.map(x => `<button type="button" data-a="chip" data-n="${n}" data-x="${x}" aria-pressed="${g(n) === x}">${x}</button>`).join('')}</div>`;
  main.innerHTML = `<div class="bar"><button class="btn sq" data-a="dd" data-x="-7" aria-label="지난주">‹</button><h2>${ym.slice(0, 4)}년 ${+ym.slice(5)}월</h2><button class="btn sq" data-a="dd" data-x="7" aria-label="다음 주">›</button><button class="btn" data-a="now">오늘</button><input class="sp" id="jump" type="date" value="${day}" aria-label="날짜 고르기"></div>
<div class="week">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = add(wk, i); return `<button type="button" data-a="day" data-x="${d}" class="${wrote(d) ? 'w' : ''}" ${d === day ? 'aria-current="date"' : ''} aria-label="${ko(d)}${wrote(d) ? ', 쓴 글 있음' : ''}"><span class="${d === day ? '' : i === 0 || hol(d) ? 'red' : i === 6 ? 'blue' : ''}">${d === T ? '오늘' : WD[i]}</span><b>${+d.slice(8)}</b></button>`; }).join('')}</div>
<div class="book" data-d="${day}"><section class="pg"><div class="day"><b>${+day.slice(8)}</b><span><strong>${wd(day)}요일</strong><br><small>${esc(hol(day) || ko(day))}</small></span></div>${chips('mood', MOOD)}${chips('sky', SKY)}
<div class="sec"><h3>오늘 일정</h3>${E.map(evLi).join('') || '<p class="mut">일정이 없어요.</p>'}</div>
<div class="sec"><h3>할 일</h3>${L.map((x, i) => `<div class="td ${x.ok ? 'ok' : ''}"><input type="checkbox" data-a="tick" data-x="${i}" ${x.ok ? 'checked' : ''} aria-label="${esc(x.n)} 마침"><input type="text" data-t="${i}" value="${esc(x.n)}" maxlength="200" aria-label="할 일"><button type="button" class="x" data-a="untodo" data-x="${i}" aria-label="할 일 지우기">×</button></div>`).join('')}<form class="td n" data-f="todo"><input type="text" name="n" placeholder="할 일 적기" maxlength="200" autocomplete="off" aria-label="할 일 적기"><button class="btn">추가</button></form></div>
<div class="sec"><h3>오늘 쓴 돈</h3><button type="button" class="li" data-a="go" data-x="money"><b class="num">${won(s)}원</b><small>용돈에 적기</small></button></div></section>
<div class="ring" aria-hidden="true">${'<i></i>'.repeat(9)}</div>
<section class="pg"><h3>오늘 일기</h3><textarea class="ln" name="text" aria-label="오늘 일기" placeholder="오늘 있었던 일을 적어요">${esc(g('text'))}</textarea><div class="row2"><div class="sec"><h3>잘한 일, 고마운 일</h3><textarea class="ln s" name="good" aria-label="잘한 일, 고마운 일">${esc(g('good'))}</textarea></div><div class="sec"><h3>내일 기억할 것</h3><textarea class="ln s" name="next" aria-label="내일 기억할 것">${esc(g('next'))}</textarea></div></div></section>
<div class="mon" role="group" aria-label="달 고르기">${[...Array(12)].map((_, i) => `<button type="button" data-a="tab" data-x="${i + 1}" ${+ym.slice(5) === i + 1 ? 'aria-current="true"' : ''}>${i + 1}월</button>`).join('')}</div></div>`;
  const m = main.querySelector('.mon'), c = m.querySelector('[aria-current]'); m.scrollLeft = c.offsetLeft - m.clientWidth / 2 + 22; main.querySelectorAll('.ln').forEach(grow);
}
const grow = t => { if (!t.classList.contains('s') || !t.value) return; t.style.height = '68px'; t.style.height = Math.max(68, Math.ceil(t.scrollHeight / 34) * 34) + 'px'; };

/* ---------- 용돈 ---------- */
const OUT = ['식비', '카페·간식', '술·모임', '교통', '생활용품', '통신', '의료', '취미', '경조사', '기타'], IN = ['용돈', '급여', '기타 수입'], PAY = ['카드', '현금', '계좌이체'];
// 차에 들어가는 돈(k:'car')은 용돈과 따로: 쓴 돈, 남은 돈, 한도, 달력의 쓴 돈에 넣지 않는다
const CAR = ['주유', '수리·정비', '보험', '세금', '주차·통행료', '세차', '할부금', '기타'], CATS = { in: IN, out: OUT, car: CAR };
const CARW = /주유|기름|휘발유|경유|LPG|엘피지|세차|정비|엔진|타이어|자동차|차량|차 ?보험|차 ?수리|주차|톨비|통행료|하이패스|카센터|블랙박스/i, carCat = t => /보험/.test(t) ? '보험' : /세금|자동차세/.test(t) ? '세금' : /주차|톨비|통행|하이패스/.test(t) ? '주차·통행료' : /세차/.test(t) ? '세차' : /주유|기름|휘발유|경유|LPG|엘피지/i.test(t) ? '주유' : '수리·정비';
const carLike = () => { const no = val('s|carno') || []; return all('m|').filter(([k, x]) => x.v.k === 'out' && CARW.test(x.v.c + ' ' + x.v.o) && !no.includes(k)).sort((a, b) => b[0].localeCompare(a[0])); };
const mForm = (v, d, id) => `<form data-f="money" data-k="${v.k}" data-c="${esc(v.c)}" ${id ? `data-id="${esc(id)}"` : ''}>${id ? '<h2>고치기</h2>' : ''}<div class="seg"><button type="button" value="out" data-a="kind" aria-pressed="${v.k === 'out'}">쓴 돈</button><button type="button" value="in" data-a="kind" aria-pressed="${v.k === 'in'}">들어온 돈</button><button type="button" value="car" data-a="kind" aria-pressed="${v.k === 'car'}">차 비용</button></div><div class="amt"><input name="n" inputmode="numeric" placeholder="0" autocomplete="off" aria-label="금액" maxlength="13" value="${v.n ? won(v.n) : ''}"><b>원</b></div><div class="pick" data-cats>${CATS[v.k].map(c => `<button type="button" data-a="cat" data-x="${c}" aria-pressed="${c === v.c}">${c}</button>`).join('')}</div><input name="o" placeholder="내용 (예: 점심 김밥)" aria-label="내용" maxlength="100" autocomplete="off" value="${esc(v.o)}"><div class="row2"><input type="date" name="d" value="${d}" required aria-label="날짜"><select name="p" aria-label="낸 방법">${PAY.map(p => `<option ${p === v.p ? 'selected' : ''}>${p}</option>`).join('')}</select></div><p class="err" role="alert"></p><div class="act">${id ? `<button type="button" class="btn no" data-a="del" data-x="${esc(id)}">지우기</button><button type="button" class="btn" data-a="close">닫기</button>` : ''}<button class="btn go">저장</button></div></form>`;
const limit = m => { const k = [...S.keys()].filter(k => k.startsWith('s|limit|') && k.slice(8) <= m).sort().pop(); return k ? val(k) || 0 : 0; };
function money() {
  let bal = 0, i = 0, o = 0; const every = all('m|' + ym).map(([k, x]) => ({ id: k, d: k.slice(2, 12), v: x.v })).sort((a, b) => a.d.localeCompare(b.d) || a.v.w - b.v.w), rows = every.filter(x => x.v.k !== 'car'), car = every.filter(x => x.v.k === 'car').reverse(), sum = L => L.reduce((t, x) => t + x.v.n, 0), carY = sum(all('m|' + ym.slice(0, 5)).map(([, x]) => x).filter(x => x.v.k === 'car')), like = carLike().length, cat = {}; for (const x of rows) { if (x.v.k === 'in') { i += x.v.n; bal += x.v.n; } else { o += x.v.n; bal -= x.v.n; cat[x.v.c] = (cat[x.v.c] || 0) + x.v.n; } x.bal = bal; }
  const T = today(), cur = ym === T.slice(0, 7), lim = limit(ym), left = lim - o, days = cur ? last(ym) - +T.slice(8) + 1 : 0, pm = mon(ym, -1), upto = cur ? +T.slice(8) : 31, was = all('m|' + pm).filter(([k, x]) => x.v.k === 'out' && +k.slice(10, 12) <= upto).reduce((t, [, x]) => t + x.v.n, 0), mx = Math.max(1, ...Object.values(cat));
  const by = {}; for (const x of rows) (by[x.d] = by[x.d] || []).push(x);
  main.innerHTML = nav(`<button class="btn sp" data-a="lim">한 달 한도${lim ? '' : ' 정하기'}</button>`) + (like ? `<p class="tip"><span>차 비용 같은 것이 용돈에 ${like}건 있어요.</span><button class="btn" data-a="carmv">골라서 옮기기</button></p>` : '') + `<div class="sum"><div>들어온 돈<b class="blue">${won(i)}원</b></div><div>쓴 돈<b class="red">${won(o)}원</b></div><div>남은 돈<b>${i - o < 0 ? '-' : ''}${won(i - o)}원</b></div>${lim ? `<div class="lim"><p>${left >= 0 ? `한도 ${won(lim)}원까지 <strong>${won(left)}원</strong> 남았어요.${days ? ` 하루에 ${won(Math.floor(left / days))}원씩 쓸 수 있어요.` : ''}` : `<strong class="red">한도 ${won(lim)}원을 ${won(left)}원 넘었어요.</strong>`}</p><div class="mt ${left < 0 ? 'o' : ''}"><i data-w="${Math.min(100, o / lim * 100)}"></i></div></div>` : ''}</div>
<div class="two m"><div>${Object.keys(by).length ? `<div class="led">${Object.keys(by).sort().reverse().map(d => { const t = by[d].reduce((s, x) => s + (x.v.k === 'out' ? x.v.n : 0), 0); return `<div class="h"><span>${ko(d)} ${wd(d)}요일</span><span class="num">${t ? '쓴 돈 ' + won(t) + '원' : ''}</span></div>` + by[d].slice().reverse().map(x => `<button type="button" data-a="mv" data-x="${esc(x.id)}"><span class="mut">${esc(x.v.c)}</span><span>${esc(x.v.o || x.v.c)} <small>${esc(x.v.p)}</small></span><b class="${x.v.k === 'in' ? 'blue' : 'red'}">${x.v.k === 'in' ? '+' : '-'}${won(x.v.n)}</b><span class="bal">남은 돈 ${x.bal < 0 ? '-' : ''}${won(x.bal)}</span></button>`).join(''); }).join('')}</div>` : '<p class="box mut">이 달에 적은 것이 아직 없어요. 금액과 분류만 골라 저장하면 여기에 쌓여요.</p>'}${car.length || carY ? `<section class="car"><h3>차에 쓴 돈 <small>용돈에서 빠지지 않아요</small></h3><p>${+ym.slice(5)}월 <strong class="num">${won(sum(car))}원</strong>, ${ym.slice(0, 4)}년 모두 <strong class="num">${won(carY)}원</strong></p>${car.length ? `<div class="led">${car.map(x => `<button type="button" data-a="mv" data-x="${esc(x.id)}"><span class="mut">${esc(x.v.c)}</span><span>${esc(x.v.o || x.v.c)} <small>${esc(x.v.p)}</small></span><b>${won(x.v.n)}</b><span class="bal">${ko(x.d)}</span></button>`).join('')}</div>` : ''}</section>` : ''}</div>
<div class="side"><section class="box">${mForm(MF, ym === day.slice(0, 7) ? day : cur ? T : ym + '-01')}</section>${o ? `<section class="box"><h3>어디에 썼나</h3>${Object.entries(cat).sort((a, b) => b[1] - a[1]).map(([c, n]) => `<div class="cat"><span>${esc(c)}</span><i data-w="${n / mx * 100}"></i><span class="num">${won(n)}원</span></div>`).join('')}${was ? `<p>지난달 ${cur ? '같은 날까지' : '전체'}보다 <strong>${won(o - was)}원 ${o > was ? '더' : '덜'}</strong> 썼어요.</p>` : ''}</section>` : ''}</div></div>`;
  for (const x of main.querySelectorAll('[data-w]')) x.style.width = x.dataset.w + '%';
}

/* ---------- 화면 바꾸기 ---------- */
const VIEW = { calendar, diary, money };
function draw() { if (!DK) return; document.body.classList.toggle('wide', view === 'calendar'); for (const a of document.querySelectorAll('#nav a')) a.hash === '#' + view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); document.title = { calendar: '일정', diary: '일기', money: '용돈' }[view] + ' | 내 수첩'; VIEW[view](); }
function route() { if (!DK) return; const v = location.hash.slice(1); saveAll(); view = VIEW[v] ? v : 'calendar'; draw(); }
let late = false; const typing = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) && document.activeElement.type !== 'checkbox' || dlg.open;
function redraw() { if (typing()) late = true; else { late = false; const y = scrollY; draw(); scrollTo(0, y); } }
addEventListener('focusout', () => setTimeout(() => { if (late && DK && !typing()) { saveAll(); redraw(); } }, 350));
let undo = null, tt = 0; function toast(t, u) { const b = $('#toast'); undo = u; b.innerHTML = `<span>${esc(t)}</span>${u ? '<button type="button" data-a="undo">되돌리기</button>' : '<span></span>'}`; b.hidden = false; clearTimeout(tt); tt = setTimeout(() => b.hidden = true, u ? 8000 : 2200); }
const goDay = d => { saveAll(); day = d; ym = d.slice(0, 7); draw(); };
const down = (name, type, text) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
const csv = r => r.map(x => { let s = String(x ?? ''); if (/^[=+\-@]/.test(s) && isNaN(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }).join(',');
const ACT = {
  retry: () => gate(), forgot() { main.innerHTML = `<div class="lock"><h2>복구 번호로 열기</h2><p>처음에 적어 둔 복구 번호를 넣고 새 비밀번호를 정해요. 써 둔 내용은 그대로예요.</p><form data-f="recover"><label class="f">복구 번호<input name="c" required autocomplete="off"></label>${field('p', '새 비밀번호 (8자 이상)', 'minlength="8" autocomplete="new-password"')}${field('q', '한 번 더', 'minlength="8" autocomplete="new-password"')}<p class="err" role="alert"></p><button class="btn go">새 비밀번호로 열기</button></form><button type="button" class="link" data-a="retry">돌아가기</button></div>`; },
  copy: b => navigator.clipboard.writeText(b.dataset.x).then(() => b.textContent = '복사했어요', () => b.textContent = '번호를 길게 눌러 복사해 주세요'), noted() { const f = after; after = null; f && f(); },
  lock: () => leave(''), close: () => dlg.close(), undo() { undo && undo(); undo = null; $('#toast').hidden = true; draw(); },
  mo(b) { ym = mon(ym, +b.dataset.x); const d = today(); day = d.slice(0, 7) === ym ? d : ym + '-01'; draw(); }, now: () => goDay(today()), day(b) { if (view !== 'calendar') return goDay(b.dataset.x); day = b.dataset.x; for (const x of main.querySelectorAll('.cell')) x.classList.toggle('on', x.dataset.x === day); dayDlg(); }, dd: b => goDay(add(day, +b.dataset.x)),
  tab(b) { const m = ym.slice(0, 5) + p2(b.dataset.x), T = today(); goDay(T.slice(0, 7) === m ? T : m + '-01'); }, go(b) { dlg.close(); ym = day.slice(0, 7); location.hash = b.dataset.x; }, new: () => evForm(), ev: b => { saveAll(); evForm(b.dataset.x); }, mv(b) { const k = b.dataset.x, v = val(k); if (v) { dlg.innerHTML = mForm(v, k.slice(2, 12), k); dlg.showModal(); } },
  del(b) { const k = b.dataset.x, v = val(k); put(k, null); dlg.close(); draw(); toast('지웠어요', () => put(k, v)); },
  chip(b) { saveDiary(); const k = `d|${day}|${b.dataset.n}`; put(k, val(k) === b.dataset.x ? null : b.dataset.x); for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x.dataset.x === val(k)); },
  tick(b) { saveDiary(); const L = val(`d|${day}|todo`).slice(); L[b.dataset.x] = { ...L[b.dataset.x], ok: b.checked ? 1 : 0 }; put(`d|${day}|todo`, L); b.closest('.td').classList.toggle('ok', b.checked); },
  untodo(b) { saveDiary(); const k = `d|${day}|todo`, L = val(k), M = L.filter((_, i) => i !== +b.dataset.x); put(k, M.length ? M : null); draw(); toast('할 일을 지웠어요', () => put(k, L)); },
  kind(b) { const f = b.closest('form'); f.dataset.k = b.value; f.dataset.c = CATS[b.value][0]; for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b); f.querySelector('[data-cats]').innerHTML = CATS[b.value].map(c => `<button type="button" data-a="cat" data-x="${c}" aria-pressed="${c === f.dataset.c}">${c}</button>`).join(''); },
  cat(b) { b.closest('form').dataset.c = b.dataset.x; for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b); },
  lim() { dlg.innerHTML = `<form data-f="limit"><h2>한 달에 쓸 한도</h2><div class="amt"><input name="n" inputmode="numeric" autocomplete="off" aria-label="한도" maxlength="13" value="${limit(ym) ? won(limit(ym)) : ''}"><b>원</b></div><small>다음 달에도 같은 한도가 이어져요. 비우고 저장하면 한도를 없애요.</small><div class="act"><button type="button" class="btn" data-a="close">닫기</button><button class="btn go">저장</button></div></form>`; dlg.showModal(); },
  carmv() { dlg.innerHTML = `<form data-f="carmv"><h2>차 비용으로 옮기기</h2><p>표시한 것만 용돈에서 빼고 '차에 쓴 돈'으로 옮겨요. 지워지지 않아요.</p>${carLike().map(([k, { v }]) => `<label class="pk"><input type="checkbox" name="k" value="${esc(k)}" checked><span>${esc(v.o || v.c)} <small>${ko(k.slice(2, 12))}, ${esc(v.c)}</small></span><b class="num">${won(v.n)}원</b></label>`).join('')}<div class="act"><button type="button" class="btn" data-a="close">닫기</button><button class="btn go">옮기기</button></div></form>`; dlg.showModal(); },
  find() { saveAll(); dlg.innerHTML = `<h2>찾기</h2><p></p><input id="q" type="search" placeholder="일정, 일기, 용돈에서 찾기" aria-label="찾을 말" autocomplete="off"><div class="side" id="qr"></div><div class="act"><button type="button" class="btn" data-a="close">닫기</button></div>`; dlg.showModal(); },
  hit(b) { dlg.close(); const [v, d] = b.dataset.x.split(','); day = d; ym = d.slice(0, 7); if (location.hash === '#' + v) { view = v; draw(); } else location.hash = v; },
  set() { saveAll(); dlg.innerHTML = `<form data-f="repw"><h2>설정</h2><h3>비밀번호 바꾸기</h3>${field('o', '지금 비밀번호', 'autocomplete="current-password"')}${field('p', '새 비밀번호 (8자 이상)', 'minlength="8" autocomplete="new-password"')}${field('q', '한 번 더', 'minlength="8" autocomplete="new-password"')}<small>바꾸면 복구 번호도 새로 나와요.</small><p class="err" role="alert"></p><button class="btn">비밀번호 바꾸기</button><h3>내 컴퓨터에 받아 두기</h3><div class="pick"><button type="button" data-a="xm">용돈 (엑셀용)</button><button type="button" data-a="xe">일정 (엑셀용)</button><button type="button" data-a="xd">일기 (글)</button></div><small>받은 파일은 잠겨 있지 않아요.</small><div class="act"><button type="button" class="btn" data-a="close">닫기</button></div></form>`; dlg.showModal(); },
  xm: () => down('용돈_' + today() + '.csv', 'text/csv', [csv(['날짜', '구분', '분류', '내용', '금액', '낸 방법']), ...all('m|').sort((a, b) => a[0].localeCompare(b[0])).map(([k, { v }]) => csv([k.slice(2, 12), { in: '들어온 돈', out: '쓴 돈', car: '차 비용' }[v.k], v.c, v.o, v.n, v.p]))].join('\r\n')),
  xe: () => down('일정_' + today() + '.csv', 'text/csv', [csv(['시작', '끝', '시각', '일정', '종류', '반복', '메모']), ...all('e|').map(([, { v }]) => v).sort((a, b) => a.a.localeCompare(b.a)).map(v => csv([v.a, v.b, v.h, v.n, CAT[v.c], v.r ? REP[v.r] : '', v.o]))].join('\r\n')),
  xd() { const D = {}; for (const [k, { v }] of all('d|')) (D[k.slice(2, 12)] = D[k.slice(2, 12)] || {})[k.slice(13)] = v; down('일기_' + today() + '.txt', 'text/plain', Object.keys(D).sort().map(d => { const x = D[d]; return [`${d} ${wd(d)}요일 ${[x.mood, x.sky].filter(Boolean).join(', ')}`, x.text, ...(x.todo || []).map(t => (t.ok ? '[v] ' : '[ ] ') + t.n), x.good && '잘한 일, 고마운 일: ' + x.good, x.next && '내일 기억할 것: ' + x.next].filter(Boolean).join('\r\n'); }).join('\r\n\r\n')); }
};
document.addEventListener('click', e => { act = Date.now(); const m = e.target.closest('#nav a'); if (m) { saveAll(); day = today(); ym = day.slice(0, 7); } // 위 메뉴로 들어가면 늘 오늘부터(다른 날에 잘못 적지 않게)
  const b = e.target.closest('[data-a]'); if (b) ACT[b.dataset.a](b); });
document.addEventListener('submit', async e => { e.preventDefault(); const f = e.target, k = f.dataset.f; if (!k || f.dataset.b) return; const er = f.querySelector('.err'), go = f.querySelector('.go,button:not([type])'), slow = /setup|open|recover|repw/.test(k), t = go.textContent; if (er) er.textContent = ''; if (slow) { f.dataset.b = 1; go.disabled = true; go.textContent = '확인하는 중'; } try { await FORM[k](f, m => er && (er.textContent = m)); } catch (x) { console.error(x); if (er) er.textContent = '문제가 생겼어요. 다시 해 주세요.'; } if (slow) { delete f.dataset.b; go.disabled = false; go.textContent = t; } });
let dw = 0; document.addEventListener('input', e => {
  act = Date.now(); const t = e.target; if (t.inputMode === 'numeric') { const n = t.value.replace(/\D/g, '').slice(0, 10); t.value = n ? (+n).toLocaleString('ko-KR') : ''; }
  if (t.closest('.book') && !t.closest('form') && t.type !== 'checkbox') { if (t.tagName === 'TEXTAREA') grow(t); $('#st').textContent = '저장하는 중'; clearTimeout(dw); dw = setTimeout(() => { saveDiary(); say(); }, 600); }
  if (t.id === 'q') { const q = t.value.trim().toLowerCase(), o = []; if (q) for (const [k, { v }] of all('')) { let s, d, w; if (k[0] === 'e') { s = v.n + ' ' + v.o; d = v.a; w = 'calendar'; } else if (k[0] === 'm') { s = v.c + ' ' + v.o + ' ' + won(v.n) + '원'; d = k.slice(2, 12); w = 'money'; } else if (k[0] === 'd') { s = Array.isArray(v) ? v.map(x => x.n).join(', ') : String(v); d = k.slice(2, 12); w = 'diary'; } else continue; const i = s.toLowerCase().indexOf(q); if (i >= 0) o.push({ d, w, s: (i > 20 ? '…' : '') + s.slice(Math.max(0, i - 20), i + 60) }); } o.sort((a, b) => b.d.localeCompare(a.d)); $('#qr').innerHTML = q ? o.slice(0, 60).map(x => `<button type="button" class="li" data-a="hit" data-x="${x.w},${x.d}"><span><b>${esc(x.s)}</b><small>${x.d.slice(0, 4)}년 ${ko(x.d)}</small></span><small>${{ calendar: '일정', diary: '일기', money: '용돈' }[x.w]}</small></button>`).join('') || '<p class="mut">찾은 것이 없어요.</p>' : ''; }
});
document.addEventListener('change', e => { if (e.target.id === 'jump' && e.target.value) goDay(e.target.value); const f = e.target.form; if (f?.dataset.f === 'event' && e.target.name === 'a' && f.b.value < f.a.value) f.b.value = f.a.value; });
document.addEventListener('keydown', () => act = Date.now());
addEventListener('hashchange', () => { const s = location.hash.match(/^#setup-([\w-]+)$/); if (s && !DK) { setup = s[1]; gate(); } else route(); });
document.addEventListener('visibilitychange', () => { if (!DK) return; if (document.hidden) { saveAll(); clearTimeout(timer); push(); } else if (Date.now() - act > 9e5) leave('오래 쓰지 않아 잠갔어요.'); else sync(); });
addEventListener('pagehide', () => { if (DK) { saveAll(); push(); } });
setInterval(() => { if (!DK) return; if (Date.now() - act > 9e5) leave('15분 동안 쓰지 않아 잠갔어요.'); else if (!document.hidden && !dirty.size && Date.now() - act < 3e5) sync(); }, 60000);
let wide = innerWidth > 700; addEventListener('resize', () => { if (innerWidth > 700 !== wide) { wide = !wide; if (DK && view === 'calendar') redraw(); } });
gate();
