"use strict";
const paths = {
  day:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-14 5h4"/>',
  area:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
  explore:'<path d="M4 4v7m4-7v7M4 8h4M6 11v9m9-16v16m0-16c3 0 5 3 5 7h-5"/>',
  info:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12c5 3 13 3 18 0m-9 0v3"/>',
  pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z"/><circle cx="12" cy="10" r="2"/>',
  out:'<path d="M7 17 18 6M8 6h10v10"/>',
  bed:'<path d="M3 18v-8m18 8v-5H3m2-1V6h14v6M8 9h3m2 0h3"/>',
  share:'<path d="M12 14V3m-4 4 4-4 4 4M6 10H4v11h16V10h-2"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  tel:'<path d="m6 3 4 5-3 3c2 3 3 4 6 6l3-3 5 4c-1 7-9 3-14-2S1 5 6 3z"/>'
};
const icon = (name) => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
const esc = (s="") => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const daysOfWeek="日一二三四五六";
const weekday=d=>daysOfWeek[new Date(d+"T12:00:00+09:00").getUTCDay()];
const short=d=>d?Number(d.slice(5,7))+"/"+Number(d.slice(8)):"";
const dateHash=d=>"#day/"+d;
const mapUrl=place=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(place);
const link=(url,label,symbol="out")=>url?'<a class="action" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+icon(symbol)+esc(label)+'</a>':"";
const regions=["福岡","門司港","由布院","高千穗","熊本"];
const navs={day:"每日行程",area:"地區探索",explore:"吃喝景點",info:"旅行資訊"};
const names={福岡:"FUKUOKA",門司港:"MOJIKO",由布院:"YUFUIN",高千穗:"TAKACHIHO",熊本:"KUMAMOTO"};
const page=document.querySelector("main");
let trip, lastDay;
function navigation(mode){
  for(const id of ["topnav","bottomnav"]){
    document.getElementById(id).innerHTML=Object.entries(navs).map(([key,title])=>'<a href="'+(key==="day"?dateHash(lastDay):"#"+key)+'" '+(key===mode?'aria-current="page"':'')+'>'+icon(key)+title+'</a>').join("");
  }
}
function cover(){
  return '<section class="cover"><div class="cover-copy"><h1>九州旅途手冊</h1><p>福岡・由布院・高千穗・熊本</p><div class="cover-dates">2027.01.09 <i></i> 01.17 <b>九天八夜</b></div></div><figure><img src="assets/yufu.jpg" alt="由布岳雙峰與山麓草原" fetchpriority="high"><figcaption>由布岳 <span>Mt. Yufu</span></figcaption></figure></section>';
}
function dates(selected){
  return '<nav class="days" aria-label="選擇日期">'+trip.days.map(d=>'<a href="'+dateHash(d.date)+'" '+(selected===d.date?'aria-current="date"':'')+' aria-label="'+short(d.date)+' 星期'+weekday(d.date)+'"><span>週'+weekday(d.date)+'</span><b>'+d.date.slice(8)+'</b></a>').join("")+'</nav>';
}
const statusLabels = {
  booked: "已確定・已訂位",
  unbooked: "已確定・未訂位",
  tentative: "暫排"
};

function statusBadge(state) {
  const key = Object.hasOwn(statusLabels, state) ? state : "tentative";
  return '<span class="status ' + key + '">' + statusLabels[key] + '</span>';
}

function statusFilter() {
  const options = Object.entries(statusLabels)
    .map(([key, label]) => '<option value="' + key + '">' + label + '</option>')
    .join("");
  return '<label class="status-filter">行程狀態 <select id="status-filter">' +
    '<option value="">全部</option>' + options + '</select></label>';
}

