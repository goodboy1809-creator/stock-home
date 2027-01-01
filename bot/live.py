# -*- coding: utf-8 -*-
"""실시간 뉴스 알리미. 이 PC 안에서만 열린다(http://127.0.0.1:8788). 뉴스와 시세를 조회만 하고 주문은 하지 않는다. 증권사 키도 쓰지 않는다."""
import concurrent.futures as cf, html, http.server, json, os, re, socket, subprocess, sys, threading, time, traceback, urllib.parse, urllib.request, webbrowser

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import core, newslink as L, room

HOME = "https://goodboy1809-creator.github.io"   # 공개 홈페이지의 'PC 프로그램과 잇기'만 조회를 허락한다
PORT = 8788; REC = os.path.join(HERE, "기록"); CONF = os.path.join(HERE, "설정.json"); TH = os.path.join(HERE, "테마.json"); KRX = os.path.join(HERE, "정규장.json"); QD = [""]; PREV = {}
S = dict(v=0, msg="종목과 테마 목록을 받고 있어요. 처음에는 1~2분 걸려요.", alerts=[], data=b"{}")
C = dict(sound=True, every=False); LOCK = threading.RLock()
try:
    with open(CONF, encoding="utf-8") as f: C.update(json.load(f))
except Exception: pass

TOAST = ("[Windows.UI.Notifications.ToastNotificationManager,Windows.UI.Notifications,ContentType=WindowsRuntime]|Out-Null;"
         "$t=[Windows.UI.Notifications.ToastNotificationManager]::GetTemplateContent([Windows.UI.Notifications.ToastTemplateType]::ToastText02);"
         "$n=$t.GetElementsByTagName('text');$n.Item(0).AppendChild($t.CreateTextNode($env:PB_T))|Out-Null;$n.Item(1).AppendChild($t.CreateTextNode($env:PB_B))|Out-Null;"
         "[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\\WindowsPowerShell\\v1.0\\powershell.exe').Show([Windows.UI.Notifications.ToastNotification]::new($t))")
short = lambda t: re.sub(r"\(.*?\)", "", t).strip()


def notify(title, body, loud=True):
    if os.name != "nt": print("알림:", title, "|", body, flush=True); return
    try: subprocess.Popen(["powershell", "-NoProfile", "-WindowStyle", "Hidden", "-Command", TOAST], env=dict(os.environ, PB_T=title, PB_B=body), creationflags=0x08000000)
    except Exception as x: print("알림 창 오류", repr(x))
    if C["sound"]:
        import winsound
        for f in ((988, 1319) if loud else (659,)): winsound.Beep(f, 170)


def ring(*a): threading.Thread(target=notify, args=a, daemon=True).start()


def wj(p, o):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p + ".tmp", "w", encoding="utf-8") as f: json.dump(o, f, ensure_ascii=False, separators=(",", ":"))
    os.replace(p + ".tmp", p)


def rj(p, d=None):
    try:
        with open(p, encoding="utf-8") as f: return json.load(f)
    except (OSError, ValueError): return d


# ── 받아 오기
def flash(p=1):
    r = core.get(f"https://m.stock.naver.com/front-api/news/category?category=flashnews&pageSize=50&page={p}")
    if not isinstance(r, dict): return None
    return [[x["officeId"] + x["articleId"], x["datetime"][:12], re.sub(r"\s*[-–]?\s*\[MUST KNOW\d*\]", "", html.unescape(x.get("titleFull") or x["title"])).strip(), x["officeName"], f"https://n.news.naver.com/mnews/article/{x['officeId']}/{x['articleId']}"] for x in r.get("result") or []]


def world(p=1):
    r = core.get(f"https://api.stock.naver.com/news/worldNews?page={p}&pageSize=20")
    return [["w" + str(x["aid"]), x["dt"][:12], html.unescape(x["tit"]).strip(), "해외 " + (x.get("ohnm") or ""), f"https://m.stock.naver.com/worldstock/news/{x.get('oid')}/{x['aid']}"] for x in r] if isinstance(r, list) else None


