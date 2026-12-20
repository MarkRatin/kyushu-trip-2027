"use strict";

// Five original landscape seals. Keeping the mark separate from its link lets
// the same artwork identify regions on the daily and area pages.
const stampArt = {
  福岡:`<path d="M-42 8h84M-37 7v-15h11V7m3 0v-21h7V8m-14-11v6M17 7V-7h8V8m3 0v-18h9V7"/>
    <path d="M-11 7l5-38H6l5 38M0-31v-14M-7-21H7M-8-16H8M-4 6 0-14 4 6"/>
    <circle cx="22" cy="-25" r="8"/><path d="M-36-18h13m-7-6h11" stroke-width="2"/>`,
  門司港:`<path d="M-39 0h77l-8 8h-61ZM-27 0v-13h46V0M-17-13v-11h24v11M-6-24v-16l14 6-14 3M-20-7H-1M5-7h5"/>
    <path d="M-37-21q4-5 8 0 3-5 7 0M15-29q4-5 8 0 3-5 7 0" stroke-width="2.5"/>`,
  由布院:`<path d="M-44 6l28-38L-2-18 9-28 43 6M-28-15l10 2 4-6 8 6 5-2 5 3 4-5 11 4"/>
    <path d="M-27 1h20m6 0h26M-15-5H2m5 0h6M-35-22h7m44-9h11" stroke-width="2.6"/>`,
  高千穗:`<path d="M-41-15h82M-41-9h82M-40 6q40-28 80 0M-36-9V2m11-11v5m50-5v5m11-5V2"/>
    <path d="M-32-15l12-14 9 11L7-36l15 21 6-8 7 8M-28 9l6-12M28 9 22-3"/>
    <path d="M-7-5V6m7-11V6m7-11v11" stroke-width="2.4"/>`,
  熊本:`<path d="M-34 9h68L25 0H-25ZM-25 0v-8h50v8M-34-8l12-8h44l12 8ZM-19-16v-7h38v7M-26-23l13-7h26l13 7ZM-16-30L0-40l16 10Z"/>
    <path d="M-14-5v3m7-3v3m7-3v3m7-3v3m7-3v3m-24-18v2m10-2v2m10-2v2M-27 5h54" stroke-width="2.5"/>`
};

function regionStamp(region) {
  if (!Object.hasOwn(stampArt, region)) return "";
  return `<svg class="region-stamp" role="img" aria-label="${region}" viewBox="-65 -65 130 130" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
    <circle class="seal-paper" r="61" stroke-width="4.2" fill="var(--paper)"/>
    <circle r="55" stroke-width="1.7"/>
    <g stroke-width="3.1">${stampArt[region]}</g>
    <path d="M-54 10H54M-37 41H37" stroke-width="2.6"/>
    <text y="35" text-anchor="middle" fill="currentColor" stroke="none" font-weight="800" font-size="22">${region}</text>
  </svg>`;
}

function stampRoute() {
  const angles = [-9,6,-5,8,-6];
  return `<nav class="stamp-route" aria-label="沿途地區">
    <svg class="trail trail-wide" aria-hidden="true" viewBox="0 0 1000 190" preserveAspectRatio="none">
      <path d="M67 65C145 160 239 135 283.5 125S446 10 500 65 654 182 716.5 125 885 21 933 65"/>
    </svg>
    <svg class="trail trail-small" aria-hidden="true" viewBox="0 0 354 174" preserveAspectRatio="none">
      <path d="M38 55Q40 130 108 121T177 55T246 121Q309 154 315 55"/>
    </svg>
    ${regions.map((region,i)=>`<a class="seal-link" href="#area/${region}" data-region="${region}" aria-label="探索${region}" style="--tilt:${angles[i]}deg">${regionStamp(region)}</a>`).join("")}
  </nav>`;
}

