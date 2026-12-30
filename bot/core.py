# -*- coding: utf-8 -*-
"""네이버에서 분봉·지수·테마·기사를 받아 눌림목 종목 목록을 만든다(조회만 한다. 주문 기능 없음, 개인 정보·키 없음).
PC 실시간 화면(live.py)과 홈 메뉴(tools/intraday_pullback.py)가 같이 쓴다."""
import concurrent.futures as cf, datetime as dt, html, json, os, sys, time, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import engine as G, material as MT

UA = {"User-Agent": "Mozilla/5.0"}
M = "https://m.stock.naver.com/api"
API = "https://api.stock.naver.com/chart/domestic"
MAX_DD = 6.0                        # 6% 넘게 밀린 것은 과거 두 자료에서 모두 나빴다
T0, T1 = 558, 880                   # 자리 찾는 시간 09:18 ~ 14:40


def get(u, tries=2):
    for i in range(tries):
        try:
            return json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=12).read().decode("utf-8", "ignore"))
        except Exception:
            time.sleep(.2 * (i + 1))
    return None


def kst():
    return dt.datetime.now(dt.timezone.utc).replace(tzinfo=None) + dt.timedelta(hours=9)


def num(x):
    try:
        return float(str(x).replace(",", ""))
    except ValueError:
        return 0.0


def minutes(kind, code, d0, d1):
    """kind item|index → {날짜: [(분, 시, 고, 저, 종, 거래량)]} 정규장만"""
    out = {}
    for x in get(f"{API}/{kind}/{code}/minute?startDateTime={d0}0900&endDateTime={d1}1530") or []:
        t = x["localDateTime"]; m = int(t[8:10]) * 60 + int(t[10:12])
        if G.OPEN <= m <= G.CLOSE:
            out.setdefault(t[:8], []).append((m, x["openPrice"], x["highPrice"], x["lowPrice"], x["currentPrice"], x["accumulatedTradingVolume"]))
    return {d: sorted(b) for d, b in out.items()}


def risers(lo=2.0):
    """지금 lo% 넘게 오른 주식 {코드: (이름, 시장, 등락률, 거래대금 억)}"""
    out = {}
    for mk in ("KOSPI", "KOSDAQ"):
        for p in range(1, 9):
            S = (get(f"{M}/stocks/up/{mk}?page={p}&pageSize=100") or {}).get("stocks") or []
            for x in S:
                if x.get("stockEndType") == "stock" and num(x["fluctuationsRatio"]) >= lo:
                    out[x["itemCode"]] = (x["stockName"], mk, num(x["fluctuationsRatio"]), num(x["accumulatedTradingValue"]) / 100)
            if not S or num(S[-1]["fluctuationsRatio"]) < lo:
                break
    return out


def themes(ex):
    """{코드: [테마 이름]}. 하루에 한 번만 받는다."""
    T = [t for p in (1, 2, 3) for t in (get(f"{M}/stocks/theme?page={p}&pageSize=100") or {}).get("groups", [])]

    def mem(t):
        js, out = get(f"{M}/stocks/theme/{t['no']}?page=1&pageSize=100") or {}, set()

        def walk(o):
            if isinstance(o, dict):
                if o.get("itemCode"): out.add(o["itemCode"])
                for v in o.values(): walk(v)
            elif isinstance(o, list):
                for v in o: walk(v)
        walk(js)
        return t["name"], out
    R = {}
    for n, cs in ex.map(mem, T):
        if len(cs) <= 60 and "신규상장" not in n and "지수" not in n:      # 너무 넓은 묶음은 재료로 보지 않는다
            for c in cs: R.setdefault(c, []).append(n)
    return R


