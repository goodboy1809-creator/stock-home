# -*- coding: utf-8 -*-
"""장중 눌림목 판정 엔진(파이썬 기본 기능만 사용). 실시간 화면, 홈 메뉴, 과거 검증이 모두 이 파일을 같이 쓴다.
1분봉 = (분, 시, 고, 저, 종, 거래량). 분 = 9시 정각이면 540."""
import math

FRAMES = (3, 5, 15, 30)
OPEN, CLOSE = 540, 930
LAST_EXIT = 920                     # 15:20 정리
RISE, DD_MIN, DD_MAX, MIN_VAL = 5.0, 2.5, 10.0, 30.0


def group(days, n):
    """[(날짜, 1분봉들)] → n분봉 [날짜, 시작분, 시, 고, 저, 종, 거래량]. 날짜가 바뀌면 봉도 바뀐다."""
    out = []
    for d, bars in days:
        k = None
        for m, o, h, l, c, v in bars:
            if not OPEN <= m <= CLOSE:
                continue
            q = min((m - OPEN) // n, (CLOSE - OPEN) // n - 1)      # 15:30 단일가는 마지막 봉에 합친다
            if q != k:
                out.append([d, OPEN + q * n, o, h, l, c, v]); k = q
            else:
                b = out[-1]; b[3] = max(b[3], h); b[4] = min(b[4], l); b[5] = c; b[6] += v
    return out


def ended(bars, n, day, now):
    """지금(now분) 끝난 봉만."""
    return [b for b in bars if b[0] < day or (b[0] == day and b[1] + n <= now)]


def rsi(c, n=14):
    if len(c) < n + 1:
        return None
    up = dn = 0.0
    for i in range(1, n + 1):
        d = c[i] - c[i - 1]; up += max(d, 0); dn += max(-d, 0)
    up /= n; dn /= n
    for i in range(n + 1, len(c)):
        d = c[i] - c[i - 1]; up = (up * (n - 1) + max(d, 0)) / n; dn = (dn * (n - 1) + max(-d, 0)) / n
    return 100.0 if dn == 0 else 100 - 100 / (1 + up / dn)


def angle(b, n=10):
    """최근 n봉 기울기. 봉마다 봉 하나의 평균 크기만큼 오르면 45도."""
    b = b[-n:]
    if len(b) < n:
        return None
    y = [math.log(x[5]) for x in b]; mx, my = (n - 1) / 2, sum(y) / n
    s = sum((i - mx) * (v - my) for i, v in enumerate(y)) / sum((i - mx) ** 2 for i in range(n))
    r = sum(math.log(x[3] / x[4]) for x in b) / n
    return math.degrees(math.atan2(s, r)) if r > 0 else 0.0


def ma(c, n):
    return sum(c[-n:]) / n if len(c) >= n else None


def frame(sb, xb):
    """한 봉 크기에서 종목(sb)과 지수(xb)의 모습. 둘 다 끝난 봉만."""
    c, x = [b[5] for b in sb], [b[5] for b in xb]
    k = 10
    ix = {(b[0], b[1]): b[5] for b in xb}
    st = (c[-1] / c[-1 - k] - 1) * 100 if len(c) > k else None
    a, z = (ix.get((sb[-1 - k][0], sb[-1 - k][1])), ix.get((sb[-1][0], sb[-1][1]))) if len(c) > k else (None, None)
    mk = (z / a - 1) * 100 if a and z else ((x[-1] / x[-1 - k] - 1) * 100 if len(x) > k else None)
    m5, m20, x20 = ma(c, 5), ma(c, 20), ma(x, 20)
    return dict(rs=None if st is None or mk is None else st - mk, st=st, mk=mk, rsi=rsi(c[-120:]), ang=angle(sb), mang=angle(xb),
                up=bool(m20 and m5 > m20 and c[-1] > m20), mup=bool(x20 and x[-1] > x20))


def vwap(bars):
    v = sum(b[5] for b in bars)
    return sum((b[2] + b[3] + b[4]) / 3 * b[5] for b in bars) / v if v else 0


def pullback(day, bars, pc, now):
    """now분까지 끝난 1분봉으로 3분봉 눌림목 판정. 조건 하나씩의 결과를 같이 돌려준다. 아침 급등이 아니면 None."""
    m = [b for b in bars if OPEN <= b[0] < now]
    if len(m) < 12 or pc <= 0:
        return None
    B = ended(group([(day, m)], 3), 3, day, now)
    if len(B) < 6:
        return None
    hi = max(range(len(B)), key=lambda i: B[i][3]); H = B[hi][3]; cur = m[-1][4]
    val = sum((b[2] + b[3] + b[4]) / 3 * b[5] for b in m) / 1e8
    if H < pc * (1 + RISE / 100) or val < MIN_VAL:
        return None
    since = B[hi + 1:]; dd = (1 - cur / H) * 100; w = vwap(m)
    low = min([b[4] for b in since] or [cur])
    upv = sum(b[6] for b in B[:hi + 1]) / (hi + 1); dnv = sum(b[6] for b in since) / len(since) if since else upv
    L, P = B[-1], B[-2]
    ck = dict(rise=True, dip=len(since) >= 2 and DD_MIN <= dd <= DD_MAX and cur >= pc * 1.02, vol=bool(since) and dnv < .6 * upv,
              vwap=cur >= w * .995, turn=L[5] > L[2] and L[5] > P[5])
    st = max(low * .99, cur * .97)
    return dict(H=H, hmin=B[hi][1], cur=cur, dd=dd, vwap=w, val=val, low=low, volr=dnv / upv if upv else 0, chg=(cur / pc - 1) * 100, ck=ck, stop=st, target=H,
                state="fail" if not ck["vwap"] else "none" if not ck["dip"] else "ready" if ck["vol"] and ck["turn"] else "wait")


def simulate(bars, now, stop, target, entry=None, last=LAST_EXIT, cost=.3):
    """now분 봉의 시가에 사서 손절 먼저, 목표, 15:20 순서로 본다. (수익%, 끝난 이유, 산 값)"""
    q = [b for b in bars if now <= b[0] <= CLOSE]
    if not q or q[0][0] >= last:
        return None
    e = entry or q[0][1]; p = e
    if e <= stop or e >= target:
        return None
    for m, o, h, l, c, v in q:
        if m >= last:
            return (o / e - 1) * 100 - cost, "시간", e
        if l <= stop:
            return (min(o, stop) / e - 1) * 100 - cost, "손절", e
        if h >= target:
            return (max(o, target) / e - 1) * 100 - cost, "목표", e
        p = c
    return (p / e - 1) * 100 - cost, "시간", e
