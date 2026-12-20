"use strict";

const stopsByMapId = {
  sNrJFttHURREFUAi7: ["bread", "The Full Full Hakata"],
  anDBqyG2LAuoNGjT9: ["nikuichi", "肉屋肉一 博多店"],
  jDe2V1yAuCxdHtCK6: ["ikura", "33.5867236,130.3999928"],
  "2vNFZRYWKvokcvKG6": ["yamasho", "肉の山翔 福岡 大名"],
  g1un5cT76bD7MKdZ7: ["kuromatsu", "黒豚とんかつ くろまつ 大名店"],
  W5sBzfTv2KhHsHTj6: ["musashi", "黒毛和牛 博多牛まぶし 武蔵"],
  adAWTwbUizdjkzmP8: ["ooyama", "博多もつ鍋おおやま 本店"],
  nJZQoXr71vcTDdK37: ["kutamiya", "焼肉ホルモンくたみや 神水店"],
  "3DfUaSRWR7FZxkNM6": ["kamameshi", "由布まぶし 心 金鱗湖本店"],
  "9MqkAemc8SYm7ENZ9": ["sushi", "寿司酒場みるく 熊本 下通"],
};

const namedStops = [
  [/博多站寄行李/, "hakataBags", "博多站寄行李", "博多駅 中央改札口"],
  [/博多站領行李/, "hakataBags", "博多站領行李", "博多駅 中央改札口"],
  [/ALSO MOONSTAR/i, "moonstar", "ALSO MOONSTAR", "ALSO MOONSTAR 福岡市中央区薬院3丁目11-22"],
  [/到福岡/, "fukAirport", "福岡機場國際線航廈", "福岡空港 国際線ターミナル"],
  [/南藏院/, "nanzoin", "南藏院", "南蔵院 福岡県篠栗町"],
  [/出發門司港/, "mojiko", "門司港懷舊區", "門司港レトロ"],
  [/金鱗湖看晨霧/, "lake", "金鱗湖", "金鱗湖 由布市"],
  [/花卉村/, "village", "湯布院花卉村", "Yufuin Floral Village"],
  [/前往高千穗|高千穗峽划船/, "gorge", "高千穗峽划船處", "高千穂峡貸しボート受付"],
  [/熊本城/, "castle", "熊本城", "熊本城"],
  [/熊本.*起飛/, "kmjAirport", "阿蘇熊本機場", "阿蘇くまもと空港"],
];

const transportModes = {
  walking: "步行",
  driving: "自駕",
  transit: "大眾交通",
};

const transportSources = {
  hakata: ["博多站資訊", "https://subway.city.fukuoka.lg.jp/eki/stations/hakata.php"],
  luggage: ["JR 寄物位置", "https://www.jrkyushu.co.jp/train/nimotsu/personal/baggage-storage-service-information.pdf"],
  yakuin: ["藥院大通站時刻", "https://subway.city.fukuoka.lg.jp/eki/stations/yakuinoo.php"],
  fullfull: ["麵包店交通", "https://subway.city.fukuoka.lg.jp/odekake/course/spot/details/?id=29"],
  templeMap: ["南藏院境內圖", "https://nanzoin.net/keidai-map/"],
  airportShuttle: ["福岡機場接駁", "https://www.fukuoka-airport.jp/access/bus2.html?intDom=int"],
  fukuokaSubway: ["福岡市地下鐵", "https://subway.city.fukuoka.lg.jp/eki/stations/gion.php"],
  nanzoin: ["南藏院交通", "https://nanzoin.net/access/"],
  jrReturn: ["JR 九州班次", "https://www.jrkyushu-timetable.jp/cgi-bin/sp/sp-tt_dep.cgi/2813501/"],
  motu: ["大山本店交通", "https://www.motu-ooyama.com/shop/honten/"],
  mojikoDrive: ["高速公路路線", "https://www.driveplaza.com/dp/SearchQuick?arrivePlaceKana=%E6%B9%AF%E5%B8%83%E9%99%A2&startPlaceKana=%E9%96%80%E5%8F%B8%E6%B8%AF"],
  takachiho: ["高千穗交通", "https://takachiho-kanko.info/access/"],
  tram: ["熊本市電路線圖", "https://www.city.kumamoto.jp/kiji00345462/3_45462_441314_up_4wkjh7x0.pdf"],
  airportBus: ["機場巴士時刻", "https://www.sankobus.jp/bus/ap-limousine/"],
  nishitetsu: ["西鐵巴士時刻", "https://jik.nishitetsu.jp/"],
};