function publicAction(i){
  const phone=i.phone?'<a class="action" href="tel:+81'+i.phone.slice(1).replace(/-/g,"")+'">'+icon("tel")+esc(i.phone)+'</a>':"";
  const label=i.url.includes("myreservations")?"訂房人開啟訂單":i.kind==="住宿"?"查看房源":i.kind==="活動"?"划船資訊":"官方網站";
  return link(i.place?mapUrl(i.place):"",i.kind==="住宿"?"住宿地址導航":"門市導航","pin")+phone+link(i.url,label);
}
function record(i){
  const span=i.start?short(i.start)+" "+i.at+(i.end?" → "+(i.end!==i.start?short(i.end)+" ":"")+i.until:""):"";
  const timeHint=i.kind==="住宿"?"入住 → 退房":i.kind==="航班"?"當地起降時間":i.kind;
  return '<article class="record"><div class="meta">'+esc(i.area)+' '+(i.kind==='行李'?'':statusBadge(i.status))+'</div><h3>'+esc(i.name)+'</h3>'+(span?'<p class="stamp-time">'+icon("clock")+esc(span)+' <small>'+esc(timeHint)+'</small></p>':'')+'<p>'+esc(i.note)+'</p>'+(i.place?'<p class="address">'+esc(i.place)+'</p>':'')+'<div class="actions">'+publicAction(i)+'</div></article>';
}
function infoPage(group){
  const groups={"flight":["航班","行李"],"stay":["住宿"],"car":["取車","還車","租車"],"activity":["活動"]};
  const labels={flight:"航班與行李",stay:"三段住宿",car:"自駕租車",activity:"活動預約"};
  if(!groups[group])group="flight";
  return '<section class="subhead"><h1>旅行資訊</h1><p>航班、住宿與預約資料，出發時一起帶著走。</p></section><nav class="filters" aria-label="資訊分類">'+Object.keys(groups).map(k=>'<a href="#info/'+k+'" '+(k===group?'aria-current="page"':'')+'>'+labels[k]+'</a>').join("")+'</nav><section class="records">'+trip.info.filter(i=>groups[group].includes(i.kind)).map(record).join("")+'</section>';
}
function regionPage(region){
  const active=regions.includes(region)?region:"福岡";
  let rows="";
  for(const d of trip.days){
    const ev=d.events.filter(e=>e.area===active);
    const bookings=trip.info.filter(i=>["住宿","取車","還車","活動"].includes(i.kind)&&i.start===d.date&&i.area.startsWith(active));
    if(!ev.length&&!bookings.length)continue;
    rows+='<section class="region-day"><h3><a href="'+dateHash(d.date)+'">'+short(d.date)+' <small>週'+weekday(d.date)+'</small>'+icon("out")+'</a></h3><div>'+ev.map(e=>eventRow(e,d)).join("")+bookings.map(i=>'<p class="region-extra">'+statusBadge(i.status)+esc(i.kind)+' · '+esc(i.name)+' '+publicAction(i)+'</p>').join("")+'</div></section>';
  }
  return '<section class="subhead"><h1>地區探索</h1><p>從目的地找餐廳、景點與在地交通。</p></section><nav class="filters" aria-label="選擇地區">'+regions.map(r=>'<a href="#area/'+r+'" '+(r===active?'aria-current="page"':'')+'>'+r+'</a>').join("")+'</nav><div class="region-title"><h2>'+active+'</h2><span>'+names[active]+'</span></div>'+rows+(active==="福岡" ? ideaSection() : "");
}

function ideaSection() {
  if (!trip.ideas.length) return "";
  const items = trip.ideas.map(name =>
    '<li><span>' + esc(name) + '</span>' +
    link(mapUrl(name), "地圖", "pin") + '</li>'
  ).join("");
  return '<section class="pending-places"><h2>待排日期</h2><p>想去的地點，日期和時間待討論。</p><ul>' + items + '</ul></section>';
}

const categoryRules = [
  ["拉麵", /拉麵|ラーメン/i],
  ["燒肉", /燒肉|焼肉|烤肉/],
  ["壽司", /壽司|寿司|すし/],
  ["鍋物", /牛腸鍋|火鍋|もつ鍋/],
  ["漢堡排", /漢堡排|ハンバーグ/],
  ["炸豬排", /炸豬排|とんかつ/],
  ["麵包", /麵包|パン/],
  ["釜飯", /釜飯/],
  ["肉料理", /黒毛和牛|肉の山翔|肉屋肉一/],
  ["景點", /金鱗湖|花卉村|熊本城|高千穗峽划船|南藏院/],
  ["酒吧", /酒吧|bar/i]
];

