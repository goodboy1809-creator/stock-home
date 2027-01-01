# -*- coding: utf-8 -*-
"""홈페이지 '실시간 뉴스' 자료 만들기. PC 프로그램(live.py)과 같은 판정(room.py)을 쓰되, 켜 둘 필요 없이 한 번 돌 때마다 오늘 9시부터 지금까지를 1분 시세로 다시 본다.
사용: python3 home_feed.py <저장 폴더>     → <폴더>/YYYYMMDD.json, index.json(날짜 목록), raw.json(앞 거래일 장 끝난 뒤 뉴스), 테마.json
조회만 한다. 주문 기능, 증권사 키, 개인 정보 없음. 날짜 파일은 지우지 않는다. 화면이 1분마다 받는 날짜 파일은 가장 새 90건만(가볍게), 그날 전부는 all/."""
import datetime as dt, json, os, re, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import core, live, room

OUT = sys.argv[1]; NOW = core.kst(); DAY = NOW.strftime("%Y%m%d"); T = NOW.strftime("%Y%m%d%H%M"); KEEP = 90
p = lambda n: os.path.join(OUT, n)


def index():
    D = sorted((f[:8] for f in os.listdir(OUT) if re.fullmatch(r"\d{8}\.json", f)), reverse=True); live.wj(p("index.json"), dict(days=D, at=T))


def whole(news, X):
    """그날 나온 뉴스를 하나도 빼지 않고 all/YYYYMMDD.json 에 쌓는다(1/2 사용자 "급뉴스나오는것은 노트형식으로 보존"). news 종목에 이어진 것, rest 이어지지 않은 것.
    한 번 적힌 뉴스는 지우지 않는다. 지난날 뉴스를 뒤늦게 받으면 그때 등락률을 모르므로 종목 이름만 남긴다."""
    os.makedirs(p("all"), exist_ok=True); by = {}
    for r in X:
        if r[1] <= T: by.setdefault(r[1][:8], ({}, {}))[1][r[4]] = [r[1], r[2], r[3], r[4]]
    for z in news:
        if z["t"][:8] in by: by[z["t"][:8]][0][z["url"]] = z
    for d, (n, r) in by.items():
        f = p(os.path.join("all", d + ".json")); o = live.rj(f, {}); had = {z["url"]: z for z in o.get("news", [])}
        if d != DAY:
            for u, z in n.items():
                if u not in had: z = dict(z, st="", th=[dict(n=t["n"]) for t in z["th"]], cs=[dict(c=c["c"], n=c["n"]) for c in z["cs"][:z["own"] or 3]]); had[u] = z
            n = had
        else: n = {**had, **n}
        r = {**{x[3]: x for x in o.get("rest", [])}, **r}; q = lambda L, k: sorted(L, key=k, reverse=True)
        w = dict(day=d, ts=T, news=q(n.values(), lambda z: z["t"]), rest=q((x for u, x in r.items() if u not in n), lambda x: x[0]))
        if {**w, "ts": 0} != {**o, "ts": 0}: live.wj(f, w)