const toShinShin = {
  mode:"walking", time:"約 10–15 分",
};

const transportByPair = {
  "fukAirport:hakataBags": {
    mode:"transit", time:"約 25–40 分",
    steps:[
      ["免費航廈接駁車", "福岡機場國際線 1F → 國內線航廈南側，約 10 分"],
      ["地鐵空港線", "福岡機場站 → 博多站，約 5 分"],
      ["步行", "往 JR 博多站 1F 中央驗票口前的寄物櫃檯"],
    ],
    note:"從入境大廳起算，通關、領行李和寄物排隊另計。",
    sources:["airportShuttle","hakata"],
  },
  "hakataBags:bread": {
    mode:"walking", time:"約 12–18 分",
    note:"從博多口沿博多站前通往運河城方向走。遇雨可從博多站搭七隈線一站到櫛田神社前站，從 7 號出口步行約 2 分。",
    sources:["fullfull"],
  },
  "bread:moonstar": {
    mode:"transit", time:"約 20–25 分",
    steps:[
      ["步行", "麵包店 → 櫛田神社前站 7 號入口，約 2 分"],
      ["地鐵七隈線", "櫛田神社前站 → 藥院大通站（往橋本）"],
      ["步行", "藥院大通站 2 號出口 → ALSO MOONSTAR，約 4 分"],
    ],
    sources:["yakuin","fullfull"],
  },
  "moonstar:hakataBags": {
    mode:"transit", time:"約 20–25 分",
    steps:[
      ["步行", "ALSO MOONSTAR → 藥院大通站 2 號入口，約 4 分"],
      ["地鐵七隈線", "藥院大通站 → 博多站（往博多），車程約 8 分"],
      ["步行", "到 JR 博多站 1F 原寄物處領行李"],
    ],
    sources:["yakuin","luggage"],
  },
  "hakataBags:hakataStay": {mode:"walking", time:"約 12–18 分", note:"領完行李從筑紫口往堅粕住宿走。"},
  "hakataStay:nikuichi": {mode:"walking", time:"約 16–20 分"},
  "fukAirport:bread": {
    mode:"transit", time:"抓 30–45 分",
    steps:[
      ["免費航廈接駁車", "國際線航廈 1F 上車 → 國內線航廈南側下車，約 10 分"],
      ["地鐵空港線", "福岡機場站上車 → 祇園站下車，約 7 分"],
      ["步行", "祇園站 → The Full Full Hakata，約 5–10 分"],
    ],
    sources:["airportShuttle", "fukuokaSubway"],
    note:"從國際線抵達大廳起算，入境與提領行李另計。",
  },
  "bread:nikuichi": {mode:"walking", time:"約 18–22 分"},
  "nikuichi:hakataStay": {mode:"walking", time:"約 16–20 分"},
  "hakataStay:ikura": {
    mode:"transit", time:"抓 30–45 分",
    steps:[["步行", "住宿 → 博多站"],["地鐵空港線", "博多站上車 → 天神站下車"],["步行", "天神站 → 歐姆蛋漢堡排店"]],
    sources:["fukuokaSubway"],
  },
  "ikura:yamasho": {mode:"walking", time:"抓 5–15 分"},
  "yamasho:kuromatsu": {mode:"walking", time:"抓 5–10 分"},
  "kuromatsu:shinshin": toShinShin,
  "shinshin:hakataStay": {
    mode:"transit", time:"抓 25–40 分",
    steps:[["地鐵空港線", "步行到天神站上車 → 博多站下車"],["步行", "博多站 → 堅粕住宿"]],
    sources:["fukuokaSubway"],
  },
  "hakataStay:musashi": {mode:"walking", time:"抓 15–20 分"},
  "musashi:nanzoin": {
    mode:"transit", time:"抓 30–50 分",
    steps:[["步行", "武蔵 → 博多站筑紫口，約 2 分"],["JR 福北豐線・篠栗線", "博多站上車 → 城戶南藏院前站下車，快速約 20 分"],["步行", "城戶南藏院前站 → 參道入口約 3 分，走到臥佛共約 10 分"]],
    sources:["nanzoin","templeMap"],
  },
  "nanzoin:ooyama": {
    mode:"transit", time:"約 55–75 分",
    steps:[["步行", "臥佛 → 城戶南藏院前站，約 10 分"],["JR 福北豐線・篠栗線", "城戶南藏院前站上車 → 博多站下車"],["步行", "博多站 → 牛腸鍋大山本店，約 20 分"]],
    sources:["jrReturn", "motu"],
  },
  "ooyama:hakataStay": {
    mode:"walking", time:"約 22–25 分",
    note:"西鐵巴士可從呉服町搭到東光二丁目，連同步行與候車估 25–35 分。",
    sources:["nishitetsu"],
  },
  "hakataStay:pickup": {mode:"driving", title:"計程車", time:"抓 10–20 分", steps:[["計程車", "博多住宿地址上車 → Nissan 博多站南店下車"]], note:"預留退房、行李及取車手續時間。"},
  "pickup:mojiko": {mode:"driving", time:"抓 1 小時 15 分–1 小時 40 分", steps:[["自駕", "Nissan 博多站南店 → 福岡都市高速、九州自動車道 → 門司港懷舊區"]], note:"停車另計。"},
  "mojiko:yufuStay": {mode:"driving", time:"抓 2–2.5 小時", steps:[["自駕", "門司港懷舊區 → 高速公路 → 由布院住宿地址"]], sources:["mojikoDrive"]},
  "yufuStay:lake": {mode:"walking", time:"約 3 分", note:"依住宿介紹估計。"},
  "lake:kamameshi": {mode:"walking", time:"抓 2–5 分"},
  "kamameshi:village": {mode:"walking", time:"抓 5–10 分"},
  "village:yufuStay": {mode:"walking", time:"抓 5–15 分"},
  "yufuStay:gorge": {mode:"driving", time:"車程抓約 2.5 小時", steps:[["自駕", "由布院住宿地址 → 高千穗峽停車區"],["步行", "停車後前往划船受付"]], note:"加油、停車、步行和山區路況另計。"},
  "gorge:dropoff": {mode:"driving", time:"抓 2–2.5 小時", steps:[["自駕", "高千穗峽 → 國道 218 號、九州中央道 → Nissan 熊本站前店"]], note:"加油與還車手續另計。16:30 出發較緊，建議 16:00 前離開。", sources:["takachiho"]},
  "dropoff:kumamotoStay": {mode:"driving", title:"計程車", time:"抓 10–15 分", steps:[["計程車", "Nissan 熊本站前店 → 熊本新町住宿地址"]]},
  "kumamotoStay:castle": {
    mode:"transit", time:"抓 25–40 分",
    steps:[["步行", "新町住宿 → 新町電停"],["熊本市電 B 系統", "新町電停上車 → 熊本城・市役所前電停下車"],["步行", "電停 → 熊本城入園口"]],
    sources:["tram"],
  },
  "castle:sushi": {mode:"walking", time:"約 15–20 分", note:"從熊本城南口一帶步行到下通的壽司酒場みるく。"},
  "sushi:kumamotoStay": {
    mode:"walking", time:"約 24–28 分",
    note:"熊本市電 B 系統可從通町筋搭到新町，連同兩端步行與候車估 25–35 分。",
    sources:["tram"],
  },
  "kumamotoStay:kutamiya": {
    mode:"transit", time:"抓 45–60 分",
    steps:[["步行", "新町住宿 → 新町電停"],["熊本市電 B 系統", "新町電停上車 → 神水交差點電停下車，搭停靠該站的列車"],["步行", "神水交差點電停 → くたみや神水店"]],
    sources:["tram"],
  },
  "kutamiya:kumamotoStay": {
    mode:"transit", time:"抓 45–60 分",
    steps:[["步行", "くたみや神水店 → 神水交差點電停"],["熊本市電 B 系統", "神水交差點電停上車，搭往上熊本方向 → 新町電停下車"],["步行", "新町電停 → 住宿"]],
    sources:["tram"],
  },
  "kumamotoStay:kmjAirport": {
    mode:"transit", time:"抓 70–90 分",
    steps:[["步行", "新町住宿 → 熊本櫻町巴士總站"],["九產交機場利木津巴士", "熊本櫻町巴士總站 6 號乘車處上車 → 阿蘇熊本機場下車，車程約 50 分"]],
    note:"18:35 國際線起飛，建議目標 15:30–16:00 抵達機場。依當日班次選車。",
    sources:["airportBus"],
  },
};