function explorePage() {
  const grouped = new Map();
  const unknown = [];
  for (const day of trip.days) {
    for (const event of day.events) {
      const name = event.category || categoryRules.find(([, pattern]) => pattern.test(event.label))?.[0];
      if (name) {
        if (!grouped.has(name)) grouped.set(name, []);
        grouped.get(name).push({day, event});
      } else if (event.url) {
        unknown.push({day, event});
      }
    }
  }
  const sections = [...grouped].map(([name, items]) =>
    '<section class="catalog-group" id="category-' + encodeURIComponent(name) + '"><div class="catalog-heading"><h2>' + esc(name) +
    '</h2><span>' + items.length + (name === "景點" ? ' 個' : ' 筆') +
    '</span></div><div>' + items.map(({day, event}) =>
      '<article class="catalog-item"><div><a class="catalog-date" href="' + dateHash(day.date) +
      '">' + short(day.date) + ' 週' + weekday(day.date) + '</a>' + statusBadge(event.status) +
      '<h3>' + esc(event.label) + '</h3><p>' + esc(event.area) + '</p></div>' +
      link(event.url, "地圖", "pin") + '</article>').join("") + '</div></section>'
  ).join("");
  const index = [...grouped].map(([name, items]) =>
    '<a href="#explore/' + encodeURIComponent(name) + '">' + esc(name) +
    '<strong>' + items.length + '</strong><small>' + (name === "景點" ? "個" : "筆") + '</small></a>'
  ).join("");
  return '<section class="subhead"><h1>吃喝與景點</h1><p>行程表中安排的地點，含暫排行程。數量依行程筆數計算。</p></section>' +
    '<nav class="catalog-index" aria-label="類別快速查詢">' + index + '</nav><div class="catalog">' + (sections || '<p>還沒有可分類的地點。</p>') + '</div>' + ideaSection() +
    (unknown.length ? '<p class="catalog-note">另有 ' + unknown.length + ' 筆地點待分類，可在行程表補上分類。</p>' : '');
}

function eventRow(e,d){
  let label=e.label, note=e.note, url=e.url, action="地圖";
  let relatedStatus;
  let extra="";
  let when=e.time;
  const dayInfo=trip.info.filter(i=>i.start===d.date);
  const car=dayInfo.find(i=>i.kind===(label.includes("還車")?"還車":"取車"));
  if(car&&/還車|租車|取車/.test(label)){
    label=car.name.replace("Nissan Rent a Car ","")+car.kind; when=car.at||when;
    note=e.label.includes("退房")?"行程預計 10:00 退房，再到門市取車。":car.note;
    url=mapUrl(car.place);action="門市導航";relatedStatus=car.status;
  }
  if(/前退房/.test(label)){label="住宿退房期限";relatedStatus=trip.info.find(i=>i.kind==="住宿"&&i.end===d.date)?.status;note="當天提早出發，請於離開住宿時完成退房。";}
  if(/可入住/.test(label)){label="住宿開放入住";relatedStatus=dayInfo.find(i=>i.kind==="住宿")?.status;note="從此時起可以辦理入住。";}
  if(/起飛|到福岡|到台灣/.test(label)){
    const flight=dayInfo.find(i=>i.kind==="航班");
    if(flight){relatedStatus=flight.status;when=(/起飛/.test(label)?flight.at:flight.until)||when;note=flight.name+" · "+flight.area;label=label.replace(/^\s*\d{1,2}:\d{2}\s*/,"");label+=/到台灣/.test(label)||(/起飛/.test(label)&&flight.area.startsWith("台北"))?"（台灣時間）":"（日本時間）";}
  }
  if (label.includes("南藏院")) {
    label = "南藏院";
    note = "建議 " + when + " 從博多站出發，抵達時間及班次待確認。";
    url = mapUrl("南蔵院 福岡県篠栗町");
  }
  if(/釜飯|花卉村|前往高千穗/.test(label)){const detail=label.match(/[（(](.*)[)）]/);if(detail){note=detail[1];label=label.slice(0,detail.index);}}
  if(/高千穗/.test(label)&&!label.includes("離開")){
    const act=dayInfo.find(i=>i.kind==="活動");
    if(act)extra=link(act.url,"划船資訊");
  }
  if(!url){const point=[["南藏院","南蔵院 福岡県篠栗町"],["金鱗湖","由布院 金鱗湖"],["熊本城","熊本城 熊本市"],["花卉村","Yufuin Floral Village"],["出發門司港","門司港駅"],["前往高千穗","高千穂峡"]].find(x=>label.includes(x[0]));if(point)url=mapUrl(point[1]);}
  const state = e.status || relatedStatus || "tentative";
  return '<article class="event" data-status="'+esc(state)+'"><time>'+esc(when)+'</time><div>'+statusBadge(state)+'<h3>' +esc(label)+'</h3>'+(note?'<p>'+esc(note)+'</p>':'')+(url||extra?'<div class="actions">'+link(url,action,"pin")+extra+'</div>':'')+'</div></article>';
}