// Shorten familiar routes only when the underlying places still match the sheet.
function overviewTitle(day) {
  const labels = day.events.map(e => e.label).join(" ");
  const flight = trip.info.find(i => i.kind === "航班" && i.start === day.date);
  if (flight && /到福岡/.test(labels) && day.sleep === "福岡") {
    return /ALSO MOONSTAR/i.test(labels) ? "博多・藥院逛鞋" : "抵達福岡・博多";
  }
  if (flight && /到台灣/.test(labels)) return flight.area;
  if (day.title === "天神" && /漢堡排|拉麵/.test(labels)) return "天神美食巡禮";
  if (/南藏院/.test(labels) && day.area === "福岡") return "博多・南藏院";
  if (/租車|取車/.test(labels) && /門司港/.test(labels) && day.sleep === "由布院") return "博多取車 → 門司港 → 由布院";
  if (/金鱗湖/.test(labels) && /花卉村/.test(labels)) return "金鱗湖・湯布院花卉村";
  if (day.title.includes("由布院") && /高千穗/.test(labels) && day.sleep === "熊本") return "由布院 → 高千穗 → 熊本";
  if (/熊本城/.test(labels) && /壽司/.test(labels)) return "熊本城・壽司";
  if (day.area === "熊本" && /燒肉/.test(labels)) return "熊本・燒肉";
  return [...new Set([day.title || day.area,day.sleep].filter(Boolean))].join(" → ") || "待排日期";
}

function overviewRow(day,today) {
  const areaNames = new Set([day.area,day.sleep,...day.events.map(e=>e.area)]);
  const stay = trip.info.find(i=>i.kind==="住宿" && i.start<=day.date && day.date<i.end);
  const current = day.date===today;
  const flight = trip.info.find(i=>i.kind==="航班" && i.start===day.date);
  const summary = flight ? flight.name + "　" + flight.at + " → " + flight.until :
    day.events.filter(e=>!/前退房|可入住|^出發前往由布院/.test(e.label)).slice(0,2)
      .map(e=>e.time+" "+e.label.replace(/[（(].*$/,"").replace(/!+$/,"").replace(/\s?\d+:\d+$/,"").replace(/^10點退房 10:30租車$/,"博多取車")).join("　");
  return `<a class="overview-day" data-regions="${esc([...areaNames].join(" "))}" href="${dateHash(day.date)}" ${current?'aria-current="date"':''}>
    <time datetime="${day.date}">${short(day.date)}</time>
    <small>${current?"今天":"週"+weekday(day.date)}</small>
    <span class="overview-title">${esc(overviewTitle(day))}</span>
    <span class="overview-highlights">${esc(summary)}</span>
    <span class="overview-stay">${stay?icon("bed")+esc(stay.area):"返回台灣"}</span>
    <svg class="go-day" aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 4 6 6-6 6"/></svg>
  </a>`;
}

function overview() {
  const today = new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Tokyo"}).format(new Date());
  return `<section class="trip-index" aria-label="九州旅程總覽">
    <div class="overview-heading"><h1>九天八夜</h1><p>福岡入境　熊本回程</p></div>
    ${stampRoute()}
    <nav class="day-index" aria-label="依日期查看行程">${trip.days.map(day=>overviewRow(day,today)).join("")}</nav>
  </section>`;
}

function mountOverview() {
  const stamps = [...page.querySelectorAll(".seal-link")];
  const days = [...page.querySelectorAll(".overview-day")];
  function highlight(target){
    for (const stamp of stamps) stamp.classList.toggle("is-linked",!!target?.dataset.regions?.split(" ").includes(stamp.dataset.region));
    for (const day of days) day.classList.toggle("is-linked",day.dataset.regions.split(" ").includes(target?.dataset.region));
  }
  for (const control of [...stamps,...days]){
    control.onfocus=()=>highlight(control);
    control.onblur=()=>highlight();
    control.onpointerenter=()=>highlight(control);
    control.onpointerleave=()=>highlight(document.activeElement);
  }
}
