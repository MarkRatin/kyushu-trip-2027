---
name: 九州旅途手冊
description: 五站風景印與九天行程索引
colors:
  ink: "#172f50"
  paper: "#fffefa"
  blue: "#204e80"
  muted: "#536179"
  line: "#d7dce0"
  accent: "#b53322"
  mist: "#eff4f8"
  focus: "#006bc0"
typography:
  headline: {"fontFamily":"\"Noto Sans TC Guide\",\"PingFang TC\",\"Noto Sans TC\",system-ui,sans-serif","fontSize":"2.25rem","lineHeight":1.35,"letterSpacing":".02em","fontWeight":700}
  date: {"fontFamily":"\"PingFang TC\",\"Noto Sans TC\",\"Microsoft JhengHei\",system-ui,sans-serif","fontSize":"1.3125rem","fontWeight":730,"letterSpacing":"-.02em"}
  title: {"fontFamily":"\"PingFang TC\",\"Noto Sans TC\",\"Microsoft JhengHei\",system-ui,sans-serif","fontSize":"1.0625rem","fontWeight":650}
  body: {"fontFamily":"\"PingFang TC\",\"Noto Sans TC\",\"Microsoft JhengHei\",system-ui,sans-serif","fontSize":"1rem","lineHeight":1.55}
  label: {"fontFamily":"\"PingFang TC\",\"Noto Sans TC\",\"Microsoft JhengHei\",system-ui,sans-serif","fontSize":".875rem"}
rounded:
  radius: "12px"
  select: "7px"
spacing:
  gap: ".5rem"
  section: "1.5rem"
components:
  overview-day: {"padding":".6rem .65rem","typography":"{typography.title}"}
  day-current: {"backgroundColor":"{colors.ink}","textColor":"#ffffff","padding":".4rem 0"}
  action: {"textColor":"{colors.blue}"}
  filter: {"backgroundColor":"{colors.paper}","rounded":"{rounded.select}","padding":"0 .6rem"}
  leg: {"backgroundColor":"#ecf3fa","rounded":"{rounded.radius}","padding":".9rem 1rem .55rem"}
---

# Design System: 九州旅途手冊

## Overview

**Creative North Star: "九州風景印"**

五枚朱紅風景印以虛線串起地區，旅伴可以從地標認路，也能從日期查行程。

下方的日期表沿用時刻表的讀法。深藍文字對齊時間與地名，淺色底紋提示正在查看的路段。

**Key Characteristics:**

- 五站風景印與日期列連動
- 等寬數字對齊日期與時間

## Colors

### Primary
深藍墨用於頁首、標題與選取日期。

### Secondary
連結藍指向地圖與操作，焦點藍標出鍵盤位置。

### Tertiary
朱紅串起風景印、路線與日期列的互動提示。

### Neutral
暖白底配灰藍輔文，細灰線分行，霧藍提示可選日期。

## Typography

站名、主標與地區標題採自託管的 Noto Sans TC Guide（heading-tc.ttf，700）。日次標記（.day-num）保持單行。正文依序採用 PingFang TC、Noto Sans TC、微軟正黑體與系統無襯線字體。日期採等寬數字，字重高於當日主題。手機總覽標題縮至 1.75rem。

## Layout

總覽置中，最寬 1080px。六欄日期表在 1070px 以下收起亮點，800px 以下改用底部導覽，620px 以下收起住宿並交錯排列風景印，355px 以下再縮窄日期欄。

## Elevation & Depth

以底色和細線分層。日期導覽吸附頂端，手機底欄預留安全區。

## Shapes

圓形風景印搭配直角表列。交通段落和地區照片共用圓角，篩選選單的圓角較小。

## Components

- **風景印** 移入或聚焦時回正並放大，按下時縮小。減少動態效果時直接切換。
- **日期列** 點整列開啟當天行程。
- **所選日期** 以深藍底白字標出當天。
- **導航連結** 藍字連結在游標移入時轉朱紅並加底線。
- **狀態篩選** 原生選單保留裝置的操作方式。
- **交通段落** 淺藍底串起相鄰兩站。

## Do's and Don'ts

### Do:

- **Do** 保留整列點選與鍵盤焦點。

### Don't:

- **Don't** 只用顏色表示選取狀態。