const knownPlaces = {
  "sNrJFttHURREFUAi7": "The Full Full Hakata",
  "anDBqyG2LAuoNGjT9": "肉屋肉一 博多店",
  "jDe2V1yAuCxdHtCK6": "33.5867236,130.3999928",
  "2vNFZRYWKvokcvKG6": "肉の山翔 福岡",
  "g1un5cT76bD7MKdZ7": "Kuromatsu Daimyo 福岡",
  "W5sBzfTv2KhHsHTj6": "黒毛和牛 博多牛まぶし 武蔵",
  "adAWTwbUizdjkzmP8": "博多もつ鍋おおやま 本店",
  "nJZQoXr71vcTDdK37": "焼肉ホルモンくたみや 神水店",
  "3DfUaSRWR7FZxkNM6": "由布釜飯 心 金鱗湖本店",
  "9MqkAemc8SYm7ENZ9": "寿司酒場みるく 熊本 下通"
};

function eventPlace(e, day) {
  const text = e.label;
  if (e.url) {
    const known = Object.entries(knownPlaces).find(([key]) => e.url.includes(key));
    if (known && !(text.includes("ShinShin"))) return {name: text.replace(/[（(].*?[）)]/g, "").trim(), query: known[1]};
    return {name: text, query: "", map: e.url};
  }
  const points = [
    ["南藏院", "南藏院", "南蔵院 福岡県篠栗町"],
    ["金鱗湖", "金鱗湖", "金鱗湖 由布市"],
    ["花卉村", "湯布院花卉村", "Yufuin Floral Village"],
    ["熊本城", "熊本城", "熊本城"],
    ["高千穗峽划船", "高千穗峽", "高千穂峡貸しボート"],
    ["前往高千穗", "高千穗峽", "高千穂峡貸しボート"],
    ["出發門司港", "門司港", "門司港駅"],
    ["到福岡", "福岡機場", "福岡空港"],
    ["熊本起飛", "熊本機場", "熊本空港"]
  ];
  const point = points.find(([part]) => text.includes(part));
  if (point) return {name: point[1], query: point[2]};
  const rent = trip.info.find(i => i.kind === "取車" && i.start === day.date);
  const returned = trip.info.find(i => i.kind === "還車" && i.start === day.date);
  if (/租車|取車/.test(text) && rent) return {name: "博多站南取車門市", query: rent.place};
  if (/還車/.test(text) && returned) return {name: "熊本站前還車門市", query: returned.place};
  return {name: text, query: ""};
}

function routeBefore(day, e, index, start) {
  const text = e.label;
  if (/到台灣|前退房|可入住|前離開/.test(text) || (day.date === trip.days[0].date && /起飛/.test(text))) return "";
  const earlier = day.events.slice(0, index);
  const previous = [...earlier].reverse().find(item =>
    !/前退房|可入住|前離開/.test(item.label) || /租車|取車/.test(item.label)
  ) || null;
  if (previous && /起飛/.test(previous.label)) return "";
  const origin = previous ? eventPlace(previous, day) : start;
  const destination = eventPlace(e, day);
  if (!origin) return "";
  const guide = day.date === "2027-01-11" && previous?.url?.includes("W5sBzfTv2KhHsHTj6") && text.includes("南藏院");
  const airportToBread = day.date === "2027-01-09" && previous?.label.includes("到福岡") && e.url?.includes("sNrJFttHURREFUAi7");
  const back = day.date === "2027-01-11" && previous?.label.includes("南藏院") && e.url?.includes("adAWTwbUizdjkzmP8");
  const same = origin.query && origin.query === destination.query;
  const rental = (day.date > "2027-01-12" && day.date < "2027-01-14") ||
    (day.date === "2027-01-12" && e.time > "10:30") ||
    (day.date === "2027-01-14" && e.time <= "19:00");
  const driveToGorge = day.date === "2027-01-14" && /出發前往高千穗/.test(text);
  const walkToLake = day.date === "2027-01-13" && !previous && /金鱗湖/.test(text);
  const duration = guide ? "JR 車程約 20 分鐘" : driveToGorge ? "車程約 2.5 小時" :
    walkToLake ? "步行約 3 分鐘" : same ? "同一地點" : "時間待查詢";
  const mode = walkToLake ? "walking" : rental ? "driving" : "transit";
  const route = origin.query && destination.query && !same
    ? "https://www.google.com/maps/dir/?api=1&origin=" + encodeURIComponent(origin.query) +
      "&destination=" + encodeURIComponent(destination.query) + "&travelmode=" + mode : "";
  let details = "";
  if (driveToGorge) details = '<p>依行程表估計車程約 2.5 小時，停車與路況另計。</p>';
  else if (walkToLake) details = '<p>住宿資訊標示步行至金鱗湖約 3 分鐘。</p>';
  else if (airportToBread) details = '<p>福岡機場站 → 地下鐵空港線 → 祇園站 → 步行至麵包店。</p><p>班次與全程時間請查詢地圖。</p>';
  else if (guide) details = '<p>步行至博多站 · JR 福北豐線（篠栗線）</p><p>博多站 → 城戶南藏院前站 → 步行約 3 分鐘</p><p>快速車程約 20 分鐘，班次與停靠站待確認。</p>';
  else if (back) details = '<p>步行至城戶南藏院前站 · JR 福北豐線（篠栗線）</p><p>城戶南藏院前站 → 博多站 → 轉乘或步行至晚餐</p>';
  else if (same) details = '<p>兩項安排在同一地點。</p>';
  else details = '<p>' + (rental ? "自駕路線可查地圖，實際路況待確認。" : "交通方式、上下站與時間待確認。") + '</p>';
  return '<details class="leg"><summary><span class="leg-mode">' + (walkToLake ? "步行" : airportToBread ? "地下鐵・步行" : guide || back ? "JR・步行" : same ? "同地點" : rental ? "自駕參考" : "交通待確認") +
    '</span><span class="leg-duration">' + duration + '</span><span class="leg-points">' + esc(origin.name) + ' → ' + esc(destination.name) +
    '</span></summary><div class="leg-body">' + details +
    (route ? link(route, "開啟 Google 地圖路線") : '<p>地點或分店待確認後提供完整路線。</p>' + (destination.map ? link(destination.map, "查看目的地") : "")) + '</div></details>';
}