function lodgingStop(stay) {
  if (!stay) return null;
  const address = stay.place;
  const known = [
    ["堅粕4丁目13-34", "hakataStay"],
    ["湯布院町川上1777-1", "yufuStay"],
    ["新町4丁目5-24", "kumamotoStay"],
  ].find(([part]) => address.includes(part));
  return {id: known?.[1], name: stay.area + "住宿", query: address};
}

function eventPlace(event, day) {
  const name = event.label.replace(/[（(].*?[）)]/g, "").trim();
  const url = event.url ? new URL(event.url) : null;
  const mapId = url?.pathname.split("/").filter(Boolean).at(-1);
  const known = Object.hasOwn(stopsByMapId, mapId) ? stopsByMapId[mapId] : null;
  if (known) return {id: known[0], name, query: known[1]};
  const query = url?.searchParams.get("query");
  if (query?.includes("ALSO MOONSTAR") && query.includes("薬院3丁目11-22")) return {id:"moonstar", name, query};
  if (query?.includes("ShinShin 天神本店")) return {id:"shinshin", name, query};
  if (url) return {name, query: query || "", map: event.url};

  const stop = namedStops.find(([pattern]) => pattern.test(name));
  if (stop) return {id: stop[1], name: stop[2], query: stop[3]};

  const kind = /租車|取車/.test(name) ? "取車" : /還車/.test(name) ? "還車" : "";
  const rental = trip.info.find(info => info.kind === kind && info.start === day.date);
  if (rental) {
    const knownShop = kind === "取車" ? rental.place.includes("博多駅南4-14-1") : rental.place.includes("春日1-14-1");
    return {id: knownShop ? (kind === "取車" ? "pickup" : "dropoff") : undefined, name:rental.name, query:rental.place};
  }
  return {id: /猛男酒吧/.test(name) ? "bar" : undefined, name, query:""};
}

