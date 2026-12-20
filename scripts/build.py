"""Build only the public guide fields from the group's itinerary."""
import argparse
from datetime import date, datetime, time, timezone, timedelta
from io import BytesIO
import json
import os
from pathlib import Path
import re
from urllib.parse import quote, urlsplit, urlunsplit
from urllib.request import urlopen

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[1]
START = date(2027, 1, 9)
DATES = [(START + timedelta(days=n)).isoformat() for n in range(9)]
HEADERS = ["分類", "項目", "開始日期", "開始時間", "結束日期", "結束時間", "地區／航線", "旅伴須知（網站公開）", "導航地址（網站公開）", "公開網頁", "門市電話"]
KEYS = "kind name start at end until area note place url phone".split()
KINDS = {"航班", "住宿", "活動", "租車", "取車", "還車", "行李"}
MAP_HOSTS = {"maps.app.goo.gl", "maps.google.com", "www.google.com", "goo.gl"}
HOSTS = MAP_HOSTS | {"www.booking.com", "www.airbnb.com.tw", "www.china-airlines.com", "nissan-rentacar.com", "zh-tw-62123.site-translation.com", "takachiho-kanko.info"}
PRIVATE = re.compile(r"[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|(?:預約號|預訂號|訂位代號|確認碼|PIN\s*碼?|門鎖密碼|reservation_number)\s*[:：=]?\s*[\w\d.-]+|(?<!\d)\d{10,}(?!\d)", re.I)
REGIONS = ["福岡", "門司港", "由布院", "高千穗", "熊本"]


def plain(value):
    if value is None:
        return ""
    if isinstance(value, time):
        return value.strftime("%H:%M")
    if isinstance(value, datetime):
        return value.date().isoformat()
    return str(value).strip()


def public_text(value):
    s = plain(value)
    if PRIVATE.search(s) or "://" in s:
        raise ValueError("公開文字欄疑似包含私人資料或網址，請將網址放入連結欄")
    return s


def safe_link(raw, maps=False):
    if not raw:
        return ""
    url = urlsplit(raw)
    if url.scheme not in ("http", "https") or url.netloc not in (MAP_HOSTS if maps else HOSTS):
        return ""
    if url.hostname == "www.airbnb.com.tw" and not re.fullmatch(r"/rooms/\d+/?", url.path):
        return ""
    if url.hostname == "www.booking.com" and not url.path.startswith("/myreservations"):
        return ""
    if re.search(r"reservation|booking_number|token|pin=|itinerary", url.query, re.I):
        return ""
    return urlunsplit(("https", url.netloc, url.path, url.query if url.hostname in MAP_HOSTS else "", ""))


def region_for(text, default):
    for term, region in (("高千穗", "高千穗"), ("門司港", "門司港"), ("由布院", "由布院"), ("金鱗湖", "由布院"), ("熊本", "熊本"), ("天神", "福岡"), ("博多", "福岡"), ("福岡", "福岡")):
        if term in text:
            return region
    return default


STATUS_LABELS = {
    "已確定・已訂位": "booked",
    "已確定・未訂位": "unbooked",
    "暫排": "tentative",
}
MARKERS = {**STATUS_LABELS, "已訂位": "booked", "未訂位": "unbooked"}


def event_status(text):
    """Explicit spreadsheet markers take precedence over legacy reservation notes."""
    prefix = re.match(r"^【([^】]+)】\s*", text)
    state = None
    if prefix and prefix[1] in MARKERS:
        state = MARKERS[prefix[1]]
        text = text[prefix.end():]
    legacy = re.search(r"[（(](訂位了|已訂位|未訂位|暫排)[）)]", text)
    if legacy:
        state = state or MARKERS.get(legacy[1], "booked")
        text = (text[:legacy.start()] + text[legacy.end():]).strip()
    return text, state


