# 材質

疊在插圖色塊上的透明 PNG，2048 × 2048。來源是 [ambientCG](https://ambientcg.com) 的 2K 材質包，授權 CC0，可以自由使用。

| 檔案 | 效果 | 用到的材質包 |
|---|---|---|
| dry-grain.png | 露白，細碎顆粒 | PaintedPlaster001 |
| dry-stroke.png | 露白，直向刷痕 | Smear003、PaintedPlaster001、PaintedPlaster005 |
| dry-swirl.png | 露白，橫向刷痕 | Smear007、PaintedPlaster001 |
| dry-swipe.png | 露白，單獨一筆 | Smear001、PaintedPlaster001 |
| deep.png | 局部加深。目前沒有使用，在淺色上像污漬 | SurfaceImperfections003、PaintedPlaster001、PaintedPlaster005 |
| wood-top.png、wood-1.png 到 wood-3.png | 木紋，單色露白，斷續的年輪。寬 2904，P 的櫃頂和三片層板各一條 | Wood051、PaintedPlaster001 |

顆粒和刷痕都來自材質包。哪裡密、哪裡乾淨，由漆面的厚薄圖決定，所以不會平均。

## 疊法

- 形狀維持乾淨的直線，不加筆刷、毛邊、雜訊效果
- 材質是形狀的第二層填色，放在底色上面，會自動裁在形狀裡
- 每個形狀取材質上不同的位置，避免重複
- 橫的東西用橫刷，直的用直刷或顆粒
- 細長的東西和書背調淡（50% 到 60%），書名才清楚
- 木紋疊在胡桃木色 `#5A4331` 上，不透明度 36%。只用一層露白，不加深色線：深淺兩色疊在一起會像浮雕，Tin 覺得太立體

## 目前使用：排列式材質（2026-12-24，已套到 P 和兩塊器皿 component 板）

Tin 選了細顆粒、斑駁、紙紋和木紋。用排列（Figma Tile）的方式鋪，不要拉大：形狀變大時材質延伸，顆粒大小不變。

| 檔案 | 效果 | 用到的材質包 | Tile 比例 | 不透明度 |
|---|---|---|---|---|
| tile-grain-a 到 d | 細顆粒 | PaintedPlaster001 | 50% | 書 70%，器皿 55%，背景 35% |
| tile-mottle-a 到 d | 斑駁 | Concrete036 | 50% | 書 65%，杯碗壺和磨豆機 55% |
| tile-crease-a 到 d | 紙紋 | Paper005 | 50% | 書 80% |
| tile-wood-a 到 d、tile-wood | 木紋，只用在木頭 | Wood049 | 35.4% | 34%（Tin 試過 20% 後要再深一點） |

- 四邊無縫。Tile 一定從形狀左上角開始，所以每種做四張起點不同的圖，再配合旋轉，書才不會長得一樣。a 最乾淨，d 最明顯
- tile-wood-a 到 d 只有左右無縫，給層板用；tile-wood 四邊都無縫
- 編織的器皿要每一片都上材質，不能只上籃口或底層，否則看起來像沒有套。竹編 65% 到 80%，葉編盒 60%，紅藜 75%
- 深色書背再調淡三成，淺色書背加重一點。材質不要壓到書名
- Figma 材質庫 `node-id=66-229`。套用前的狀態存在 Figma 版本「換新材質前：P 與器皿元件」
- 重做：`node .handover/tools/tiles.mjs <專案> <材質包資料夾> <輸出資料夾> <grain|mottle|crease|wood>`

## 試過的材質樣本（2026-12-24，已由上面的排列式取代）

Tin 覺得舊材質太粗、太平均、太小張。新版 4096 × 4096，來源一樣是 ambientCG 的 4K 材質包，CC0，全部轉成白色遮罩。

| 檔案 | 效果 | 用到的材質包 |
|---|---|---|
| fine-grain.png | 細顆粒 | PaintedPlaster001 |
| linen.png | 布紋 | Fabric036 |
| crackle.png | 皮革裂紋 | Leather033C |
| crease.png | 紙摺痕 | Paper005 |
| mottle.png | 斑駁 | Concrete036 |
| speckle.png | 砂點 | Asphalt031 |
| wood-grain.png | 木紋，只用在木頭 | Wood049 |

疏密由 PaintedPlaster001 的厚薄圖決定。

- 木紋只用在木頭，不用在書（Tin 指定）。直向刷痕 fine-brush.png 用在書上像木紋，不要用在書上
- 木紋不用真實照片，要轉成白色遮罩再疊（Tin 指定）。wood049-walnut.jpg 是試過不採用的照片版
- 用法：畫面 1px 對材質 3px，布紋是 5px。每個形狀的位置都不同
- 樣本在 Figma `node-id=64-218`，前一版的新舊對照在 `63-150`
- 重做：`node .handover/tools/masks.mjs <專案> <材質包資料夾> <輸出資料夾> <名稱>`，fine-grain 用 `fine.mjs`
