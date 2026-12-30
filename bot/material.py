# -*- coding: utf-8 -*-
"""오늘 오른 이유(재료)를 공시와 기사 제목에서 자동으로 찾는다. 등급: A 회사 공시, B 회사 이름이 나온 구체적인 기사, C 테마 동반 상승, 없음.
제목 단어로 고른 것이라 틀릴 수 있다. 화면에는 근거 제목을 그대로 보여 준다."""
import re

DIS = re.compile(r"공급계약|자기주식\s*(취득|소각)|주식소각|무상증자|영업\(잠정\)실적|매출액또는손익|주요경영사항|타법인\s*주식|특허|품목허가|임상|신규시설투자|공개매수|기술이전|합병")
DIS_NO = re.compile(r"해지|철회|정정|해제|처분|변경상장")
GOOD = re.compile(r"수주|계약|공급|승인|허가|흑자|최대 실적|역대 최대|실적|인수|합병|공개매수|투자 ?유치|양산|독점|사업자 선정|낙찰|특허|임상|기술이전|수출|납품|개발 성공|자사주|소각|무상증자|지분|협력|협약|국책|정책|법안|규제|관세|출시")
BAD = re.compile(r"유상증자|전환사채|신주인수권부|횡령|배임|거래정지|불성실|상장폐지|블록딜|대량 ?매도|적자|급락|하한가|약세|하락")
NOISE = re.compile(r"데이터랩|시황|이 시각|마감|출발|개장|장중|코스피|코스닥지수|상승률|순매수|순매도|투자경고|투자주의|단기과열|주요 ?종목|오늘의|이격도|급등주|리스트|52주")


def judge(name, news, dis, since, now, theme=None):
    """news, dis: [(YYYYMMDDHHMM, 제목, ...)]. since~now 사이 것만. theme: (이름, 같이 5% 넘게 오른 종목 수)"""
    D = [x for x in dis if since <= x[0] <= now]
    N = [x for x in news if since <= x[0] <= now and name in x[1]]
    bad = [x for x in D + N if BAD.search(x[1])]
    good = [x for x in D if DIS.search(x[1]) and not DIS_NO.search(x[1]) and not BAD.search(x[1])]
    if good:
        return dict(g="A", why=good[0][1].replace("(주)", "").strip(), t=good[0][0], kind="공시", bad=bad[0][1] if bad else "")
    good = [x for x in N if GOOD.search(x[1].replace(name, "")) and not NOISE.search(x[1]) and not BAD.search(x[1])]
    if good:
        x = min(good)
        return dict(g="B", why=x[1], t=x[0], kind="기사", bad=bad[0][1] if bad else "")
    if theme and theme[1] >= 3:
        return dict(g="C", why=f"{theme[0]} 테마에서 {theme[1]}종목이 같이 5% 넘게 올랐어요", t="", kind="테마", bad=bad[0][1] if bad else "")
    return dict(g="", why="", t="", kind="", bad=bad[0][1] if bad else "")