def quotes(ex):
    """(열려 있나, {코드: (이름, 가격, 누적대금 억, 당일 %)})"""
    jobs = [(k, p) for k in ("KOSPI", "KOSDAQ") for p in range(1, 21)]; Q, op, D = {}, 0, {}
    for r in ex.map(lambda a: core.get(f"{core.M}/stocks/marketValue/{a[0]}?page={a[1]}&pageSize=100"), jobs):
        for s in (r or {}).get("stocks", []):
            if s.get("stockEndType") != "stock": continue
            Q[s["itemCode"]] = (s["stockName"], core.num(s["closePrice"]), core.num(s["accumulatedTradingValue"]) / 100, core.num(s["fluctuationsRatio"])); op += s.get("marketStatus") == "OPEN"
            PREV[s["itemCode"]] = core.num(s["closePrice"]) - core.num(s.get("compareToPreviousClosePrice") or 0); d = (s.get("localTradedAt") or "")[:10].replace("-", ""); D[d] = D.get(d, 0) + 1
    if D: QD[0] = max(D, key=D.get)
    return op > 100, Q


def regular(ex, q, k):
    """장이 끝난 뒤 네이버 목록의 가격은 밤 8시 가격이다. 15:30 종가로 바꾼다. 하루치를 한 번만 받아 두고 다시 쓴다."""
    d = QD[0]
    if not d or d == k.strftime("%Y%m%d") and k.hour * 60 + k.minute < 932: return q
    x = rj(KRX, {})
    if x.get("day") != d:
        def one(c):
            b = [y for y in core.get(f"{core.API}/item/{c}/minute?startDateTime={d}1500&endDateTime={d}1530") or [] if y["localDateTime"][:8] == d]
            return b[-1]["currentPrice"] if b else None
        C = [c for c, v in q.items() if v[2] > 0]; big = cf.ThreadPoolExecutor(24); P = {c: p for c, p in zip(C, big.map(one, C)) if p}; big.shutdown()
        if len(P) < .9 * len(C): return q
        x = dict(day=d, p=P); wj(KRX, x)
    P = x["p"]; return {c: (v[0], P[c], v[2], P[c] / PREV[c] * 100 - 100) if P.get(c) and PREV.get(c, 0) > 0 else v for c, v in q.items()}


def bars(c, n=90):
    try:
        t = urllib.request.urlopen(urllib.request.Request(f"https://fchart.stock.naver.com/sise.nhn?symbol={c}&timeframe=day&count={n}&requestType=0", headers=core.UA), timeout=10).read().decode("euc-kr", "ignore")
        return [[x[0]] + [core.num(v) for v in x[1:6]] for x in (m.split("|") for m in re.findall(r'data="([^"]+)"', t))]
    except Exception: return []


def trend(b, today, k20):
    """어제까지 일봉으로 본 힘: 우상향인가, 힘 기준(하루 변동폭 5%, 하루 대금 50억, 코스피보다 5%p 강함)을 넘나"""
    b = [x for x in b if x[0] < today]
    if len(b) < 75: return "상장한 지 얼마 안 됨"
    c = [x[4] for x in b]; m = lambda n, k=0: sum(c[len(c) - n - k:len(c) - k]) / n
    up = c[-1] > m(20) > m(60) and m(20) > m(20, 5) and m(60) > m(60, 10)
    rg = sum((b[-i][2] - b[-i][3]) / b[-i - 1][4] for i in range(1, 21)) * 5; val = sum(x[4] * x[5] for x in b[-20:]) / 2e9; rs = c[-1] / c[-21] * 100 - 100 - k20
    if up and rg >= 5 and val >= 50 and rs >= 5: return "힘 있는 우상향"
    return "우상향, 힘은 부족" if up else "우상향 아님"


