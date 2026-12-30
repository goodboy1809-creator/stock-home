# -*- coding: utf-8 -*-
"""판정: 뉴스에 이어진 종목에 돈이 붙는지, 테마가 갑자기 같이 움직이는지. 화면(live.py)과 시험(속보실시간_시험.md)이 같은 것을 쓴다.
기준(지난 5거래일 1분 시세로 정함): 뉴스 뒤 30분 안에 회사 +2%·5분 대금 5억↑·앞 30분의 3배↑, 테마는 3종목이 +1.5%·2억↑·3배↑
갑자기 오르는 테마: 5분 사이에 3종목 이상이 10분 +1.5%·5분 대금 2억↑·앞 30분의 2.5배↑, 당일 +3%↑"""
import newslink as L

WAIT = 30                                                        # 뉴스 뒤 이만큼(분) 지켜본다


class Room:
    def __init__(self, names, memb):
        self.nm = names; self.memb = {n: [c for c in cs if c in names] for n, cs in memb.items() if len(cs) <= 60 and not L.WIDE.search(n)}
        self.find = L.Names(names); self.news = {}; self.H = {}; self.sig = {}; self.told = {}; self.used = {}; self.m = None; self.start = 0
        self.of = {}
        for n, cs in self.memb.items():
            for c in cs: self.of.setdefault(c, []).append(n)

    # ── 뉴스
    def feed(self, X, abroad=None):
        """X: [[id, YYYYMMDDHHMM, 제목, 언론사, 주소]] → 새로 이어진 것들. abroad(제목) → (미국 회사 이름, [국내 종목]) 또는 None"""
        new = [x for x in X if x[0] not in self.news]
        if not new: return []
        T = {}
        for n, q in L.link_news(new, self.memb).items():
            for x in q: T.setdefault(x[0], []).append(n)
        out = []
        for x in new:
            k = L.link(x, self.find, T); us = abroad(x[2]) if abroad else None
            if us: k = k or dict(th=[], cs=[], bad=bool(L.BADC.search(x[2]))); k["us"] = us[0]; k["cs"] = list(dict.fromkeys(k["cs"] + us[1]))[:8]
            self.news[x[0]] = None
            if k: it = dict(id=x[0], t=x[1], ti=x[2], src=x[3], url=x[4], st="", **k); self.news[x[0]] = it; out.append(it)
        return out

    # ── 시세
    def move(self, c, m, back=10, base=None):
        """(가격 변화 %, 최근 5분 대금 억, 앞 30분 대비 배수, 당일 %)"""
        h = self.H.get(c)
        if not h or m not in h: return None
        def at(k):
            while k >= self.start:
                if k in h: return h[k]
                k -= 1
            return h[min(h)]
        p, v, day = h[m]; a = max(self.start, m - 35); b5 = at(m - 5); n = m - 5 - a
        pre = (b5[1] - at(a)[1]) / n * 5 if n >= 1 else None
        v5 = v - b5[1]; b = base or at(m - back)[0]
        return p / b * 100 - 100, v5, (v5 / pre if pre > 0 else 99) if pre is not None else 0, day

    def tick(self, m, snap, stamp):
        """m: 장 시작 뒤 분 번호(0부터가 아니어도 됨), snap: {코드: (가격, 누적대금 억, 당일 %)} → 알릴 것 [dict]"""
        if self.m is None: self.start = m
        for c, q in snap.items():
            h = self.H.setdefault(c, {}); h[m] = q
            if len(h) > 80: h.pop(min(h))
        self.m = m; out = []
        if m - self.start < 6: return out                        # 견줄 앞 시간이 있어야 한다
        live = [x for x in self.news.values() if x and not x["bad"] and x.get("m0") is not None and m - x["m0"] <= WAIT and x["st"] != "돈"]
        for x in sorted(live, key=lambda x: -x["m0"]):
            hit, n = [], None
            for c in x["cs"]:
                q = self.move(c, m, base=x["p0"].get(c)) if c in snap else None
                if q and q[0] >= 2 and q[1] >= 5 and q[2] >= 3: hit.append((c, q))
            if not hit:
                for t in x["th"]:
                    h = [(c, q) for c in self.memb.get(t, []) if c in snap for q in [self.move(c, m, base=x["p0"].get(c))] if q and q[0] >= 1.5 and q[1] >= 2 and q[2] >= 3]
                    if len(h) >= 3: hit, n = h, t; break
            if hit:
                hit.sort(key=lambda y: -y[1][1]); x["st"] = "돈"; k = n or hit[0][0]; x["hit"] = [y[0] for y in hit[:6]]; x["lag"] = m - x["m0"]
                if m - self.told.get(k, -999) >= 60:
                    self.told[k] = m; out.append(dict(kind="뉴스", at=stamp, th=n, cs=x["hit"], n=len(hit), all=len(self.memb.get(n, [])), ti=x["ti"], url=x["url"], nt=x["t"], id=x["id"]))
        for x in self.news.values():
            if x and x.get("m0") is not None and not x["st"] and m - x["m0"] > WAIT: x["st"] = "조용"
        on = set()
        for c in self.of:
            if c in snap:
                q = self.move(c, m)
                if q and q[0] >= 1.5 and q[1] >= 2 and q[2] >= 2.5 and q[3] >= 3: self.sig[c] = m
                if m - self.sig.get(c, -99) <= 4: on.add(c)
        while True:
            B = [(len(h) ** 2 / len(cs), n, h) for n, cs in self.memb.items() if m - self.told.get(n, -999) >= 60 for h in [on & set(cs)] if len(h) >= 3 and len(h) >= .1 * len(cs) and len({c for c in h if m - self.used.get(c, -999) >= 60}) >= 2]
            if not B: break
            _, n, h = max(B, key=lambda b: (b[0], b[1])); self.told[n] = m
            for c in h: self.used[c] = m
            H = sorted(h, key=lambda c: -(self.move(c, m) or (0, 0))[1]); w = self.why(n, H)
            out.append(dict(kind="테마", at=stamp, th=n, cs=H[:6], n=len(H), all=len(self.memb[n]), ti=w["ti"] if w else "", url=w["url"] if w else "", nt=w["t"] if w else "", id=w["id"] if w else ""))
        return out

    def why(self, n, H):
        """같이 오르는 까닭으로 볼 만한 최근 뉴스: 종목 이름이 나온 것, 없으면 그 테마 뉴스"""
        X = [x for x in self.news.values() if x and not x["bad"] and (n in x["th"] or set(x["cs"]) & set(H))]
        return max(X, key=lambda x: (n in x["th"], x["t"])) if X else None

    def mark(self, x, m, snap):
        """뉴스가 나온 때의 가격을 적어 둔다"""
        x["m0"] = m; cs = set(x["cs"]) | {c for n in x["th"] for c in self.memb.get(n, [])}; x["p0"] = {c: snap[c][0] for c in cs if c in snap}