def main():
    t0 = time.time(); os.makedirs(OUT, exist_ok=True); live.TH = p("테마.json"); live.KRX = p("정규장.json"); live.REC = p("없음")
    a = live.App(); a.day = DAY; a.open, a.q = live.quotes(a.ex)
    if len(a.q) < 2000: raise SystemExit("종목 목록을 다 못 받음: 그대로 둠")
    if not a.open: a.q = live.regular(a.ex, a.q, NOW)
    x = live.rj(live.TH, {})
    if x.get("day") != DAY or len(x.get("memb", {})) < 150:
        memb = {}
        for c, ns in core.themes(a.ex).items():
            for n in ns: memb.setdefault(n, []).append(c)
        if len(memb) >= 150: x = dict(day=DAY, memb={n: sorted(cs) for n, cs in sorted(memb.items())}); live.wj(live.TH, x)
        elif not x.get("memb"): raise SystemExit("테마 목록을 못 받음")
    K = live.bars("KOSPI", 40); k = [b[4] for b in K if b[0] < DAY]; a.k20 = k[-1] / k[-21] * 100 - 100 if len(k) > 20 else 0
    last = max((b[0] for b in K if b[0] < DAY), default=""); traded = bool(K) and K[-1][0] == DAY
    if not last: raise SystemExit("지수를 못 받음: 그대로 둠")
    raw = {r[0]: r for r in live.rj(p("raw.json"), []) if r[1] > last + "1530"}; got = 0
    for i in range(1, 13):
        n = live.flash(i)
        if not n: break
        got += len(n); raw.update((r[0], r) for r in n if r[1] > last + "1530")
        if n[-1][1] <= last + "1530": break
    if not got: raise SystemExit("속보를 못 받음: 그대로 둠")
    for i in range(1, 6): raw.update((r[0], r) for r in live.world(i) or [] if r[1] > last + "1530")
    X0 = sorted(raw.values(), key=lambda r: r[1])
    R = a.room = room.Room({c: v[0] for c, v in a.q.items()}, x["memb"]); live.S["alerts"] = []; N = sorted((r for r in raw.values() if r[1] <= T), key=lambda r: r[1])
    end = min(930, NOW.hour * 60 + NOW.minute - 1); m0 = None
    if traded and end >= 546:
        C = [c for c, v in a.q.items() if v[3] >= 1 and v[2] >= 5]                # 지금 1% 넘게 오르고 5억 넘게 거래된 종목만 1분 시세를 본다
        live.PREV.update({c: a.q[c][1] / (1 + a.q[c][3] / 100) for c in C if not live.PREV.get(c)}); B = dict(zip(C, a.ex.map(lambda c: (core.minutes("item", c, DAY, DAY) or {}).get(DAY, []), C))); P = {}
        for c, b in B.items():
            if not b: continue
            by = {y[0]: y for y in b}; prev = live.PREV[c]; px, cum, S = b[0][1], 0, {}
            for m in range(540, end + 1):
                y = by.get(m)
                if y: px = y[4]; cum += y[4] * y[5] / 1e8
                S[m] = (px, cum, px / prev * 100 - 100)
            P[c] = S
        if P: m0 = min(min(y[0] for y in b) for b in B.values() if b)             # 새해 첫날처럼 10시에 여는 날은 10시부터
        i = 0
        for m in range(m0 or end + 1, end + 1):
            s = f"{DAY}{m // 60:02d}{m % 60:02d}"; new = []
            while i < len(N) and N[i][1] <= s: new.append(N[i]); i += 1
            snap = {c: S[m] for c, S in P.items()}
            for it in R.feed(new, a.abroad): R.mark(it, m, snap)
            for al in R.tick(m, snap, f"{m // 60:02d}:{m % 60:02d}"):
                if m < 921: al["px"] = {c: snap[c][0] for c in al["cs"] if c in snap}; live.S["alerts"].append(al)
        N = N[i:]
    R.feed(N, a.abroad)
    old = live.rj(p(DAY + ".json"), {}); v = a.view()
    for _ in range(40):
        if not a.busy: break
        time.sleep(.5)
    v = a.view(None); whole(v["news"], X0); v["news"] = v["news"][:KEEP]; key = lambda z: (z["th"] or (z["cs"] or [{}])[0].get("n"), int(z["at"][:2]) * 60 + int(z["at"][3:]))
    now = {}                                                                     # 앞서 알렸는데 그 뒤 식어서 지금 목록에 없는 것도 남긴다
    for z in old.get("alerts", []):
        k_ = key(z)
        if not any(key(w)[0] == k_[0] and abs(key(w)[1] - k_[1]) < 60 for w in v["alerts"]): v["alerts"].append(z)
    v["alerts"].sort(key=lambda z: z["at"], reverse=True); v["ts"] = T; v["day"] = DAY
    live.wj(p(DAY + ".json"), v); live.wj(p("raw.json"), sorted(raw.values(), key=lambda r: r[1])[-3000:]); index()
    print(f"FEED: {DAY} {NOW:%H:%M} 뉴스 {len(v['news'])} 알림 {len(v['alerts'])} 속보 {len(raw)} 장 {'열림' if a.open else '닫힘'} {time.time() - t0:.0f}초"); a.ex.shutdown(wait=False)


if __name__ == "__main__": main()