class App:
    def __init__(self):
        self.ex = cf.ThreadPoolExecutor(8); self.q = {}; self.open = False; self.tr = {}; self.busy = set(); self.day = None; self.k20 = 0; self.room = None; self.lag = []
        self.us = [(o["n"], re.compile(o["rx"]), o["cs"]) for o in rj(os.path.join(HERE, "미국.json"), [])]

    def abroad(self, t):
        """미국 회사의 큰 소식이면 국내 거래처를 잇는다"""
        if not re.search(r"급등|폭등|승소|승인|수주|계약|인수|합병|최대|어닝|호실적|증설|투자|공급|공개|출시|상향", t) or "유출" in t or L.BADC.search(t) or L.SKIP.search(t): return None
        for n, r, cs in self.us:
            if r.search(t): return n, cs
        return None

    def boot(self):
        self.day = core.kst().strftime("%Y%m%d"); self.open, self.q = quotes(self.ex)
        if not self.open: self.q = regular(self.ex, self.q, core.kst())
        if len(self.q) < 2000: raise RuntimeError("종목 목록을 다 못 받았어요")
        x = rj(TH, {})
        if x.get("day") != self.day or len(x.get("memb", {})) < 150:
            memb = {}
            for c, ns in core.themes(self.ex).items():
                for n in ns: memb.setdefault(n, []).append(c)
            if len(memb) >= 150: x = dict(day=self.day, memb=memb); wj(TH, x)
            elif not x.get("memb"): raise RuntimeError("테마 목록을 못 받았어요")
        k = [b[4] for b in bars("KOSPI", 40) if b[0] < self.day]; self.k20 = k[-1] / k[-21] * 100 - 100 if len(k) > 20 else 0
        self.room = room.Room({c: v[0] for c, v in self.q.items()}, x["memb"]); self.tr = {}; old = rj(os.path.join(REC, self.day + ".json"), {}); S["alerts"] = old.get("alerts", [])
        last = max((b[0] for b in bars("KOSPI", 5) if b[0] < self.day), default="")      # 앞 거래일 장이 끝난 뒤부터 모아 둔 뉴스(연휴 동안 것 포함)
        self.raw = {x[0]: x for f in sorted(os.listdir(REC) if os.path.isdir(REC) else []) if last and last + ".json" <= f <= self.day + ".json" for x in rj(os.path.join(REC, f), {}).get("raw", []) if x[1] > last + "1530"}
        self.room.feed(list(self.raw.values()), self.abroad)
        for i in range(1, 9):
            n = flash(i)
            if not n: break
            self.raw.update((x[0], x) for x in n if x[1] > last + "1530"); self.room.feed([x for x in n if x[1] > last + "1530"], self.abroad)
        for i in range(1, 6): w = world(i) or []; self.raw.update((x[0], x) for x in w); self.room.feed(w, self.abroad)

    def news(self, k):
        n = flash(); w = world() if k % 4 == 0 else []
        with LOCK:
            new = self.room.feed((n or []) + (w or []), self.abroad)
            self.raw.update((x[0], x) for x in (n or []) + (w or [])); now = core.kst()
            for x in new:
                x["seen"] = now.strftime("%H:%M:%S")
                if C["every"] and not x["bad"] and x["t"] >= (now - core.dt.timedelta(minutes=10)).strftime("%Y%m%d%H%M"): ring("새 재료 " + (short(x["th"][0]) if x["th"] else self.room.nm.get(x["cs"][0], "")), x["ti"][:90], False)
        return n is not None, len(new)

    def price(self):
        self.open, q = quotes(self.ex)
        if len(q) < 1500: return False
        k = core.kst(); q = q if self.open else regular(self.ex, q, k); self.q = q; m = k.hour * 60 + k.minute
        if not (self.open and k.weekday() < 5 and 540 <= m <= 930): return True
        snap = {c: v[1:] for c, v in q.items()}
        with LOCK:
            R = self.room
            for x in R.news.values():
                if x and "m0" not in x:
                    t = int(x["t"][8:10]) * 60 + int(x["t"][10:12]); today = x["t"][:8] == self.day
                    if R.m is None and m <= 606 and not (today and t >= 545) or today and t >= m - 3: R.mark(x, m, snap)       # 개장 전 뉴스와 방금 뉴스만 견준다
                    else: x["m0"] = None
            for a in R.tick(m, snap, k.strftime("%H:%M")):
                a["px"] = {c: q[c][1] for c in a["cs"] if c in q}; a["cn"] = [q[c][0] for c in a["cs"] if c in q]; S["alerts"].append(a)
                h = (short(a["th"]) + f" {a['n']}종목" if a["th"] else a["cn"][0]) + (" 뉴스에 돈이 붙었어요" if a["kind"] == "뉴스" else " 같이 오르고 있어요")
                if m < 921: ring("🔔 " + h, ", ".join(a["cn"][:4]) + (" | " + a["ti"] if a["ti"] else ""))
                print(a["at"], h, a["cn"][:4], a["ti"], flush=True)
        return True

    def tag(self, cs):
        """화면에 나온 종목의 힘(하루 한 번)"""
        for c in cs:
            if c not in self.tr and c not in self.busy and len(self.busy) < 40:
                self.busy.add(c)
                def job(c=c):
                    b = bars(c)
                    if b: self.tr[c] = trend(b, self.day, self.k20)
                    self.busy.discard(c)
                self.ex.submit(job)

    def view(self, cap=150):
        q, R = self.q, self.room; need = []
        def one(c, p0=None):
            v = q.get(c); need.append(c)
            return dict(c=c, n=v[0], d=round(v[3], 1), v=round(v[2]), s=round(v[1] / p0 * 100 - 100, 1) if p0 else None, p=p0, tr=self.tr.get(c, "")) if v else None
        up = lambda n: sum(q[c][3] >= 3 for c in R.memb.get(n, []) if c in q)
        A = [dict(at=a["at"], kind=a["kind"], th=short(a["th"] or ""), n=a["n"], all=a["all"], ti=a["ti"], url=a["url"], nt=a["nt"], cs=[x for c in a["cs"] for x in [one(c, a["px"].get(c))] if x]) for a in reversed(S["alerts"][-40:])]
        N = []
        for x in sorted((x for x in R.news.values() if x), key=lambda x: x["t"], reverse=True)[:cap]:
            th = sorted(x["th"], key=lambda n: -up(n))[:3]; cs = x["cs"][:5]; p0 = x.get("p0") or {}
            if th and len(cs) < 4: cs = cs + [c for c in sorted((c for c in R.memb.get(th[0], []) if c in q and c not in cs), key=lambda c: -q[c][3] if q[c][2] >= 10 else 99)[:4 - len(cs)]]
            N.append(dict(t=x["t"], seen=x.get("seen", ""), ti=x["ti"], src=x["src"], url=x["url"], bad=x["bad"], st=x["st"] or ("보는 중" if x.get("m0") is not None and self.open else ""), us=x.get("us", ""), own=len(x["cs"]), th=[dict(n=short(n), up=up(n), all=len(R.memb.get(n, []))) for n in th], cs=[y for c in cs for y in [one(c, p0.get(c))] if y]))
        self.tag(list(dict.fromkeys(need))[:120]); return dict(day=self.day, qd=QD[0] or self.day, at=core.kst().strftime("%H:%M:%S"), open=self.open, alerts=A, news=N)

    def save(self):
        with LOCK: v = self.view(); raw = [dict(a) for a in S["alerts"]]
        S["data"] = json.dumps(v, ensure_ascii=False, separators=(",", ":")).encode(); S["v"] += 1
        wj(os.path.join(REC, self.day + ".json"), dict(alerts=raw, view=v, raw=[x for x in self.raw.values() if x[1][:8] == self.day]))