function departure(day) {
  if (day.date === trip.days[0].date) return {html: '<p class="departure-note">抵達日 · 從福岡機場開始日本行程</p>', start: null};
  const stay = trip.info.find(i => i.kind === "住宿" && i.start < day.date && day.date <= i.end);
  if (!stay) return {html: '<p class="departure-note">出發住宿待確認</p>', start: null};
  const first = day.events[0];
  const explicit = first && /出發/.test(first.label) ? first.time : null;
  const early = first && first.time < "09:00" && !explicit;
  const time = explicit || (early ? "" : "09:00");
  const detail = early ? '已有 ' + esc(first.time) + ' 行程，出發時間待確認' : (explicit ? '出發時間' : '預計出發') + ' ' + esc(time);
  return {html:'<div class="departure"><b>' + detail + '</b><span>' + esc(stay.name) + '</span>' +
    link(mapUrl(stay.place), "住宿地圖", "pin") + '</div>',
    start: {name: stay.area + "住宿", query: stay.place}};
}

function timeline(day) {
  const {html, start} = departure(day);
  return html + '<div class="timeline">' + (day.events.map((e, index) =>
    '<div class="timeline-entry" data-status="' + esc(e.status || "tentative") + '">' +
    routeBefore(day, e, index, start) + eventRow(e, day) + '</div>'
  ).join("") || '<p>這一天的活動尚未排定。</p>') + '</div>';
}