def news(code, since=None):
    """기사와 공시 제목. since(YYYYMMDD)를 주면 그날까지 여러 쪽을 넘겨 본다(날짜별 보기)."""
    un = html.unescape; N, D = [], []
    for p in range(1, 9 if since else 2):
        L = [(i["datetime"], un(i["titleFull"]), i.get("mobileNewsUrl", "")) for g in get(f"{M}/news/stock/{code}?pageSize=20&page={p}") or [] for i in g["items"]]
        N += L
        if not L or (since and L[-1][0] < since): break
    for p in range(1, 4 if since else 2):
        L = [(x["datetime"].translate({45: None, 84: None, 58: None})[:12], un(x["title"]), "") for x in get(f"{M}/stock/{code}/disclosure?pageSize=20&page={p}") or []]
        D += L
        if not L or (since and L[-1][0] < since): break
    return N, D


def theme_only(ck, m):
    """재료 하나만 빼고 다 맞고, 같은 테마가 함께 오르는 경우"""
    return m["g"] == "C" and not m["bad"] and all(v for k, v in ck.items() if k != "mat")


class Scanner:
    def __init__(self, threads=10, minval=30, log=None):
        self.ex = cf.ThreadPoolExecutor(threads); self.minval = minval
        self.names, self.hist, self.news_, self.events, self.done, self.idx, self.theme = {}, {}, {}, {}, {}, {}, None
        self.day = None; self.today = {}; self.log = log or (lambda *a: None)

    def load(self, now=None, extra=None):
        """새 분봉을 받는다. now=(날짜, 분)이 없으면 지금."""
        k = kst(); self.clock = now or (k.strftime("%Y%m%d"), k.hour * 60 + k.minute - (1 if k.second < 6 else 0))
        d1 = self.clock[0]; d0 = (dt.datetime.strptime(d1, "%Y%m%d") - dt.timedelta(days=12)).strftime("%Y%m%d")
        for i in ("KOSPI", "KOSDAQ"):
            new = minutes("index", i, d0 if i not in self.idx else d1, d1)
            if new: self.idx.setdefault(i, {}).update(new)
        if len(self.idx) < 2: return False
        day = max(self.idx["KOSDAQ"])
        if day != self.day:
            self.day = day; self.hist, self.events, self.done, self.news_, self.today = {}, {}, {}, {}, {}
        if self.theme is None:
            self.log("테마 목록을 받고 있어요."); self.theme = themes(self.ex)
        R = dict(risers(), **(extra or {})); self.names.update(R)
        want = {c for c, x in R.items() if x[3] >= self.minval} | set(self.today)
        need = [c for c in want if c not in self.hist]

        def full(c):
            return c, minutes("item", c, d0, day)
        for c, o in self.ex.map(full, need):
            if day in o and len(o) > 1:
                self.today[c] = o.pop(day); self.hist[c] = sorted(o.items())
        if d1 == day and G.OPEN <= self.clock[1] <= G.CLOSE + 2:
            for c, o in self.ex.map(lambda c: (c, minutes("item", c, day, day)), [c for c in self.today if c not in need]):
                if day in o: self.today[c] = o[day]
        return True

    # ---- 판정
    def now(self):
        return min(self.clock[1], G.CLOSE) if self.clock[0] == self.day else G.CLOSE

    def pc(self, c):
        return self.hist[c][-1][1][-1][4]

    def frames(self, c, t, keep=False):
        mk = self.names[c][1]; out = {}
        for n in G.FRAMES:
            s = self.old_bars(c, n) + G.ended(G.group([(self.day, self.today[c])], n), n, self.day, t)
            out[n] = G.frame(s, self.index_bars(mk, n, t))
            if keep: out[n]["b"] = self.old_bars(c, n) + G.group([(self.day, [b for b in self.today[c] if b[0] < max(t, 541)])], n)
        return out

    def old_bars(self, c, n):
        """지난 날들의 n분봉. 하루 동안 바뀌지 않아 한 번만 만든다. 지표에 쓰는 만큼(최근 150봉)만 둔다."""
        k = (self.day, c, n); C = self.__dict__.setdefault("_old", {})
        if k not in C: C[k] = G.group(self.hist[c], n)[-150:]
        return C[k]

    def index_bars(self, mk, n, t):
        key = (mk, n, len(self.idx[mk].get(self.day, [])), self.day)
        if getattr(self, "_ix", {}).get((mk, n), (0,))[0] != key:
            self._ix = getattr(self, "_ix", {}); self._ix[mk, n] = (key, G.group(sorted(self.idx[mk].items()), n))
        return G.ended(self._ix[mk, n][1], n, self.day, t)

    def co_theme(self, c, t):
        """그 시각에 같은 테마에서 5% 넘게 오른 종목이 가장 많은 테마 (이름, 종목 수)"""
        if getattr(self, "_up", (None,))[0] != (self.day, t):
            up = set()
            for k, b in self.today.items():
                q = [x for x in b if x[0] < t]
                if q and q[-1][4] >= self.pc(k) * 1.05: up.add(k)
            cnt = {}
            for k in up:
                for n in self.theme.get(k, []): cnt[n] = cnt.get(n, 0) + 1
            self._up = ((self.day, t), cnt)
        L = [(self._up[1].get(n, 0), n) for n in self.theme.get(c, [])]
        return (max(L)[1], max(L)[0]) if L else None

    def material(self, c, t):
        old = self.news_.get(c)
        if not old or time.time() - old[0] > 180 and not getattr(self, "past", False):
            self.news_[c] = old = (time.time(), news(c))
        return MT.judge(self.names[c][0], *old[1], self.hist[c][-1][0] + "1530", f"{self.day}{t // 60:02d}{t % 60:02d}", self.co_theme(c, t))

    def full_check(self, c, t, r):
        """모양이 맞은 자리에 재료·시장·상대강도까지 붙인다."""
        f = self.frames(c, t); m = self.material(c, t)
        mu = sum(f[n]["mup"] for n in G.FRAMES); rs = sum((f[n]["rs"] or 0) > 0 for n in G.FRAMES)
        ck = dict(r["ck"], small=r["dd"] < MAX_DD, mat=m["g"] in ("A", "B") and not m["bad"], mkt=mu >= 3, rs=rs >= 3)
        return ck, f, m, mu, rs

    def scan(self):
        """새로 끝난 3분봉까지 자리를 찾는다. 새로 생긴 '모두 맞음' 자리를 돌려준다."""
        T = min(G.OPEN + (self.now() - G.OPEN) // 3 * 3, T1); fresh = []
        for c in list(self.today):
            for t in range(self.done.get(c, T0 - 3) + 3, T + 1, 3):
                self.done[c] = t
                r = G.pullback(self.day, self.today[c], self.pc(c), t)
                if not r or r["state"] != "ready" or r["dd"] >= MAX_DD: continue
                E = self.events.setdefault(c, [])
                if E and t - E[-1]["t"] < 30 and (E[-1]["ok"] or E[-1]["th"] or t - E[-1]["t"] < 9): continue      # 같은 자리 되풀이 방지
                ck, f, m, mu, rs = self.full_check(c, t, r)
                q = [b for b in self.today[c] if b[0] >= t]
                e = dict(t=t, px=q[0][1] if q else r["cur"], stop=r["stop"], target=r["target"], ok=all(ck.values()), th=theme_only(ck, m), ck=ck, mat=m, mu=mu, rs=rs)
                E.append(e)
                if e["ok"] or e["th"]: fresh.append((c, e))
        for c, E in self.events.items():
            for e in E:
                s = G.simulate(self.today[c], e["t"], e["stop"], e["target"], entry=e["px"])
                over = bool(s) and (s[1] != "시간" or self.now() >= G.LAST_EXIT)
                e["ret"], e["why"] = (round(s[0], 2), s[1] if over else "진행 중") if s else (None, "")
        return fresh

    def market(self):
        out = {}
        for i in ("KOSPI", "KOSDAQ"):
            D = sorted(self.idx[i].items()); b = [x for x in D[-1][1] if x[0] <= self.now()]; pv = D[-2][1][-1][4]
            f = {}
            for n in G.FRAMES:
                x = self.index_bars(i, n, self.now()); c = [y[5] for y in x]
                f[n] = dict(up=c[-1] > (G.ma(c, 20) or 1e9), ang=G.angle(x), rsi=G.rsi(c[-120:]))
            out[i] = dict(px=b[-1][4], chg=(b[-1][4] / pv - 1) * 100, f=f)
        return out

    def rows(self, limit=40, full=True):
        """화면용 목록. st: ok(모두 맞음) theme(재료가 테마뿐) part(모양만) wait(눌리는 중) fail(평균단가 아래)"""
        t = G.OPEN + (self.now() - G.OPEN) // 3 * 3; out = []
        for c in self.today:
            r = G.pullback(self.day, self.today[c], self.pc(c), t); E = self.events.get(c, [])
            if not r or (r["state"] == "none" and not E): continue
            live = r["state"] == "ready" and r["dd"] < MAX_DD
            out.append([c, r, "part" if live else r["state"]])
        rank = {"part": 0, "wait": 1, "none": 2, "fail": 3, "ready": 1}
        out.sort(key=lambda x: (-max([2 * e["ok"] + e["th"] for e in self.events.get(x[0], [])] or [0]), rank[x[2]], -x[1]["val"]))
        L = []
        for c, r, st in out[:limit]:
            ck, f, m, mu, rs = self.full_check(c, t, r)
            if full:
                for n, g in self.frames(c, t, True).items(): f[n]["b"] = [[int(b[0]), b[1]] + b[2:] for b in g["b"]][-{3: 130, 5: 110, 15: 80, 30: 80}[n]:]
            if st == "part": st = "ok" if all(ck.values()) else "theme" if theme_only(ck, m) else "part"
            L.append(dict(c=c, n=self.names[c][0], mk=self.names[c][1], pc=self.pc(c), st="wait" if st == "ready" else st, ck=ck, m=m, mu=mu, rs=rs, th=self.theme.get(c, [])[:2],
                          f=f, ev=self.events.get(c, []), **{k: r[k] for k in ("H", "hmin", "cur", "dd", "vwap", "val", "volr", "chg", "stop", "target")}))
        return L

    def snapshot(self, limit=40, full=True):
        t = self.now()
        return dict(day=self.day, t=t, at=kst().strftime("%H:%M:%S"), open=self.clock[0] == self.day and G.OPEN <= self.clock[1] < G.CLOSE, market=self.market(), rows=self.rows(limit, full), n=len(self.today))


def clean(o):
    """json 크기를 줄이려고 소수를 줄인다."""
    if isinstance(o, float): return int(o) if o == int(o) else round(o, 2)
    if isinstance(o, dict): return {k: clean(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)): return [clean(v) for v in o]
    return o


def day_high(ex, lo=4.0, minval=30):
    """장이 끝난 뒤 기록용: 그날 고가가 lo% 넘게 올랐던 종목 모두. 나중에 떨어진 종목도 넣어야 성적이 부풀지 않는다."""
    import re
    A = {}
    for mk, S in ex.map(lambda a: (a[0], (get(f"{M}/stocks/marketValue/{a[0]}?page={a[1]}&pageSize=100") or {}).get("stocks") or []), [(m, p) for m in ("KOSPI", "KOSDAQ") for p in range(1, 22)]):
        for x in S:
            v = num(x["accumulatedTradingValue"]) / 100
            if x.get("stockEndType") == "stock" and v >= minval: A[x["itemCode"]] = (x["stockName"], mk, num(x["fluctuationsRatio"]), v)

    def hi(c):
        try:
            s = urllib.request.urlopen(urllib.request.Request(f"https://fchart.stock.naver.com/sise.nhn?symbol={c}&timeframe=day&count=2&requestType=0", headers=UA), timeout=12).read().decode("euc-kr", "ignore")
            a, b = [[float(z) for z in x.split("|")[1:5]] for x in re.findall(r'data="([^"]+)"', s)][-2:]
            return c, b[1] >= a[3] * (1 + lo / 100)
        except Exception:
            return c, A[c][2] >= lo
    return {c: A[c] for c, ok in ex.map(hi, A) if ok}