def loop():
    a, k, tq = None, 0, 0
    while True:
        t0 = time.time()
        try:
            if a is None or a.day != core.kst().strftime("%Y%m%d"): a = App(); a.boot(); k = 0; tq = 0
            ok, _ = a.news(k); h = core.kst().hour
            if time.time() - tq >= (25 if a.open or h == 8 or h == 9 else 180): a.price(); tq = time.time()
            a.save(); at = core.kst().strftime("%H:%M:%S")
            S["msg"] = (f"{at} 확인 · " + ("장이 열려 있어요. 뉴스는 15초, 시세는 30초쯤마다 봐요." if a.open else "장이 닫혀 있어요. 뉴스는 계속 모으고, 돈이 붙는지는 장이 열리면 봐요.")) if ok else f"{at} 뉴스를 못 받았어요. 다시 시도하고 있어요."
        except Exception as x:
            traceback.print_exc(); S["msg"] = f"자료를 못 받았어요. 다시 시도하고 있어요. ({x})"
            if a and not a.room: a = None
        k += 1; time.sleep(max(3, 15 - (time.time() - t0)))


class H(http.server.BaseHTTPRequestHandler):
    def ok(self): return self.headers.get("Host", "") in (f"127.0.0.1:{PORT}", f"localhost:{PORT}")

    def out(self, b, t="application/json", code=200):
        self.send_response(code); self.send_header("Content-Type", t + "; charset=utf-8"); self.send_header("Content-Length", str(len(b))); self.send_header("Cache-Control", "no-store"); self.cors(); self.end_headers(); self.wfile.write(b)

    def cors(self):
        if self.command != "POST" and self.headers.get("Origin") == HOME:
            for k, v in (("Access-Control-Allow-Origin", HOME), ("Access-Control-Allow-Private-Network", "true"), ("Vary", "Origin")): self.send_header(k, v)

    def do_OPTIONS(self): self.out(b"", code=204 if self.ok() and self.headers.get("Origin") == HOME else 403)

    def do_GET(self):
        if not self.ok(): return self.out(b"{}", code=403)
        p, _, qs = self.path.partition("?"); q = dict(urllib.parse.parse_qsl(qs))
        if p == "/":
            with open(os.path.join(HERE, "live.html"), "rb") as f: return self.out(f.read(), "text/html")
        if p == "/data": return self.out(S["data"])
        if p == "/state": return self.out(json.dumps(dict(v=S["v"], msg=S["msg"], n=len(S["alerts"]), days=sorted((f[:8] for f in os.listdir(REC) if re.fullmatch(r"\d{8}\.json", f)), reverse=True)[:60] if os.path.isdir(REC) else [], **C), ensure_ascii=False).encode())
        if p == "/day" and re.fullmatch(r"\d{8}", q.get("d", "")):
            o = rj(os.path.join(REC, q["d"] + ".json"))
            if o: return self.out(json.dumps(o["view"], ensure_ascii=False).encode())
        self.out(b"{}", code=404)

    def do_POST(self):
        if not self.ok() or self.headers.get("X-PB") != "1": return self.out(b"{}", code=403)
        q = dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(self.path).query))
        for k in ("sound", "every"):
            if k in q: C[k] = q[k] == "1"
        wj(CONF, C)
        if "test" in q: ring("🔔 뉴스 알림 시험", "뉴스에 돈이 붙으면 이렇게 알려 드려요.")
        self.out(b"{}")

    def log_message(self, *a): pass


if __name__ == "__main__":
    try: sys.stdout.reconfigure(encoding="utf-8")
    except Exception: pass
    url = f"http://127.0.0.1:{PORT}/"
    with socket.socket() as s:
        if s.connect_ex(("127.0.0.1", PORT)) == 0: print("이미 켜져 있어요."); webbrowser.open(url); sys.exit()
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), H); threading.Thread(target=loop, daemon=True).start()
    print("실시간 뉴스 알리미:", url, "\n이 창을 닫으면 꺼져요. 작게 내려 두세요.", flush=True)
    if "--no-browser" not in sys.argv: webbrowser.open(url)
    try: srv.serve_forever()
    except KeyboardInterrupt: pass