function daily(d){
  const idx=trip.days.indexOf(d);
  const stay=trip.info.find(i=>i.kind==="住宿"&&i.start<=d.date&&d.date<i.end);
  const car=trip.info.find(i=>i.kind==="還車"&&i.start===d.date);
  const checkout=trip.info.find(i=>i.kind==="住宿"&&i.end===d.date);
  const deadlines=d.events.filter(e=>/前離開/.test(e.label)).map(e=>esc(e.label));
  if(checkout&&d.events.some(e=>/前退房/.test(e.label)))deadlines.unshift(esc(checkout.until)+" 前退房，出發時辦理");
  if(car)deadlines.push(esc(car.at)+" 前還車 "+link(mapUrl(car.place),"門市導航","pin"));
  const route=[...(new Set([d.title, d.sleep].filter(Boolean)))].join(" → ");
  const heading=idx===0&&d.title==="福岡"?"抵達福岡":idx===8&&d.title==="熊本"?"熊本出發":idx===5&&d.title==="由布院＋高千穗峽"?"由布院 → 高千穗 → 熊本":route;
  const stayText=stay?'<p class="meta">'+esc(stay.area)+' '+statusBadge(stay.status)+'</p><h3>'+esc(stay.name)+'</h3><p>'+short(stay.start)+' 至 '+short(stay.end)+'<br>入住 '+esc(stay.at)+' 起 · 退房 '+esc(stay.until)+' 前</p>'+publicAction(stay):'<h3>回程日</h3><a class="action" href="#info/flight">查看航班 '+icon("out")+'</a>';
  return (idx===0?cover():"")+'<div class="day-toolbar"><h2>每日行程</h2><span>2027 年 1 月</span></div>'+dates(d.date)+'<section class="day-layout"><div><div class="day-heading"><div class="day-num">DAY '+String(idx+1).padStart(2,"0")+'</div><div><h2>'+esc(heading)+'</h2><p>'+short(d.date)+'（'+weekday(d.date)+'）'+(stay?' · 今晚住'+esc(stay.area):' · 返回台灣')+'</p></div><button id="share" aria-label="分享這一天的連結" title="分享這一天">'+icon("share")+'</button></div>'+(deadlines.length?'<div class="deadline">'+icon("clock")+'<div><b>當天時限</b><p>'+deadlines.join("　／　")+'</p></div></div>':'')+statusFilter()+'<p id="filter-empty" class="filter-empty" hidden>當天沒有符合這個狀態的行程。</p>'+timeline(d)+'</div><aside class="daily-aside"><section><h2>'+icon("bed")+(stay?"今晚住宿":"返程資訊")+'</h2>'+stayText+'</section><section class="trip-route"><h2>'+icon("area")+'全程路線</h2>'+regions.map(r=>'<a href="#area/'+r+'"><i></i>'+r+'<small>'+names[r]+'</small></a>').join("")+'</section></aside></section>';
}
function render(){
  const [modeRaw,arg]=location.hash.slice(1).split("/").map(s=>{try{return decodeURIComponent(s)}catch{return ""}});
  const mode=navs[modeRaw]?modeRaw:"day";
  if(mode==="day"){
    const d=trip.days.find(d=>d.date===arg)||trip.days.find(d=>d.date===lastDay)||trip.days[0];
    lastDay=d.date;page.innerHTML=daily(d);
    const active=page.querySelector('.days [aria-current]');active.parentElement.scrollLeft=active.offsetLeft-active.parentElement.offsetLeft-active.parentElement.clientWidth/2+active.clientWidth/2;
    const selector = page.querySelector("#status-filter");
    selector.addEventListener("change", () => {
      const events = [...page.querySelectorAll(".timeline .timeline-entry")];
      for (const item of events) {
        item.hidden = Boolean(selector.value && item.querySelector(".event")?.dataset.status !== selector.value);
      }
      page.querySelector("#filter-empty").hidden = !selector.value || events.some(item => !item.hidden);
    });
    const share=page.querySelector("#share");
    share.onclick=async()=>{const url=new URL(dateHash(lastDay),location.href).href;
      try{if(navigator.share){await navigator.share({title:"九州旅途手冊 "+short(lastDay),url});}else{await navigator.clipboard.writeText(url);share.textContent="已複製";}}
      catch(err){if(err.name!=="AbortError")window.prompt("複製這一天的網址",url);}
    };
  }else page.innerHTML=mode==="area"?regionPage(arg):mode==="explore"?explorePage():infoPage(arg);
  if (mode === "explore" && arg) {
    requestAnimationFrame(() => document.getElementById("category-" + encodeURIComponent(arg))?.scrollIntoView());
  }
  navigation(mode);document.title=(mode==="day"?short(lastDay)+" 每日行程":navs[mode])+"｜九州旅途手冊";
}
async function start(){
  try{const res=await fetch("trip.json",{cache:"no-cache"});if(!res.ok)throw Error();trip=await res.json();if(!trip.days?.length)throw Error();
    const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Tokyo"}).format(new Date());
    lastDay=(trip.days.find(d=>d.date===today)||trip.days[0]).date;
    document.querySelector("#updated").textContent="資料更新 "+new Intl.DateTimeFormat("zh-TW",{timeZone:"Asia/Tokyo",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date(trip.updated))+"（日本時間）";
    render();window.addEventListener("hashchange",()=>{render();window.scrollTo(0,0);});
  }catch{page.innerHTML='<p>暫時無法讀取行程，請確認網路後重試。</p><button id="retry">重新載入</button>';document.querySelector("#retry").onclick=()=>location.reload();}
}
start();