def itinerary(ws):
    if ws["A20"].value != "住宿":
        raise ValueError("行程表的時間列或住宿列已搬移，請確認範圍")
    days = []
    for col, iso in enumerate(DATES, 2):
        header = ws.cell(2, col).value
        expected = date.fromisoformat(iso)
        md = (header.month, header.day) if hasattr(header, "month") else tuple(map(int, str(header).split("/")[-2:]))
        if md != (expected.month, expected.day):
            raise ValueError("行程表日期欄與本次旅程不符")
        title = public_text(ws.cell(1, col).value)
        home = public_text(ws.cell(20, col).value)
        area = region_for(title, home or "熊本")
        events = []
        for row in range(4, 20):
            cell = ws.cell(row, col)
            if not cell.value:
                continue
            label, status = event_status(public_text(cell.value))
            category_match = re.match(r"^【分類[：:]([^】]+)】\s*", label)
            category = category_match[1].strip() if category_match else ""
            if category_match:
                label = label[category_match.end():]
            label, embedded_status = event_status(label)
            status = status or embedded_status
            hour = plain(ws.cell(row, 1).value)
            clock = re.search(r"(?<!\d)(\d{1,2}):(\d{2})", label)
            when = f"{int(clock[1]):02}:{clock[2]}" if clock else hour
            # A time followed by a space overrides the grid hour. Render it only in the time column.
            label = re.sub(r"^\d{1,2}:\d{2}\s+(?=\S)", "", label)
            place = region_for(label, area)
            if "退房" in label:
                place = days[-1]["sleep"] if days else area
            if "入住" in label and home:
                place = home
            if "還車" in label and "熊本" not in label:
                place = home or area
            link = safe_link(cell.hyperlink.target, True) if cell.hyperlink else ""
            note = ""
            if "ShinShin" in label and "2vNFZRYWKvokcvKG6" in link:
                link = "https://www.google.com/maps/search/?api=1&query=" + quote("博多ラーメン ShinShin 福岡")
                note = "分店待確認，地圖以店名搜尋。"
            if label.startswith(("(", "（")) and events:
                events[-1]["note"] = label.strip("()（）")
                continue
            events.append(dict(time=when, label=label, area=place, url=link, note=note, status=status, category=category))
        days.append(dict(date=iso, title=title, area=area, sleep=home, events=events))
    return days


def info_rows(ws):
    if [c.value for c in ws[1][:12]] != HEADERS + ["行程狀態"]:
        raise ValueError("旅遊資訊標題列有變動")
    result = []
    for cells in ws.iter_rows(min_row=2, max_col=12):
        if not any(c.value for c in cells):
            continue
        fields = dict(zip(KEYS, [plain(c.value) for c in cells]))
        if fields["kind"] not in KINDS or not fields["name"]:
            raise ValueError("旅遊資訊分類或項目缺漏")
        for key in ("name", "area", "note", "place"):
            public_text(fields[key])
        selection = plain(cells[11].value)
        if selection and selection not in STATUS_LABELS:
            raise ValueError("行程狀態需選用下拉選單內的項目")
        fields["status"] = STATUS_LABELS.get(selection, "tentative")
        for key in ("start", "end"):
            if fields[key] and fields[key] not in DATES:
                raise ValueError("旅遊資訊日期超出本次旅程")
        for key in ("at", "until"):
            if fields[key]:
                fields[key] = time.fromisoformat(fields[key]).strftime("%H:%M")
        if fields["phone"] and (fields["kind"] not in ("取車", "還車") or not re.fullmatch(r"0\d[\d-]{7,12}", fields["phone"])):
            raise ValueError("門市電話格式錯誤")
        fields["url"] = safe_link(fields["url"])
        result.append(fields)
    for day in DATES[:-1]:
        if sum(x["kind"] == "住宿" and x["start"] <= day < x["end"] for x in result) != 1:
            raise ValueError("住宿日期重疊或有缺漏")
    return result


def build(stream):
    book = load_workbook(stream, data_only=True)
    grid = book["工作表1"]
    return dict(days=itinerary(grid), info=info_rows(book["旅遊資訊"]), ideas=[public_text(grid.cell(row, 12).value) for row in range(1, 21) if grid.cell(row, 12).value])


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--xlsx")
    parser.add_argument("--previous")
    args = parser.parse_args()
    if args.xlsx:
        stream = args.xlsx
    else:
        source = os.environ["SHEET_ID"]
        with urlopen(f"https://docs.google.com/spreadsheets/d/{source}/export?format=xlsx", timeout=45) as res:
            stream = BytesIO(res.read())
    payload = build(stream)
    previous = {}
    if args.previous and Path(args.previous).is_file():
        try:
            previous = json.loads(Path(args.previous).read_text())
        except (ValueError, UnicodeError):
            pass
    stamp = previous.pop("updated", "") if isinstance(previous, dict) else ""
    payload["updated"] = stamp if payload == previous and stamp else datetime.now(timezone.utc).isoformat(timespec="seconds")
    (ROOT / "site/trip.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2))