function routeLink(origin, destination, mode) {
  if (!origin.query || !destination.query) return "";
  const params = new URLSearchParams({api:"1", origin:origin.query, destination:destination.query});
  if (mode) params.set("travelmode", mode);
  return "https://www.google.com/maps/dir/?" + params;
}

function routeCard(origin, destination, recipe, alternate = "") {
  if (!origin || !destination || (origin.query && origin.query === destination.query)) return "";
  const mode = recipe?.mode;
  const steps = recipe?.steps || [];
  const note = recipe?.note || (!mode && (!origin.query || !destination.query)
    ? "這一段需要先確認店名或地址。" : "");
  const heading = recipe?.title || transportModes[mode] || (note ? "地點待定" : "查詢交通");
  const map = routeLink(origin, destination, mode);
  const sources = (recipe?.sources || []).map(key => {
    const [label, url] = transportSources[key];
    return link(url, label);
  }).join("");
  return '<section class="leg" data-mode="' + (mode || "unknown") + '" aria-label="' + esc(origin.name + " 到 " + destination.name) + '">' +
    '<div class="leg-heading">' + icon(mode || "route") + '<strong>' + esc(heading) + '</strong>' +
    (recipe?.time ? '<span class="leg-duration">' + esc(recipe.time) + '</span>' : '') + '</div>' +
    '<p class="leg-points">' + esc(origin.name) + ' → ' + esc(destination.name) + '</p>' +
    (steps.length ? '<ol class="leg-steps">' + steps.map(([line, detail]) =>
      '<li><strong>' + esc(line) + '</strong><span>' + esc(detail) + '</span></li>'
    ).join("") + '</ol>' : '') +
    (note ? '<p class="leg-note">' + esc(note) + '</p>' : '') + alternate +
    '<div class="leg-links">' + link(map, "地圖路線", "route") + sources + '</div></section>';
}
